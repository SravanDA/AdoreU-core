const fs = require('fs');
const files = [
  "src/domains/catalog/components/shared/catalog-detail-shell.tsx",
  "src/domains/catalog/components/shared/service-ticket.tsx",
  "src/domains/revenue/components/pos-processing-overlay.tsx",
  "src/domains/scheduling/components/booking/client-selection-panel.tsx",
  "src/domains/scheduling/components/booking/service-selection-panel.tsx"
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/\s(layoutId|layout|whileHover|whileTap|initial|animate|transition)={.*?}(?=\s|>|\/)/g, '');
  content = content.replace(/\s(layout|whileHover|whileTap|initial|animate|transition)(?=\s|>|\/|=)/g, '');
  // Specifically for service-ticket layout=true or similar
  content = content.replace(/\slayout={true}/g, '');
  content = content.replace(/\slayout\s/g, ' ');
  fs.writeFileSync(file, content);
  console.log(`Fixed ${file}`);
}
