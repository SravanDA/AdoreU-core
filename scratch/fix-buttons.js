const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      if (f !== 'node_modules' && f !== '.git' && f !== '.next') {
        walkDir(dirPath, callback);
      }
    } else {
      if (f.endsWith('.tsx') || f.endsWith('.jsx')) {
        callback(path.join(dir, f));
      }
    }
  });
}

let modifiedFiles = 0;

walkDir('/Users/srvns/Desktop/AdoreU/src', function(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let modified = false;
  
  const buttonRegex = /<(Button|button|ActionButton)[^>]*className=(["'{`])([^>]*?)(["'`}])(?=[^>]*>)/g;
  
  const newContent = content.replace(buttonRegex, (match, tag, openQuote, classNames, closeQuote) => {
    if (/\bbg-white\b/.test(classNames)) {
      let newClassNames = classNames;
      
      // Remove previous attempts
      newClassNames = newClassNames.replace(/\btext-white\b/g, '');
      newClassNames = newClassNames.replace(/\btext-black\b/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-900\b/g, '');
      newClassNames = newClassNames.replace(/!text-slate-900/g, '');
      
      // Remove multiple spaces
      newClassNames = newClassNames.replace(/\s+/g, ' ').trim();
      
      // Always append !text-slate-900 to ensure it overrides .text-body / .text-caption global CSS
      if (!/\btext-(gray-\d+|blue-\d+|red-\d+|indigo-\d+|[a-zA-Z0-9_-]+-[89]00)\b/.test(newClassNames) && !/\btext-\[#/.test(newClassNames)) {
        newClassNames += ' !text-slate-900';
      }
      
      if (newClassNames !== classNames) {
        modified = true;
        return match.replace(classNames, newClassNames);
      }
    }
    return match;
  });

  const buttonRegex2 = /<(Button|button|ActionButton)[^>]*className=(["'{`])([^>]*?)(["'`}])(?=[^>]*\/>)/g;
  
  const finalContent = newContent.replace(buttonRegex2, (match, tag, openQuote, classNames, closeQuote) => {
    if (/\bbg-white\b/.test(classNames)) {
      let newClassNames = classNames;
      
      newClassNames = newClassNames.replace(/\btext-white\b/g, '');
      newClassNames = newClassNames.replace(/\btext-black\b/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-900\b/g, '');
      newClassNames = newClassNames.replace(/!text-slate-900/g, '');
      
      newClassNames = newClassNames.replace(/\s+/g, ' ').trim();
      
      if (!/\btext-(gray-\d+|blue-\d+|red-\d+|indigo-\d+|[a-zA-Z0-9_-]+-[89]00)\b/.test(newClassNames) && !/\btext-\[#/.test(newClassNames)) {
        newClassNames += ' !text-slate-900';
      }
      
      if (newClassNames !== classNames) {
        modified = true;
        return match.replace(classNames, newClassNames);
      }
    }
    return match;
  });

  if (modified) {
    fs.writeFileSync(filePath, finalContent, 'utf-8');
    console.log(`Updated ${filePath}`);
    modifiedFiles++;
  }
});

console.log(`Done! Modified ${modifiedFiles} files with !text-slate-900.`);
