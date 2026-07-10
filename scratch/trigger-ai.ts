import { db } from "../src/lib/db";
import { intelligencePipelineService } from "../src/domains/intelligence/core/intelligence-pipeline.service";

async function run() {
  console.log("🔍 Finding workspace...");
  const workspace = await db.workspace.findFirst();
  if (!workspace) {
    console.error("No workspace found!");
    process.exit(1);
  }
  console.log(`✅ Using Workspace: ${workspace.id}`);

  console.log("\n🚨 Injecting a mock operational signal (Drop in rebookings)...");
  
  // Create a mock signal to force the decision engine to act
  const signal = await db.signal.create({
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
  console.log(`✅ Signal created: ${signal.id}`);

  console.log("\n🧠 Running Intelligence Pipeline (This will call the LLM)...");
  console.time("Pipeline Execution");
  
  const result = await intelligencePipelineService.runPipeline(workspace.id);
  
  console.timeEnd("Pipeline Execution");
  
  console.log("\n✨ AI Generated Recommendations:");
  if (result.recommendations.length === 0) {
    console.log("No recommendations generated (Check if decision rules match 'rebook_dropoff').");
  } else {
    result.recommendations.forEach(rec => {
      console.log(`\n======================================`);
      console.log(`🎯 Title: ${rec.title}`);
      console.log(`🔥 Priority Score: ${rec.priorityScore}`);
      console.log(`\n🤖 LLM Narrative:`);
      console.log(`   Explanation: ${rec.narrative.explanation}`);
      console.log(`   Education:   ${rec.narrative.educationalContext}`);
      console.log(`   Coach:       ${rec.narrative.coachingNote}`);
      console.log(`======================================\n`);
    });
  }

  // Cleanup the mock signal
  await db.signal.delete({ where: { id: signal.id } });
  console.log("🧹 Cleaned up mock signal.");
}

run().catch(console.error).finally(() => process.exit(0));
