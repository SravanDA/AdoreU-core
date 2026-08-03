import { db } from "./src/lib/db";
import { getPremiumFeaturesAction } from "./src/platform/workspace/actions/premium.actions";

async function main() {
  console.log("Checking workspace settings schema...");
  const settings = await db.workspaceSettings.findFirst();
  console.log("Settings found:", settings);
}

main().catch(console.error);
