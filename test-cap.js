require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
(async () => {
  const cap = await db.roleCapability.findFirst({
    where: {
      role: { name: 'professional' },
      capabilityCode: 'scheduling:appointment.view'
    }
  });
  console.log('Professional cap:', cap);
  
  const staff = await db.user.findFirst({ where: { email: 'staff@salon.com' } });
  if (staff) {
    const mem = await db.userWorkspaceMembership.findFirst({ where: { userId: staff.id } });
    console.log('Staff membership:', mem);
  }
})();
