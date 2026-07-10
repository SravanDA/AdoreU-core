import fs from 'fs';
import path from 'path';

const searchDir = '/Users/srvns/Desktop/AdoreU/src';

function findFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findFiles(fullPath, fileList);
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('formatCurrencyServer')) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

const files = findFiles(searchDir);

let fixedCount = 0;
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('formatCurrencyServer') && file !== '/Users/srvns/Desktop/AdoreU/src/lib/currency.server.ts') {
    // Replace import { formatCurrencyServer } from "@/lib/currency" with import { formatCurrencyServer } from "@/lib/currency.server"
    const newContent = content.replace(/from\s+["']@\/lib\/currency["']/g, 'from "@/lib/currency.server"');
    if (newContent !== content) {
      fs.writeFileSync(file, newContent, 'utf8');
      fixedCount++;
      console.log(`Updated import in: ${file}`);
    }
  }
}
console.log(`Fixed ${fixedCount} files.`);
