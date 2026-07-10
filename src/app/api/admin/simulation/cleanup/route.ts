import { NextResponse } from 'next/server';
import { DemoCleanupService } from '@/scripts/demo/services/demo-cleanup.service';
import { requireAdminAuth } from "@/lib/api-auth";

export async function POST(request: Request) {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  try {
    const { workspaceId } = await request.json();

    if (!workspaceId) {
      return NextResponse.json({ error: 'workspaceId is required.' }, { status: 400 });
    }

    await DemoCleanupService.executeNuclearCleanup(workspaceId);

    return NextResponse.json({ 
      success: true, 
      message: `Nuclear cleanup executed successfully for workspace ${workspaceId}` 
    });
  } catch (error: any) {
    console.error('Simulation cleanup error:', error);
    return NextResponse.json({ error: error.message || 'Cleanup failed' }, { status: 500 });
  }
}
// force recompile
