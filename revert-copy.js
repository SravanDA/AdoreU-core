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
  let original = content;
  
  // Revert Over-the-top Verbs
  content = content.replace(/>Curate Service</g, '>Add Service<');
  content = content.replace(/"Curate Service"/g, '"Add Service"');
  content = content.replace(/\bCurate Service\b/g, 'Add Service');
  
  content = content.replace(/>Introduce Product</g, '>Add Product<');
  content = content.replace(/"Introduce Product"/g, '"Add Product"');
  
  content = content.replace(/>Introduce Member</g, '>Add Member<');
  content = content.replace(/"Introduce Member"/g, '"Add Member"');
  content = content.replace(/>Introduce Team Member</g, '>Add Team Member<');
  
  content = content.replace(/>Confirm Changes</g, '>Save Changes<');
  content = content.replace(/"Confirm Changes"/g, '"Save Changes"');
  
  content = content.replace(/>Confirm Profile</g, '>Save Profile<');
  content = content.replace(/>Confirm Assignments</g, '>Save Assignments<');
  
  content = content.replace(/>Refine</g, '>Edit<');
  content = content.replace(/"Refine"/g, '"Edit"');
  
  content = content.replace(/>Withdraw</g, '>Delete<');
  content = content.replace(/"Withdraw"/g, '"Delete"');

  // Specific Terminology Updates (Settings -> Preferences / Operating Rules)
  // "Settings" as a title or navigation link
  content = content.replace(/>Settings</g, '>Preferences<');
  content = content.replace(/"Settings"/g, '"Preferences"');
  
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
console.log(`Reverted copy in ${count} files.`);
