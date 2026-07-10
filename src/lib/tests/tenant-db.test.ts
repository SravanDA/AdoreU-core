import { expect, test, describe, vi, beforeEach } from 'vitest'
import { getTenantDb } from '@/lib/tenant-db'
import { db } from '@/lib/db'

// Mock the underlying db so we can inspect what it receives
vi.mock('@/lib/db', () => ({
  db: {
    $extends: vi.fn((extension) => {
      // Create a dummy client that mimics Prisma's proxy
      return {
        customer: {
          findMany: async (args: any) => {
            return extension.query.$allModels.$allOperations({
              model: 'Customer',
              operation: 'findMany',
              args: args || {},
              query: async (modifiedArgs: any) => modifiedArgs
            })
          },
          create: async (args: any) => {
            return extension.query.$allModels.$allOperations({
              model: 'Customer',
              operation: 'create',
              args: args || {},
              query: async (modifiedArgs: any) => modifiedArgs
            })
          }
        },
        user: {
          findMany: async (args: any) => {
            return extension.query.$allModels.$allOperations({
              model: 'User',
              operation: 'findMany',
              args: args || {},
              query: async (modifiedArgs: any) => modifiedArgs
            })
          }
        }
      }
    })
  }
}))

describe('tenant-db', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('throws if workspaceId is not provided', () => {
    expect(() => getTenantDb('')).toThrow('Workspace ID is required')
  })

  test('injects workspaceId into where clause for tenant models', async () => {
    const tenantDb = getTenantDb('ws-123') as any
    const queryArgs = await tenantDb.customer.findMany({
      where: { status: 'active' }
    })

    expect(queryArgs.where).toEqual({
      status: 'active',
      workspaceId: 'ws-123'
    })
  })

  test('does not inject workspaceId into global models like User', async () => {
    const tenantDb = getTenantDb('ws-123') as any
    const queryArgs = await tenantDb.user.findMany({
      where: { status: 'active' }
    })

    expect(queryArgs.where).toEqual({
      status: 'active'
    })
  })

  test('injects workspaceId into create data', async () => {
    const tenantDb = getTenantDb('ws-123') as any
    const queryArgs = await tenantDb.customer.create({
      data: { fullName: 'John Doe' }
    })

    expect(queryArgs.data).toEqual({
      fullName: 'John Doe',
      workspaceId: 'ws-123'
    })
  })
})
