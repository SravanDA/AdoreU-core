const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const appt = await prisma.appointment.findFirst({
    where: { status: "booked" }
  });
  console.log("Found appointment:", appt.id);
  console.log("Current startsAt:", appt.startsAt);
  
  const newStartsAt = new Date(appt.startsAt.getTime() + 15 * 60000); // add 15 mins
  console.log("Trying to update to:", newStartsAt);
  
  // mock what updateAppointmentAction does
  const data = {
    startsAt: newStartsAt,
    overrideConflict: true
  };
  
  try {
    const res = await prisma.appointment.update({
      where: { id: appt.id },
      data: { startsAt: newStartsAt }
    });
    console.log("Success! Updated to:", res.startsAt);
  } catch(e) {
    console.error("Failed!", e);
  }
}
run();
