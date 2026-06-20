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

function cleanDuplicates(content) {
  // We extract classNames and deduplicate words
  return content.replace(/className=(["'])(.*?)\1|className=\{`([^`]+)`\}/g, (match, quote, p1, p2) => {
    let clsString = p1 || p2;
    if (!clsString) return match;
    
    let words = clsString.split(/\s+/);
    let uniqueWords = [...new Set(words)];
    
    if (p1) return `className=${quote}${uniqueWords.join(' ')}${quote}`;
    if (p2) return `className={\`${uniqueWords.join(' ')}\`}`;
  });
}

let count = 0;
walkDir('src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let replaced = cleanDuplicates(content);
    if (content !== replaced) {
      fs.writeFileSync(filePath, replaced);
      count++;
    }
  }
});
console.log(`Cleaned duplicates in ${count} files.`);
