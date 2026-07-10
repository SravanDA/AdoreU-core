import { NextResponse } from 'next/server';
import { DemoGeneratorService } from '@/scripts/demo/services/demo-generator.service';
import { requireAdminAuth } from "@/lib/api-auth";

export async function POST(request: Request) {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  try {
    const { workspaceId, targetDate, appointmentCount } = await request.json();

    if (!workspaceId) {
      return NextResponse.json({ error: 'workspaceId is required.' }, { status: 400 });
    }

    const dateToGenerate = targetDate ? new Date(targetDate) : new Date();
    const count = appointmentCount || 10;

    await DemoGeneratorService.generateDay(workspaceId, dateToGenerate, count);

    return NextResponse.json({ 
      success: true, 
      message: `Generated ${count} appointments for ${dateToGenerate.toISOString()}` 
    });
  } catch (error: any) {
    console.error('Simulation generation error:', error);
    return NextResponse.json({ error: error.message || 'Generation failed' }, { status: 500 });
  }
}
