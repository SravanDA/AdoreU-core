const fs = require('fs');
const file = 'src/domains/intelligence/services/owner-intelligence.service.ts';
let code = fs.readFileSync(file, 'utf8');

code = code.replace(
  /db\.customerPackage\.findMany\([\s\S]*?package:\s*true\s*\}\s*\}\)/g,
  'Promise.resolve([])'
);

fs.writeFileSync(file, code);
