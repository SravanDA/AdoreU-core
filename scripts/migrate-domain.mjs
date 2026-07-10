import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const oldDomain = process.argv[2];
let newDomain = process.argv[3];

if (!oldDomain || !newDomain) {
  console.error("Usage: node migrate-domain.mjs <old-domain> <new-domain> [--subdirectory <subdir>]");
  process.exit(1);
}

// Check for --subdirectory flag
const subdirIndex = process.argv.indexOf('--subdirectory');
let subdirectory = '';
if (subdirIndex !== -1 && process.argv.length > subdirIndex + 1) {
  subdirectory = process.argv[subdirIndex + 1];
  newDomain = path.join(newDomain, subdirectory); // append to newDomain for imports
}

const srcDir = path.resolve(__dirname, '../src');
const oldDomainPath = path.join(srcDir, 'domains', oldDomain);
// Target directory mapping
let targetBaseDir = path.join(srcDir, 'domains');
if (newDomain.startsWith('platform/')) {
    targetBaseDir = srcDir;
} else if (newDomain.startsWith('scripts/')) {
    targetBaseDir = path.resolve(__dirname, '..');
}

// If we are moving to platform, we want to strip the platform/ prefix for the path since targetBaseDir is srcDir
let targetPathSuffix = newDomain;
if (newDomain.startsWith('platform/')) {
    targetPathSuffix = newDomain; // src/platform/...
}

const newDomainPath = subdirectory 
    ? path.join(targetBaseDir, process.argv[3], subdirectory) 
    : path.join(targetBaseDir, targetPathSuffix);


console.log(`Migrating ${oldDomain} -> ${newDomain}`);
console.log(`Source: ${oldDomainPath}`);
console.log(`Target: ${newDomainPath}`);

// 1. Create target directory if it doesn't exist
if (!fs.existsSync(newDomainPath)) {
  fs.mkdirSync(newDomainPath, { recursive: true });
}

// 2. Move files
function moveFiles(src, dest) {
  if (!fs.existsSync(src)) return;
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
      }
      moveFiles(srcPath, destPath);
    } else {
        if(!fs.existsSync(destPath)) {
            fs.renameSync(srcPath, destPath);
            console.log(`Moved: ${srcPath} -> ${destPath}`);
        } else {
             console.warn(`Skipping move (exists): ${destPath}`);
        }
    }
  }
}

if (fs.existsSync(oldDomainPath)) {
    moveFiles(oldDomainPath, newDomainPath);
} else {
    console.warn(`Source directory does not exist: ${oldDomainPath}`);
}


// 3. Rewrite imports
function rewriteImports(dir, oldPrefix, newPrefix) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      rewriteImports(fullPath, oldPrefix, newPrefix);
    } else if (entry.isFile() && (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx'))) {
      let content = fs.readFileSync(fullPath, 'utf-8');
      
      // Regex to find imports like from "@/domains/oldDomain/..." or from '@/domains/oldDomain/...'
      const regex = new RegExp(`from (['"])@\\/domains\\/${oldDomain}(['"\\/])`, 'g');
      
      let replaceTarget = `@/domains/${newDomain}`;
      if (newDomain.startsWith('platform/')) {
          replaceTarget = `@/${newDomain}`;
      } else if (newDomain.startsWith('scripts/')) {
           replaceTarget = `@/${newDomain}`; 
      }

      const newContent = content.replace(regex, `from $1${replaceTarget}$2`);
      
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent, 'utf-8');
        console.log(`Updated imports in: ${fullPath}`);
      }
    }
  }
}

const oldPrefixForRegex = oldDomain;
const newPrefixForRegex = newDomain;
console.log(`Rewriting imports: @/domains/${oldPrefixForRegex} -> ${newDomain.startsWith('platform') || newDomain.startsWith('script') ? '@/' : '@/domains/'}${newPrefixForRegex}`);
rewriteImports(srcDir, oldPrefixForRegex, newPrefixForRegex);

console.log('Migration step complete.');
