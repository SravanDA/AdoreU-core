const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'prisma/schema.prisma');
let content = fs.readFileSync(file, 'utf8');

const targetLine = 'fullName              String                   @map("full_name")';
const injection = '\n  avatarUrl             String?                  @map("avatar_url")';

if (content.includes(targetLine)) {
  content = content.replace(targetLine, targetLine + injection);
  fs.writeFileSync(file, content);
  console.log("Schema updated successfully");
} else {
  console.log("Target line not found");
  process.exit(1);
}
