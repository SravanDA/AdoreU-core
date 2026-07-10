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
  
  // Need a robust regex for extracting the className attribute of a button tag.
  const buttonRegex = /<(Button|button|ActionButton)([^>]*?)className=(["'{`])([\s\S]*?)(["'`}])(?=[^>]*>)/g;
  
  const newContent = content.replace(buttonRegex, (match, tag, beforeClass, openQuote, classNames, closeQuote) => {
    let newClassNames = classNames;
    
    if (/\bbg-white\b/.test(classNames)) {
      // It's a white button -> black text
      newClassNames = newClassNames.replace(/\btext-white\b/g, '');
      newClassNames = newClassNames.replace(/!text-white/g, '');
      newClassNames = newClassNames.replace(/\btext-white\/\d+\b/g, ''); // remove text-white/50 etc
      newClassNames = newClassNames.replace(/\btext-black\b/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-900\b/g, '');
      newClassNames = newClassNames.replace(/!text-slate-900/g, '');
      
      newClassNames = newClassNames.replace(/\s+/g, ' ').trim();
      newClassNames += ' !text-slate-900';
    } else {
      // It's NOT a white button -> white text
      newClassNames = newClassNames.replace(/\btext-black\b/g, '');
      newClassNames = newClassNames.replace(/!text-black/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-900\b/g, '');
      newClassNames = newClassNames.replace(/!text-slate-900/g, '');
      newClassNames = newClassNames.replace(/\btext-adu-critical\b/g, '');
      newClassNames = newClassNames.replace(/\btext-white\b/g, '');
      newClassNames = newClassNames.replace(/!text-white/g, '');
      newClassNames = newClassNames.replace(/\btext-white\/\d+\b/g, ''); // replace text-white/50
      newClassNames = newClassNames.replace(/\btext-slate-\d+\b/g, '');
      newClassNames = newClassNames.replace(/\btext-gray-\d+\b/g, '');
      newClassNames = newClassNames.replace(/\btext-blue-\d+\b/g, '');
      
      newClassNames = newClassNames.replace(/\s+/g, ' ').trim();
      newClassNames += ' !text-white';
    }
    
    if (newClassNames !== classNames) {
      modified = true;
      return `<${tag}${beforeClass}className=${openQuote}${newClassNames}${closeQuote}`;
    }
    return match;
  });

  const buttonRegex2 = /<(Button|button|ActionButton)([^>]*?)className=(["'{`])([\s\S]*?)(["'`}])(?=[^>]*\/>)/g;
  
  const finalContent = newContent.replace(buttonRegex2, (match, tag, beforeClass, openQuote, classNames, closeQuote) => {
    let newClassNames = classNames;
    
    if (/\bbg-white\b/.test(classNames)) {
      // white button -> black text
      newClassNames = newClassNames.replace(/\btext-white\b/g, '');
      newClassNames = newClassNames.replace(/!text-white/g, '');
      newClassNames = newClassNames.replace(/\btext-white\/\d+\b/g, '');
      newClassNames = newClassNames.replace(/\btext-black\b/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-900\b/g, '');
      newClassNames = newClassNames.replace(/!text-slate-900/g, '');
      
      newClassNames = newClassNames.replace(/\s+/g, ' ').trim();
      newClassNames += ' !text-slate-900';
    } else {
      // non-white button -> white text
      newClassNames = newClassNames.replace(/\btext-black\b/g, '');
      newClassNames = newClassNames.replace(/!text-black/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-900\b/g, '');
      newClassNames = newClassNames.replace(/!text-slate-900/g, '');
      newClassNames = newClassNames.replace(/\btext-adu-critical\b/g, '');
      newClassNames = newClassNames.replace(/\btext-white\b/g, '');
      newClassNames = newClassNames.replace(/!text-white/g, '');
      newClassNames = newClassNames.replace(/\btext-white\/\d+\b/g, '');
      newClassNames = newClassNames.replace(/\btext-slate-\d+\b/g, '');
      newClassNames = newClassNames.replace(/\btext-gray-\d+\b/g, '');
      newClassNames = newClassNames.replace(/\btext-blue-\d+\b/g, '');
      
      newClassNames = newClassNames.replace(/\s+/g, ' ').trim();
      newClassNames += ' !text-white';
    }
    
    if (newClassNames !== classNames) {
      modified = true;
      return `<${tag}${beforeClass}className=${openQuote}${newClassNames}${closeQuote}`;
    }
    return match;
  });

  if (modified) {
    fs.writeFileSync(filePath, finalContent, 'utf-8');
    console.log(`Updated ${filePath}`);
    modifiedFiles++;
  }
});

console.log(`Done! Modified ${modifiedFiles} files to strictly enforce text color rules.`);
