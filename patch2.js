const fs = require('fs');
let code = fs.readFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', 'utf-8');

// Fix membership fetch
code = code.replace(
`      // Memberships expiring in next 7 days
      db.customerMembership.findMany({
        where: {
          workspaceId,
          status: "active",
          // Roughly 7 days
        },
        include: { customer: true, membership: true }
      }),`,
`      // Memberships expiring in next 7 days
      db.customerMembership.findMany({
        where: {
          workspaceId,
          status: "active",
        },
        include: { customer: true, membership: true }
      }),`
);

// We need a variable name change:
code = code.replace(
`      membershipExpiring7Days,`,
`      expiringMembershipsRecords,`
);

// We also need to fix glance
code = code.replace(
`{ label: "Membership Renewals", count: membershipExpiring7Days, icon: "membership" },`,
`{ label: "Membership Renewals", count: expiringMembershipsRecords.length, icon: "membership" },`
);

fs.writeFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', code);
