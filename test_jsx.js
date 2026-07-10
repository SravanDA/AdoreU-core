const fs = require('fs');
const code = fs.readFileSync('src/domains/scheduling/components/calendar-view.tsx', 'utf8');
const lines = code.split('\n');
let openDivs = [];
for (let i = 583; i < 1205; i++) {
  const line = lines[i];
  if (!line) continue;
  let match;
  const openRegex = /<div(?=[\s>])/g;
  while ((match = openRegex.exec(line)) !== null) {
    openDivs.push(i + 1);
  }
  const closeRegex = /<\/div>/g;
  while ((match = closeRegex.exec(line)) !== null) {
    const openedAt = openDivs.pop();
    console.log(`</div> at line ${i + 1} closes <div> from line ${openedAt}`);
    if (openedAt === 585 || openedAt === 587 || openedAt === 710) {
      console.log(`*** MATCHED IMPORTANT DIV: ${openedAt} closed at ${i + 1}`);
    }
  }
}
