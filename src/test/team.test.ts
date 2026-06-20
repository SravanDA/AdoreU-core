import { describe, it, expect, vi, beforeEach } from "vitest"
import { teamService } from "@/domains/team/services/team.service"
import { teamRepository } from "@/domains/team/repositories/team.repository"
import { eventBus, EventTypes } from "@/lib/events"

// Mock the repository and event bus
vi.mock("@/domains/team/repositories/team.repository", () => ({
  teamRepository: {
    create: vi.fn(),
    list: vi.fn(),
    findById: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
  }
}))

vi.mock("@/lib/events", () => ({
  eventBus: {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  },
  EventTypes: {
    TEAM_MEMBER_CREATED: "TEAM_MEMBER_CREATED",
    TEAM_MEMBER_UPDATED: "TEAM_MEMBER_UPDATED",
    TEAM_MEMBER_STATUS_CHANGED: "TEAM_MEMBER_STATUS_CHANGED",
  }
}))

describe("Team Service", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("should list members", async () => {
    const mockMembers = [{ id: "1", fullName: "Nisha" }]
    vi.mocked(teamRepository.list).mockResolvedValue(mockMembers as any)

    const result = await teamService.listMembers("ws-1")
    expect(teamRepository.list).toHaveBeenCalledWith("ws-1", {})
    expect(result).toEqual(mockMembers)
  })

  it("should create a member and emit an event", async () => {
    const input = { fullName: "Nisha", role: "owner" as const }
    const mockCreated = { id: "user-1", ...input }
    
    vi.mocked(teamRepository.create).mockResolvedValue(mockCreated as any)

    const result = await teamService.createMember("ws-1", input, "admin")
    
    expect(teamRepository.create).toHaveBeenCalledWith("ws-1", input)
    expect(eventBus.emit).toHaveBeenCalledWith("TEAM_MEMBER_CREATED", expect.objectContaining({
      workspaceId: "ws-1",
      entityId: "user-1",
      performedBy: "admin"
    }))
    expect(result).toEqual(mockCreated)
  })

  it("should update a member and emit status changed event if status is updated", async () => {
    const input = { status: "on_leave" as const }
    const mockUpdated = { id: "user-1", status: "on_leave" }
    
    vi.mocked(teamRepository.update).mockResolvedValue(mockUpdated as any)

    const result = await teamService.updateMember("ws-1", "user-1", input, "admin")
    
    expect(teamRepository.update).toHaveBeenCalledWith("ws-1", "user-1", input)
    expect(eventBus.emit).toHaveBeenCalledWith("TEAM_MEMBER_STATUS_CHANGED", expect.objectContaining({
      workspaceId: "ws-1",
      entityId: "user-1",
    }))
    expect(result).toEqual(mockUpdated)
  })
})
