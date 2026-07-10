const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const srcDir = path.join(__dirname, 'src');
const appDir = path.join(srcDir, 'app', '(platform)');

// Find all valid routes
const validRoutes = new Set();
validRoutes.add('/');
validRoutes.add('/login');
validRoutes.add('/signup');

function collectRoutes(dir, baseRoute = '') {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir, { withFileTypes: true });
  let isPage = false;
  
  for (const item of items) {
    if (item.name === 'page.tsx' || item.name === 'page.js') {
      isPage = true;
    } else if (item.isDirectory()) {
      let routePart = item.name;
      // Handle dynamic routes like [id]
      if (routePart.startsWith('[') && routePart.endsWith(']')) {
        routePart = '*'; 
      }
      collectRoutes(path.join(dir, item.name), baseRoute + '/' + routePart);
    }
  }
  if (isPage && baseRoute) {
    validRoutes.add(baseRoute);
  }
}

collectRoutes(appDir);
console.log("Valid Route Patterns:", Array.from(validRoutes));

// Find all links in code
const links = new Set();
try {
  const result = execSync('grep -rEo "(href=\\"/[a-zA-Z0-9_/-]*\\"|router\\.push\\(\\"/[a-zA-Z0-9_/-]*\\"\\))" src/', { encoding: 'utf-8' });
  const lines = result.split('\n');
  for (const line of lines) {
    const match = line.match(/(?:href=|router\.push\()"(.*?)"\)?/);
    if (match && match[1]) {
      links.add(match[1]);
    }
  }
} catch (e) {
  // grep might exit 1 if no matches, but that's unlikely
}

// Find template strings with routes e.g. `/customers/${id}`
try {
  const result = execSync('grep -rEo "href=\\{\\`/[a-zA-Z0-9_/-]*\\$\\{.*\\}\\`\\}" src/', { encoding: 'utf-8' });
  const lines = result.split('\n');
  for (const line of lines) {
    const match = line.match(/href=\{\`(\/[a-zA-Z0-9_/-]*)\$\{/);
    if (match && match[1]) {
      // Append * to represent the dynamic part
      links.add(match[1] + '*');
    }
  }
} catch (e) { }

console.log("\nFound internal links in code:");
console.log(Array.from(links));

const deadLinks = [];
for (const link of links) {
  if (link === '/') continue;
  
  // Try to match link to a valid route pattern
  const parts = link.split('/').filter(Boolean);
  let matched = false;
  
  for (const route of validRoutes) {
    if (route === '/') continue;
    const routeParts = route.split('/').filter(Boolean);
    
    if (parts.length === routeParts.length || (routeParts[routeParts.length-1] === '*' && parts.length >= routeParts.length)) {
      let isMatch = true;
      for (let i = 0; i < parts.length; i++) {
        if (routeParts[i] && routeParts[i] !== '*' && routeParts[i] !== parts[i] && parts[i] !== '*') {
          isMatch = false;
          break;
        }
      }
      if (isMatch) {
        matched = true;
        break;
      }
    }
  }
  
  if (!matched) {
    deadLinks.push(link);
  }
}

console.log("\n--- POTENTIAL DEAD LINKS ---");
console.log(deadLinks);
