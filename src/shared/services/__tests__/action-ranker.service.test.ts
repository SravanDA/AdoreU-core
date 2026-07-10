import { describe, it, expect } from "vitest";
import { actionRankerService, type ActionCandidate } from "../action-ranker.service";

describe("Action Ranker Service - Mission Engine Determinism", () => {
  it("should rank candidates deterministically based on score, revenue, confidence, and ID", () => {
    // We create candidates with identical scores to test the explicit tie-breakers
    
    // Score = (annualRevenue * priorityModifier * confidence/100) / effortMinutes
    // priority=2 -> modifier=5. 
    // Candidate A: 1000 * 5 * 1.0 / 10 = 500
    // Candidate B: 1000 * 5 * 1.0 / 10 = 500
    
    const candidates: ActionCandidate[] = [
      { id: "car-B", priority: 2, annualRevenue: 1000, confidencePercent: 100, effortMinutes: 10 },
      { id: "car-A", priority: 2, annualRevenue: 1000, confidencePercent: 100, effortMinutes: 10 },
    ];

    const ranked = actionRankerService.rank(candidates, "salon");
    
    // Both have score=500, revenue=1000, confidence=100.
    // Tie breaker is localeCompare on ID. "car-A" < "car-B", so "car-A" must come first.
    expect(ranked[0].id).toBe("car-A");
    expect(ranked[1].id).toBe("car-B");
  });

  it("should break ties by annual revenue first", () => {
    // Candidate A: 2000 * 5 * 0.5 / 10 = 500
    // Candidate B: 1000 * 5 * 1.0 / 10 = 500
    const candidates: ActionCandidate[] = [
      { id: "car-A", priority: 2, annualRevenue: 2000, confidencePercent: 50, effortMinutes: 10 },
      { id: "car-B", priority: 2, annualRevenue: 1000, confidencePercent: 100, effortMinutes: 10 },
    ];

    const ranked = actionRankerService.rank(candidates, "salon");
    
    // Both have score 500, but A has higher annualRevenue (2000 > 1000)
    expect(ranked[0].id).toBe("car-A");
  });

  it("should break ties by confidence percent second", () => {
    // Both have score=500, revenue=1000
    // Candidate A: 1000 * 5 * 0.5 / 5 = 500 (confidence 50)
    // Candidate B: 1000 * 5 * 1.0 / 10 = 500 (confidence 100)
    const candidates: ActionCandidate[] = [
      { id: "car-A", priority: 2, annualRevenue: 1000, confidencePercent: 50, effortMinutes: 5 },
      { id: "car-B", priority: 2, annualRevenue: 1000, confidencePercent: 100, effortMinutes: 10 },
    ];

    const ranked = actionRankerService.rank(candidates, "salon");
    
    // Both have score 500, revenue 1000, but B has higher confidence (100 > 50)
    expect(ranked[0].id).toBe("car-B");
  });

  it("should apply business type modifiers correctly", () => {
    const candidates: ActionCandidate[] = [
      { id: "salon-boost", priority: 2, annualRevenue: 1000, confidencePercent: 100, effortMinutes: 10 }, // Base 500 -> Salon boost *1.2 = 600
      { id: "spa-boost", priority: 5, annualRevenue: 6000, confidencePercent: 100, effortMinutes: 10 },   // Base 600
    ];

    const salonRanked = actionRankerService.rank(candidates, "salon");
    // In salon, priority 2 gets 1.2x boost. 
    // Wait, let's verify exact scores:
    // salon-boost base = 1000 * 5 * 1.0 / 10 = 500. With * 1.2 = 600.
    // spa-boost base = 6000 * 1 * 1.0 / 10 = 600. With no boost in salon = 600.
    // They tie at score 600. 
    // Tie breaker: annualRevenue. spa-boost has 6000, salon-boost has 1000.
    // So spa-boost wins the tie breaker.
    expect(salonRanked[0].id).toBe("spa-boost");
    expect(salonRanked[1].id).toBe("salon-boost");
    
    // Now let's try a case where the boost actually overtakes.
    const candidates2: ActionCandidate[] = [
      { id: "salon-boost", priority: 2, annualRevenue: 1000, confidencePercent: 100, effortMinutes: 10 }, // Base 500 -> Salon boost *1.2 = 600
      { id: "spa-boost", priority: 5, annualRevenue: 5900, confidencePercent: 100, effortMinutes: 10 },   // Base 590
    ];
    
    const salonRanked2 = actionRankerService.rank(candidates2, "salon");
    // salon-boost = 600, spa-boost = 590.
    expect(salonRanked2[0].id).toBe("salon-boost");
  });
});
