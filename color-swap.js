const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Replace old accent with new accent
  content = content.replace(/#3f22ec/g, '#3D3796');
  content = content.replace(/#3F22EC/g, '#3D3796');

  // Replace old off-white with new cream white
  content = content.replace(/#FCFBF8/g, '#EEE8CE');
  content = content.replace(/#fcfbf8/g, '#EEE8CE');

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${filePath}`);
  }
}

const files = execSync('find ./src -type f -name "*.tsx" -o -name "*.ts" -o -name "*.css"').toString().split('\n').filter(Boolean);
files.forEach(replaceInFile);

console.log("Color swap complete.");
