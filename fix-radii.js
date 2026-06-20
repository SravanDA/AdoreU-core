const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

let count = 0;
walkDir('src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let replaced = content.replace(/rounded-(sm|md|lg|xl|2xl|3xl)/g, 'rounded-none');
    // Also replace lone "rounded " with "rounded-none " except if it's already rounded-none or rounded-full
    replaced = replaced.replace(/(\s)rounded([\s'"])/g, '$1rounded-none$2');
    
    if (content !== replaced) {
      fs.writeFileSync(filePath, replaced);
      count++;
    }
  }
});
console.log(`Updated ${count} files.`);
