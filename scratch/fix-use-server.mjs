import fs from 'fs';
import path from 'path';

const searchDir = '/Users/srvns/Desktop/AdoreU/src';

function findFilesWithUseServer(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findFilesWithUseServer(fullPath, fileList);
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('"use server"') || content.includes("'use server'")) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

const files = findFilesWithUseServer(searchDir);

let fixedCount = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  
  if (content.includes('"use server"') || content.includes("'use server'")) {
    const useServerRegex = /^["']use server["'];?/gm;
    if (useServerRegex.test(content)) {
      // Remove all instances
      const newContent = content.replace(useServerRegex, '');
      // Put "use server" at the very top
      const finalContent = '"use server"\n\n' + newContent.replace(/^\s+/, '');
      
      // Only write if it's different (e.g. if "use server" was not at the top)
      // Actually, my regex removes all, so I'll just write it if the first line wasn't exactly "use server"
      if (!content.startsWith('"use server"') && !content.startsWith("'use server'")) {
        fs.writeFileSync(file, finalContent, 'utf8');
        fixedCount++;
        console.log(`Fixed: ${file}`);
      }
    }
  }
}

console.log(`Fixed ${fixedCount} files.`);
