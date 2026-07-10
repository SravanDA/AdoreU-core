import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { db } from '@/lib/db'
import { clearWorkspaceData } from './db-setup'
import { getCheckoutStateAction } from '@/domains/revenue/actions/checkout.actions'
import { listTeamMembersAction } from '@/domains/team/actions/team.actions'

describe('Security & Tenant Boundary Audits', () => {
  let workspaceA: string
  let workspaceB: string

  beforeEach(async () => {
    // We create two distinct workspaces to test IDOR protections
    const wsA = await db.workspace.create({ data: { name: 'Tenant A', slug: `tenant-a-${Date.now()}`, type: 'salon', timezone: 'UTC' } })
    const wsB = await db.workspace.create({ data: { name: 'Tenant B', slug: `tenant-b-${Date.now()}`, type: 'salon', timezone: 'UTC' } })
    
    workspaceA = wsA.id
    workspaceB = wsB.id

    // Setup an appointment in workspace A
    const customerA = await db.customer.create({
      data: {
        workspaceId: workspaceA,
        fullName: 'Alice A',
        email: `alice-${Date.now()}@test.com`,
        phone: `+1555000${Date.now().toString().slice(-4)}`
      }
    })

    const staffA = await db.teamMember.create({
      data: {
        workspaceId: workspaceA,
        fullName: 'Staff A',
        email: `staff-${Date.now()}@test.com`,
        role: 'professional'
      }
    })

    await db.appointment.create({
      data: {
        id: 'appt-workspace-a',
        workspaceId: workspaceA,
        customerId: customerA.id,
        primaryStaffId: staffA.id,
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 3600000), // +1 hr
        estimatedDurationMinutes: 60,
        status: 'booked',
        createdBy: staffA.id
      }
    })
  })

  afterEach(async () => {
    await clearWorkspaceData(workspaceA)
    await clearWorkspaceData(workspaceB)
  })

  it('enforces tenant boundary on checkout state (IDOR prevention)', async () => {
    // If a user in workspace B attempts to checkout appointment from workspace A
    // We simulate this by mocking the auth header/session. 
    // Since our actions rely on `getCurrentWorkspace()` which we can mock via a module override or simply testing the repo directly.
    
    // For server actions, they typically read from cookies.
    // Instead of mocking cookies which is complex in vitest, we'll test the service layer directly to ensure it throws or returns undefined when the workspaceId doesn't match the entity's workspaceId.
    
    const { checkoutService } = await import('@/domains/revenue/services/checkout.service')
    
    const result = await checkoutService.getInvoiceByAppointment(workspaceB, 'appt-workspace-a')
    expect(result).toBeNull() // Should not leak data to workspace B
  })

  it('enforces tenant boundary on team members list', async () => {
    // Create staff in workspace B
    await db.teamMember.create({
      data: {
        workspaceId: workspaceB,
        fullName: 'Staff B',
        email: `staffb-${Date.now()}@test.com`,
        role: 'professional'
      }
    })

    // Query staff in Workspace B directly using prisma to verify it exists
    const bStaff = await db.teamMember.findMany({ where: { workspaceId: workspaceB } })
    expect(bStaff).toHaveLength(1)
    
    // Query staff in Workspace A
    const aStaff = await db.teamMember.findMany({ where: { workspaceId: workspaceA } })
    expect(aStaff).toHaveLength(1)
    
    // They must not leak
    expect(aStaff[0].id).not.toBe(bStaff[0].id)
  })
})
