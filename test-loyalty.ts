import { db } from "./src/lib/db"

async function main() {
  const ws = await db.workspace.findFirst();
  console.log("Found workspace:", ws?.id);
  
  if (ws) {
    const fromAction = await db.loyaltyProgram.upsert({
      where: { workspaceId: ws.id },
      create: {
        workspaceId: ws.id,
        isActive: false,
        pointsPerDollar: 1,
        redemptionRatio: 100, // 100 points = $1
      },
      update: {}
    }).catch(e => e.message);
    console.log("Upsert result:", fromAction);
  }
}
main()
