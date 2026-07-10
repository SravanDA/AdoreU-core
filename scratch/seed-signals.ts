import { db } from "../src/lib/db";
import { intelligencePipelineService } from "../src/domains/intelligence/core/intelligence-pipeline.service";
import { revalidatePath } from "next/cache";

async function run() {
  console.log("🔍 Finding workspaces...");
  const workspaces = await db.workspace.findMany();
  if (workspaces.length === 0) {
    console.error("No workspaces found!");
    process.exit(1);
  }
  
  for (const workspace of workspaces) {
    // Clear any existing mock signals
    await db.signal.deleteMany({ where: { workspaceId: workspace.id } });

  console.log("\n🚨 Injecting mock operational signals...");
  
  // 1. VIP Overdue Signal
  await db.signal.create({
    data: {
      workspaceId: workspace.id,
      type: "VIP_OVERDUE",
      title: "VIP Client Overdue",
      description: "Sarah Jenkins (Top 1% spender) is 30 days overdue for her regular appointment.",
      severity: "critical",
      status: "active",
      entityId: "sarah_jenkins_123",
      metadata: { domain: "retention", lifetimeValue: 4500 },
      expiresAt: new Date(Date.now() + 86400000)
    }
  });

  // 2. Low Utilization Signal
  await db.signal.create({
    data: {
      workspaceId: workspace.id,
      type: "LOW_UTILIZATION_TODAY",
      title: "Low Staff Utilization",
      description: "Only 22% of available hours are booked today.",
      severity: "warning",
      status: "active",
      metadata: { domain: "operations" },
      expiresAt: new Date(Date.now() + 86400000)
    }
  });

  // 3. Revenue Behind Pace Signal
  await db.signal.create({
    data: {
      workspaceId: workspace.id,
      type: "REVENUE_BEHIND_PACE",
      title: "Revenue Behind Pace",
      description: "Today's revenue is projecting 15% behind the daily target.",
      severity: "warning",
      status: "active",
      metadata: { domain: "revenue" },
      expiresAt: new Date(Date.now() + 86400000)
    }
  });

  console.log("✅ Signals seeded in database for workspace " + workspace.id);
  } // End of workspace loop

  // We don't need to run the pipeline here since the Next.js UI runs it dynamically!
  console.log("✅ Done! You can now refresh the Intelligence OS page (http://localhost:3000/intelligence) to see the pipeline in action!");
}

run().catch(console.error).finally(() => process.exit(0));
