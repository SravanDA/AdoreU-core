import fs from 'fs';
import path from 'path';

const searchDir = '/Users/srvns/Desktop/AdoreU/src';

function findFilesWithRupee(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findFilesWithRupee(fullPath, fileList);
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('₹')) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

const files = findFilesWithRupee(searchDir);
console.log(`Found ${files.length} files with ₹ symbol.`);

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;
  
  if (file.endsWith('.tsx')) {
    // Add import
    if (!content.includes('CurrencyDisplay')) {
      const importStmt = `import { CurrencyDisplay } from "@/components/ui/currency-display"\n`;
      const lastImportIndex = content.lastIndexOf('import ');
      if (lastImportIndex !== -1) {
        const endOfLastImport = content.indexOf('\n', lastImportIndex);
        content = content.slice(0, endOfLastImport + 1) + importStmt + content.slice(endOfLastImport + 1);
      } else {
        content = importStmt + '\n' + content;
      }
    }

    // Replace JSX patterns
    // Pattern 1: ₹{someVariable} -> <CurrencyDisplay amount={someVariable} />
    // Using a non-greedy match that stops at the first closing brace.
    // This works if there are no nested braces.
    content = content.replace(/₹\{([^}]+)\}/g, '<CurrencyDisplay amount={$1} />');
    
    // Pattern 2: ₹2500 -> <CurrencyDisplay amount={2500} />
    content = content.replace(/₹([0-9,.]+)/g, (match, p1) => {
      const numStr = p1.replace(/,/g, '');
      return `<CurrencyDisplay amount={${numStr}} />`;
    });

  } else if (file.endsWith('.ts')) {
    // For services/actions
    // Wait, adding formatCurrencyServer is tricky because it's async and we might not be in an async function.
    // Instead of formatCurrencyServer, let's use a simpler formatting or just leave the ₹ for manual review?
    // Let's try replacing ₹${...} with ${await formatCurrencyServer(...)} and we will manually fix any missing async.
    
    if (!content.includes('formatCurrencyServer')) {
      content = `import { formatCurrencyServer } from "@/lib/currency"\n` + content;
    }

    content = content.replace(/₹\$\{([^}]+)\}/g, '$$${await formatCurrencyServer($1)}');
    // Also handle simple numbers ₹2500 -> ${await formatCurrencyServer(2500)} inside template strings?
    // For now, let's just do the ${...} one.
  }

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated: ${file}`);
  }
}
