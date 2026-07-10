const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else if (dirPath.endsWith('.tsx') || dirPath.endsWith('.jsx')) {
      callback(path.join(dirPath));
    }
  });
}

const targets = [];
walkDir('./src', (filePath) => {
  const content = fs.readFileSync(filePath, 'utf8');
  if (
    content.match(/<X[\s/>]/) || 
    content.match(/>\s*(Close|Cancel)\s*<\//i) ||
    content.match(/showCloseButton=\{true\}/) || // default close button
    (!content.match(/showCloseButton=\{false\}/) && content.match(/<SheetContent|<DialogContent/)) // components with default close button
  ) {
    targets.push(filePath);
  }
});
console.log(targets.join('\n'));
