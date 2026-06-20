import { db } from "./src/lib/db"

async function seedToday() {
  const ws = await db.workspace.findFirst()
  if (!ws) throw new Error("No workspace")
  const workspaceId = ws.id

  // Create some signals
  await db.signal.createMany({
    data: [
      {
        workspaceId,
        type: "vip_at_risk",
        severity: "critical",
        status: "active",
        title: "VIP Client Overdue",
        description: "Sarah Jenkins hasn't visited in 90 days. She normally visits every 30 days.",
      },
      {
        workspaceId,
        type: "low_stock",
        severity: "info",
        status: "active",
        title: "Olaplex No. 3 Low Stock",
        description: "Only 2 units remaining in retail inventory.",
      }
    ]
  })

  // Create some opportunities
  await db.opportunity.createMany({
    data: [
      {
        workspaceId,
        type: "membership_upsell",
        priority: "high",
        status: "identified",
        title: "Membership Upsell: Emma Watson",
        description: "Emma has paid for 3 blowouts this month. She would save ₹1,500 with the Signature Membership.",
        potentialValue: 15000,
      },
      {
        workspaceId,
        type: "rebooking",
        priority: "medium",
        status: "identified",
        title: "Recover Lost Client: Jessica Alba",
        description: "Jessica cancelled her appointment yesterday and hasn't rebooked.",
        potentialValue: 3500,
      }
    ]
  })

  console.log("✅ Seeded signals and opportunities")
}

seedToday()
  .catch(console.error)
  .finally(() => db.$disconnect())
