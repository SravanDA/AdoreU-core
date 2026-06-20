const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next') walkDir(dirPath, callback);
    } else {
      callback(path.join(dir, f));
    }
  });
}

function replaceClasses(content) {
  // Micro
  content = content.replace(/\btext-xs\b/g, 'text-[11px] uppercase tracking-widest');
  content = content.replace(/\btext-\[10px\]\b/g, 'text-[11px] uppercase tracking-widest');
  content = content.replace(/\btext-\[12px\]\b/g, 'text-[11px] uppercase tracking-widest');
  // Label
  content = content.replace(/\btext-sm\b/g, 'text-[13px] font-medium tracking-wide');
  content = content.replace(/\btext-\[14px\]\b/g, 'text-[13px] font-medium tracking-wide');
  // Body
  content = content.replace(/\btext-base\b/g, 'text-[15px] leading-relaxed');
  content = content.replace(/\btext-lg\b/g, 'text-[15px] leading-relaxed');
  // Heading
  content = content.replace(/\btext-xl\b/g, 'text-2xl font-medium tracking-tight');
  content = content.replace(/\btext-3xl\b/g, 'text-2xl font-medium tracking-tight');
  // Display
  content = content.replace(/\btext-5xl\b/g, 'text-4xl font-light tracking-tight');
  
  // Deduplicate combinations if we caused overlaps
  content = content.replace(/uppercase uppercase/g, 'uppercase');
  content = content.replace(/tracking-widest tracking-widest/g, 'tracking-widest');
  content = content.replace(/font-medium font-medium/g, 'font-medium');
  content = content.replace(/tracking-wide tracking-wide/g, 'tracking-wide');
  content = content.replace(/leading-relaxed leading-relaxed/g, 'leading-relaxed');
  content = content.replace(/tracking-tight tracking-tight/g, 'tracking-tight');
  
  // Copy changes
  content = content.replace(/>Dashboard</g, '>Daily Brief<');
  content = content.replace(/"Dashboard"/g, '"Daily Brief"');
  
  content = content.replace(/>Add Service</g, '>Curate Service<');
  content = content.replace(/"Add Service"/g, '"Curate Service"');
  content = content.replace(/\bAdd Service\b/g, 'Curate Service');
  
  content = content.replace(/>Add Product</g, '>Introduce Product<');
  content = content.replace(/"Add Product"/g, '"Introduce Product"');
  
  content = content.replace(/>Add Member</g, '>Introduce Member<');
  content = content.replace(/"Add Member"/g, '"Introduce Member"');
  content = content.replace(/>Add Team Member</g, '>Introduce Team Member<');
  
  content = content.replace(/>Save Changes</g, '>Confirm Changes<');
  content = content.replace(/"Save Changes"/g, '"Confirm Changes"');
  
  content = content.replace(/>Save Profile</g, '>Confirm Profile<');
  content = content.replace(/>Save Assignments</g, '>Confirm Assignments<');
  
  content = content.replace(/>Edit</g, '>Refine<');
  content = content.replace(/"Edit"/g, '"Refine"');
  
  content = content.replace(/>Delete</g, '>Withdraw<');
  
  content = content.replace(/>No results found\.?</g, '>You\'re all caught up.<');
  content = content.replace(/"No results found\.?"/g, '"You\'re all caught up."');
  
  content = content.replace(/>No active services at the moment</g, '>No services require attention<');
  content = content.replace(/>No data</g, '>You\'re all caught up<');
  
  return content;
}

let count = 0;
walkDir('src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let replaced = replaceClasses(content);
    if (content !== replaced) {
      fs.writeFileSync(filePath, replaced);
      count++;
    }
  }
});
console.log(`Updated typography and copy in ${count} files.`);
