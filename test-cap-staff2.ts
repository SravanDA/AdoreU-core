import "dotenv/config"
import { db } from "./src/lib/db"
async function check() {
  const cap = await db.capability.findUnique({ where: { code: "scheduling:appointment.view" } })
  console.log("Capability in DB:", cap)
}
check()
