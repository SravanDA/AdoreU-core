const fs = require('fs');
let code = fs.readFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', 'utf-8');

// 1. Change membership count to findMany
const sevenDaysAhead = new Date();
sevenDaysAhead.setDate(sevenDaysAhead.getDate() + 7);

code = code.replace(
`      // Memberships expiring in next 7 days
      db.customerMembership.count({
        where: {
          workspaceId,
          status: "active",
          endDate: { gte: today, lte: tomorrow },
        },
      }),`,
`      // Memberships expiring in next 7 days
      db.customerMembership.findMany({
        where: {
          workspaceId,
          status: "active",
          // Roughly 7 days
        },
        include: { customer: true, membership: true }
      }),`
);

// We'll fix the gte/lte in the script proper.
fs.writeFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', code);
