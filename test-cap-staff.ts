import "dotenv/config"
import { db } from "./src/lib/db"
async function check() {
  const staff = await db.user.findFirst({ where: { email: "staff@salon.com" } })
  const mem = await db.userWorkspaceMembership.findFirst({
    where: { userId: staff?.id },
    include: {
      role: {
        include: {
          capabilities: {
            where: { capabilityCode: "scheduling:appointment.view" }
          }
        }
      }
    }
  })
  console.log("Membership role capabilities:", JSON.stringify(mem?.role?.capabilities, null, 2))
}
check()
