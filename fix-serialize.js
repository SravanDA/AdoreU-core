const fs = require('fs');
const path = require('path');

const srcDir = path.join(process.cwd(), 'src/domains');

function findFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      findFiles(filePath, fileList);
    } else if (filePath.endsWith('.actions.ts')) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const actionFiles = findFiles(srcDir);

for (const file of actionFiles) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  // Add import if needed
  if (!content.includes('serializeClient(') && content.match(/return ok\((await |[a-zA-Z_])/)) {
    // try to add import serializeClient from @/lib/serialize
    const importStatement = `import { serializeClient } from "@/lib/serialize"\n`;
    // find last import
    const lastImportIndex = content.lastIndexOf('import ');
    if (lastImportIndex !== -1) {
      const endOfLine = content.indexOf('\n', lastImportIndex);
      content = content.slice(0, endOfLine + 1) + importStatement + content.slice(endOfLine + 1);
    } else {
      content = importStatement + content;
    }
  }

  // Replace return ok(await foo(...)) with return ok(serializeClient(await foo(...)))
  // We'll use a regex that handles balanced parentheses? Hard in JS.
  // Let's do simple regex for ok(await ...)
  const newContent = content.replace(/return ok\(\s*(await\s+[a-zA-Z0-9_.]+\([^)]*\))\s*\)/g, 'return ok(serializeClient($1))');
  
  // also replace return ok(variable)
  // this regex matches `return ok(identifier)` where identifier is just a variable
  const newContent2 = newContent.replace(/return ok\(\s*([a-zA-Z0-9_]+)\s*\)/g, (match, p1) => {
     if (p1 === 'true' || p1 === 'false' || p1 === 'null' || p1 === 'undefined') return match;
     return `return ok(serializeClient(${p1}))`;
  });

  if (content !== newContent2) {
    // ensure serializeClient is imported
    if (!newContent2.includes('import { serializeClient }')) {
      const importStatement = `import { serializeClient } from "@/lib/serialize"\n`;
      const lastImportIndex = newContent2.lastIndexOf('import ');
      if (lastImportIndex !== -1) {
        const endOfLine = newContent2.indexOf('\n', lastImportIndex);
        content = newContent2.slice(0, endOfLine + 1) + importStatement + newContent2.slice(endOfLine + 1);
      }
    } else {
      content = newContent2;
    }
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
  }
}
