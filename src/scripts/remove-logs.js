const fs = require('fs');
const { execSync } = require('child_process');

const files = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"').toString().split('\n').filter(Boolean);

let changedFiles = 0;
for (const file of files) {
    if (
        file.includes('.test.ts') || 
        file.includes('.spec.ts') || 
        file.includes('scripts/') || 
        file.includes('e2e/') || 
        file.includes('worker.ts')
    ) {
        continue;
    }

    if (!fs.existsSync(file)) continue;

    let content = fs.readFileSync(file, 'utf8');
    let newContent = content;
    
    if (newContent.includes('console.log(')) {
        newContent = newContent.replace(/console\.log\(/g, 'logger.info(');
    }
    
    if (newContent !== content) {
        // Only inject import if it doesn't exist
        if (!newContent.includes('import { logger }')) {
           // Insert after "use client" or "use server" if it exists
           if (newContent.startsWith('"use client"') || newContent.startsWith('"use server"') || newContent.startsWith("'use client'") || newContent.startsWith("'use server'")) {
               const lines = newContent.split('\n');
               lines.splice(1, 0, '\nimport { logger } from "@/lib/logger"');
               newContent = lines.join('\n');
           } else {
               newContent = 'import { logger } from "@/lib/logger"\n' + newContent;
           }
        }
        fs.writeFileSync(file, newContent);
        changedFiles++;
    }
}
console.log(`Replaced console.log with logger.info in ${changedFiles} files`);
