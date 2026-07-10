const fs = require('fs');
const { execSync } = require('child_process');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  content = content.replace(/#14151D/gi, '#000000');
  content = content.replace(/#EEE8CE/gi, '#ffffff');
  content = content.replace(/#3D3796/gi, '#3f22ec');

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Reverted ${filePath}`);
  }
}

const files = execSync('find ./src -type f -name "*.tsx" -o -name "*.ts" -o -name "*.css"').toString().split('\n').filter(Boolean);
files.forEach(replaceInFile);

console.log("Color revert complete.");
