import { NextResponse } from 'next/server';
import { PilotScenarioRunner } from '@/scripts/demo/services/pilot-scenario-runner';
import { requireAdminAuth } from "@/lib/api-auth";

export async function POST(req: Request) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { scenarioId } = body;

    if (!scenarioId) {
      return NextResponse.json({ error: 'scenarioId is required' }, { status: 400 });
    }

    await PilotScenarioRunner.simulateScenario(scenarioId);

    return NextResponse.json({ message: `Scenario ${scenarioId} injected successfully.` });
  } catch (error: any) {
    console.error('Error generating scenario:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
