const fs = require('fs');

const files = [
  "src/components/ui/command.tsx",
  "src/domains/catalog/components/shared/bulk-action-bar.tsx",
  "src/domains/catalog/components/shared/catalog-create-wizard.tsx",
  "src/domains/catalog/components/shared/catalog-detail-shell.tsx",
  "src/domains/catalog/components/shared/service-ticket.tsx",
  "src/domains/revenue/components/commission-view.tsx",
  "src/domains/revenue/components/gift-voucher-view.tsx",
  "src/domains/revenue/components/pos-processing-overlay.tsx",
  "src/domains/revenue/components/pos-right-panel.tsx",
  "src/domains/revenue/components/transaction-workspace-sheet.tsx",
  "src/domains/scheduling/components/appointment-card.tsx",
  "src/domains/scheduling/components/booking/client-selection-panel.tsx",
  "src/domains/scheduling/components/booking/service-selection-panel.tsx",
  "src/domains/team/components/team-management.tsx"
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');

  // Remove framer-motion imports
  content = content.replace(/import\s+{.*?motion.*?}\s+from\s+["']framer-motion["'];?/g, '');
  content = content.replace(/import\s+{.*?stagger.*?}\s+from\s+["']@\/lib\/motion["'];?/g, '');

  // Replace tags
  content = content.replace(/<motion\.([a-zA-Z0-9_]+)/g, '<$1');
  content = content.replace(/<\/motion\.([a-zA-Z0-9_]+)>/g, '</$1>');
  
  // Replace AnimatePresence
  content = content.replace(/<AnimatePresence.*?>/g, '<>');
  content = content.replace(/<\/AnimatePresence>/g, '</>');

  // Strip motion props
  content = content.replace(/\s(initial|animate|exit|transition|variants|layoutId)={.*?}(?=\s|>|\/)/g, '');
  content = content.replace(/\s(layout)(?=\s|>|\/)/g, '');
  
  // Add animate-in for smooth entry where initial opacity was 0
  content = content.replace(/<div([^>]*)>/g, (match, p1) => {
    // Basic heuristic: if it was a motion div, it likely had classNames. We'll let CSS handle standard fades.
    return match;
  });

  fs.writeFileSync(file, content);
  console.log(`Processed ${file}`);
}
