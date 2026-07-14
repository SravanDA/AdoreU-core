const fs = require('fs');

const files = [
  "src/domains/scheduling/components/calendar-view.tsx",
  "test-wrapper.tsx"
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');

  // Replace tags
  content = content.replace(/<motion\.([a-zA-Z0-9_]+)/g, '<$1');
  content = content.replace(/<\/motion\.([a-zA-Z0-9_]+)>/g, '</$1>');
  
  // Replace AnimatePresence
  content = content.replace(/<AnimatePresence.*?>/g, '<>');
  content = content.replace(/<\/AnimatePresence>/g, '</>');

  // Strip motion props
  content = content.replace(/\s(initial|animate|exit|transition|variants|layoutId)={.*?}(?=\s|>|\/)/g, '');
  content = content.replace(/\s(layout)(?=\s|>|\/)/g, '');
  content = content.replace(/\swhileHover={.*?}(?=\s|>|\/)/g, '');
  content = content.replace(/\swhileTap={.*?}(?=\s|>|\/)/g, '');

  fs.writeFileSync(file, content);
  console.log(`Processed ${file}`);
}
