const fs = require('fs');
const file = 'src/domains/intelligence/services/owner-intelligence.service.ts';
let code = fs.readFileSync(file, 'utf8');

code = code.replace(
  /db\.customer\.findMany\(\{[\s\S]*?totalVisits:\s*true,\s*[\s\S]*?dateOfBirth:\s*true,\s*\}\s*,\s*\}\)/g,
  'Promise.resolve([])'
);

// Fallback replacement if the regex above fails
code = code.replace(/db\.customer\.findMany/g, 'Promise.resolve([]).then(() => []) /* db.customer.findMany */');

fs.writeFileSync(file, code);
