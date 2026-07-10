import { db } from "./src/lib/db"
async function run() {
  try {
    const res = await db.user.findFirst()
    console.log(res)
  } catch (e) {
    console.error(e)
  }
}
run()
