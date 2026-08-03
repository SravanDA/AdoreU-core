const fs = require('fs');

const data = fs.readFileSync('prisma/seed-capabilities.ts', 'utf8');

const mapping = {
  "APPOINTMENTS": "Calendar",
  "BILLING": "Sales & Billing",
  "CUSTOMERS": "Clients",
  "SERVICE": "Catalog",
  "PACKAGE": "Catalog",
  "MEMBERSHIP": "Catalog",
  "GIFT VOUCHER": "Catalog",
  "PRODUCT SETTING": "Catalog",
  "PREPAID WALLET": "Catalog",
  "STAFF": "Team",
  "COMMISSION MANAGEMENT": "Team",
  "ROLE SETTINGS": "Team",
  "INVENTORY MANAGEMENT": "Inventory",
  "PRODUCT CONSUMPTION": "Inventory",
  "DASHBOARD": "Reports & Insights",
  "BUSINESS INTELLIGENCE": "Reports & Insights",
  "REPORTS": "Reports & Insights",
  "MARKETING": "Marketing",
  "LEAD MANAGEMENT": "Marketing",
  "FEEDBACK": "Marketing",
  "CASH REGISTRY": "Finance",
  "EXPENSE MANAGEMENT": "Finance",
  "ONLINE BOOKING": "Online Presence",
  "GALLERY SETTINGS": "Online Presence",
  "INTEGRATION": "Integrations",
  "ACCOUNT SETTINGS": "Administration",
  "BUSINESS SETTINGS": "Administration",
  "DATA & MIGRATION": "Administration",
  "SERVICE REMINDER": "Administration",
  "RESOURCE": "Administration",
  "SYSTEM UPDATES": "Administration"
};

let output = data;

// We will use a regex to match each object in the capabilities array
// and insert the area field right before sortOrder.
const regex = /(\s*"tier"\s*:\s*"[^"]+",\s*"description"\s*:\s*".*?",)/g;

let matchCount = 0;
output = output.replace(/\{\s*"code":\s*"[^"]+",\s*"domain":\s*"([^"]+)",[\s\S]*?(?="sortOrder")/g, (match, domain) => {
  const area = mapping[domain] || "Administration";
  matchCount++;
  // We need to inject "area": "...", right before "sortOrder"
  // The match already includes everything up to just before "sortOrder"
  return match + `"area": "${area}",\n    `;
});

console.log(`Updated ${matchCount} capabilities.`);
fs.writeFileSync('prisma/seed-capabilities.ts', output);
