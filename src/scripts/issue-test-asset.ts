import { db } from "../lib/db"
import { publishEvent } from "../lib/events"
import { EventTypes } from "../lib/events"
import "../lib/events.init"

async function run() {
  const customer = await db.customer.findFirst()
  if (!customer) {
    console.log("No customers found.")
    return
  }
  
  const workspaceId = customer.workspaceId
  console.log(`Issuing test membership to customer ${customer.id}...`)

  // Publish a fake membership purchased event
  await publishEvent({
    type: EventTypes.MEMBERSHIP_PURCHASED,
    workspaceId,
    entityType: "membership",
    entityId: "mem_mock_" + Date.now(),
    payload: {
      workspaceId,
      customerId: customer.id,
      membershipId: "mem_mock_" + Date.now(),
      tier: "black",
      name: "AdoreU Black Signature",
      ownerName: "Guest",
      salonName: "AdoreU Salon",
      artworkUrl: "/assets/templates/heart-purple.png",
      amount: 1500,
      currency: "USD",
      purchasedAt: new Date().toISOString()
    }
  })

  // We should wait a brief moment for async handlers to finish
  await new Promise(r => setTimeout(r, 2000))

  const assets = await db.issuedAsset.findMany({
    where: { ownerId: customer.id }
  })

  console.log(`Issued ${assets.length} assets to ${customer.fullName} (${customer.id})`)
  process.exit(0)
}

run().catch(console.error)
