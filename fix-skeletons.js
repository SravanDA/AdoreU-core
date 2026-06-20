const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next') walkDir(dirPath, callback);
    } else {
      callback(path.join(dir, f));
    }
  });
}

function replaceClasses(content) {
  return content.replace(/\banimate-pulse\b/g, 'adu-shimmer');
}

let count = 0;
walkDir('src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let replaced = replaceClasses(content);
    if (content !== replaced) {
      fs.writeFileSync(filePath, replaced);
      count++;
    }
  }
});
console.log(`Replaced animate-pulse with adu-shimmer in ${count} files.`);
