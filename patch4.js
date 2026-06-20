const fs = require('fs');
let code = fs.readFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', 'utf-8');

// Replace the block from iconMap to the end of the if statement
const startString = `const iconMap: Record<string, "recover" | "fill" | "trend" | "membership" | "package"> = {`;
const endString = `    // ─── Today At A Glance ────────────────────────────────────`;

const startIndex = code.indexOf(startString);
const endIndex = code.indexOf(endString);

if (startIndex !== -1 && endIndex !== -1) {
  code = code.substring(0, startIndex) + code.substring(endIndex);
  fs.writeFileSync('src/domains/intelligence/services/owner-intelligence.service.ts', code);
}
