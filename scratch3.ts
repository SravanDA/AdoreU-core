import { db } from "./src/lib/db"
import { membershipService } from "./src/domains/catalog/services/membership.service"

async function run() {
  try {
    const ws = await db.workspace.findFirst();
    const user = await db.user.findFirst();
    if (!ws || !user) {
      console.log("No workspace or user");
      return;
    }
    console.log("Found Workspace:", ws.id);
    const membership = await membershipService.createMembership(ws.id, {
      name: "Test Direct Membership 3",
      price: 99.99,
      billingCycle: "monthly",
      assetArtworkUrl: "/assets/templates/heart-dark.png",
      benefits: []
    }, user.id);
    console.log("Created successfully:", membership.id);
  } catch (e) {
    console.error("Error creating:", e);
  }
}
run();
