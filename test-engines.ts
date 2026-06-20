import { RiskEngine } from "./src/domains/business/services/risk-engine.service";
import { businessHealthService } from "./src/domains/business/services/business-health.service";
import { capacityIntelligenceService } from "./src/domains/business/services/capacity-intelligence.service";
import { serviceIntelligenceService } from "./src/domains/business/services/service-intelligence.service";
import { operationalExcellenceService } from "./src/domains/business/services/operational-excellence.service";

async function run() {
  const workspaceId = "cmqiiemxx0000bcpewndbwrcq"; // Puzzles Salon workspace from earlier logs
  
  try {
    console.log("Running capacity...");
    await capacityIntelligenceService.getCapacityIntelligence(workspaceId);
    console.log("Capacity OK");
  } catch (e) { console.error("Capacity failed:", e); }

  try {
    console.log("Running service...");
    await serviceIntelligenceService.getServiceIntelligence(workspaceId);
    console.log("Service OK");
  } catch (e) { console.error("Service failed:", e); }

  try {
    console.log("Running ops...");
    await operationalExcellenceService.getOperationalExcellence(workspaceId);
    console.log("Ops OK");
  } catch (e) { console.error("Ops failed:", e); }
  
  try {
    console.log("Running risk...");
    await RiskEngine.evaluateAll(workspaceId);
    console.log("Risk OK");
  } catch (e) { console.error("Risk failed:", e); }
}

run().catch(console.error);
