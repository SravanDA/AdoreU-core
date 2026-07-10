const fs = require('fs');
const { execSync } = require('child_process');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // 1. Accent color replacements
  content = content.replace(/#3f22ec/gi, '#006AFE');
  content = content.replace(/#8B82F6/gi, '#006AFE'); // Replace secondary purple with Fresha blue too

  // 2. Pure black to Charcoal
  content = content.replace(/#000000/gi, '#242021');
  
  // 3. Ensure globals.css has the new black mapped for tailwind classes
  if (filePath.endsWith('globals.css')) {
    // If --color-black isn't already #242021, replace it
    content = content.replace(/--color-black:\s*#000000;/gi, '--color-black: #242021;');
    // Same for adu-background, etc if they use #000000 (already handled by the regex above)
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${filePath}`);
  }
}

const files = execSync('find ./src -type f -name "*.tsx" -o -name "*.ts" -o -name "*.css"').toString().split('\n').filter(Boolean);
files.forEach(replaceInFile);
console.log("Color redesign applied successfully.");
