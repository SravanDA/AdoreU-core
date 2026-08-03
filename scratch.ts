import { db } from "./src/lib/db"
import { membershipService } from "./src/domains/catalog/services/membership.service"

async function run() {
  try {
    const ws = await db.workspace.findFirst();
    if (!ws) {
      console.log("No workspace");
      return;
    }
    console.log("Found Workspace:", ws.id);
    const memberships = await membershipService.listMemberships(ws.id, {});
    console.log("Memberships in DB:", memberships.total);
    for (const m of memberships.memberships) {
      console.log("-", m.name, "created at", m.createdAt);
    }
  } catch (e) {
    console.error("Error:", e);
  }
}
run();
