const fs = require('fs');
const { execSync } = require('child_process');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Replace true black/white with the new palette
  content = content.replace(/#000000/g, '#14151D');
  // Need to be careful with short hex like #000 so we don't accidentally match part of another string, 
  // but in tsx/css they usually appear as "#000" or '#000' or `#000` or right after bg-[
  content = content.replace(/#000(?![\da-fA-F])/gi, '#14151D');
  
  content = content.replace(/#ffffff/gi, '#EEE8CE');
  content = content.replace(/#fff(?![\da-fA-F])/gi, '#EEE8CE');

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${filePath}`);
  }
}

const files = execSync('find ./src -type f -name "*.tsx" -o -name "*.ts" -o -name "*.css"').toString().split('\n').filter(Boolean);
files.forEach(replaceInFile);

console.log("Color swap 2 complete.");
