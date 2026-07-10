const fs = require('fs');
const file = 'src/lib/db.ts';
let code = fs.readFileSync(file, 'utf8');

// Increase max connections in development from 10 to 30
code = code.replace(/max: process\.env\.VERCEL_ENV === "production" \? 5 : 10/g, 'max: process.env.VERCEL_ENV === "production" ? 5 : 30');

fs.writeFileSync(file, code);
