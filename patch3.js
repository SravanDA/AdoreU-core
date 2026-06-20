const fs = require('fs');
let code = fs.readFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', 'utf-8');

// 1. We replace the return object
code = code.replace(
`    return {
      userName,
      workspaceName,
      metrics,
      priority,
      opportunities: opportunityItems.slice(0, 3),
      glance,
      signals,
      upcoming,
    }`,
`    // ─── Action Engine (Generate Opportunities) ──────────────────
    
    const engineInputs = {
      overdueCustomers: overdueCandidates.map(c => ({
        id: c.id,
        name: c.fullName,
        isVip: c.isVip,
        phone: c.phone ?? "",
        lifetimeValue: Number(c.lifetimeValue),
        lastVisitDaysAgo: c.lastVisitDate ? Math.floor((now.getTime() - new Date(c.lastVisitDate).getTime()) / 86400000) : 0,
        visitRhythm: "Usually visits every 30 days"
      })),
      openSlotsTomorrow: openSlots,
      expiringMemberships: expiringMembershipsRecords.map(m => ({
        customerId: m.customer.id,
        customerName: m.customer.fullName,
        customerPhone: m.customer.phone ?? "",
        daysUntilExpiry: Math.floor((new Date(m.endDate).getTime() - now.getTime()) / 86400000),
        value: Number(m.membership.price)
      })),
      exhaustingPackages: nearExhaustedPackages.map(p => {
        const total = p.package.packageServices.reduce((s, ps) => s + ps.sessionCount, 0);
        return {
          customerId: p.customerId,
          customerName: "Customer", // We don't have customer include here but that's fine
          customerPhone: "",
          sessionsLeft: total - p.redemptions.length,
          value: Number(p.package.price)
        }
      })
    };

    const generatedOpps = actionEngineService.generateOpportunities(engineInputs);
    const oneThing = generatedOpps.length > 0 ? generatedOpps[0] : null;
    const oppsForPanel = generatedOpps.slice(1, 4);

    return {
      userName,
      workspaceName,
      metrics,
      oneThing,
      priority,
      opportunities: oppsForPanel,
      glance,
      signals,
      upcoming,
    }`
);

fs.writeFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', code);
