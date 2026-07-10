import { db } from "../src/lib/db"

async function main() {
  const users = await db.user.findMany({
    include: {
      memberships: true
    }
  })

  console.log(`Found ${users.length} users.`)
  for (const u of users) {
    console.log(`User: ${u.email} (AuthID: ${u.authId}) - Memberships: ${u.memberships.length}`)
    if (u.memberships.length === 0) {
      console.log(`Deleting broken user ${u.email}...`)
      await db.user.delete({ where: { id: u.id } })
      console.log(`Deleted.`)
    }
  }
}

main().catch(console.error)
