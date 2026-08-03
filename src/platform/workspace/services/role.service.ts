import { db } from "@/lib/db";
import { ExperienceTemplate } from "@prisma/client";

export interface CreateRoleInput {
  name: string;
  displayName: string;
  experienceTemplate: ExperienceTemplate;
  capabilities: string[];
  hierarchyLevel?: number;
}


export interface UpdateRoleInput {
  displayName?: string;
  experienceTemplate?: ExperienceTemplate;
  capabilities?: string[];
}

export class RoleService {
  static async getRoles(workspaceId: string) {
    return db.role.findMany({
      where: { workspaceId },
      include: {
        capabilities: true,
        _count: {
          select: { memberships: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  static async getCapabilities() {
    const caps = await db.capability.findMany({
      orderBy: [
        { domain: 'asc' },
        { sortOrder: 'asc' }
      ]
    });
    
    // Group by domain
    const grouped = caps.reduce((acc, cap) => {
      if (!acc[cap.domain]) acc[cap.domain] = [];
      acc[cap.domain].push(cap);
      return acc;
    }, {} as Record<string, typeof caps>);
    
    return { list: caps, grouped };
  }

  static async createRole(workspaceId: string, input: CreateRoleInput, creatorUserId: string) {
    const creatorMembership = await db.userWorkspaceMembership.findFirst({
      where: { userId: creatorUserId, workspaceId, status: "active" },
      include: { role: { include: { capabilities: true } } }
    });

    if (!creatorMembership?.isPrimaryOwner && creatorMembership?.role?.name !== "owner") {
      const creatorCaps = new Set(creatorMembership?.role.capabilities.map(c => c.capabilityCode) || []);
      const forbidden = input.capabilities?.filter(c => !creatorCaps.has(c)) || [];
      if (forbidden.length > 0) {
        throw new Error(`Cannot grant capabilities you don't have: ${forbidden.join(", ")}`);
      }
      if ((input.hierarchyLevel || 0) >= (creatorMembership?.role.hierarchyLevel || 0)) {
        throw new Error("Cannot create a role at or above your own level");
      }
    }

    return db.$transaction(async (tx) => {
      const role = await tx.role.create({
        data: {
          workspaceId,
          name: input.name,
          displayName: input.displayName,
          experienceTemplate: input.experienceTemplate,
          hierarchyLevel: input.hierarchyLevel || 0,
          createdByUserId: creatorUserId,
          isSystem: false,
        }
      });

      if (input.capabilities && input.capabilities.length > 0) {
        await tx.roleCapability.createMany({
          data: input.capabilities.map(cap => ({
            roleId: role.id,
            capabilityCode: cap
          }))
        });
      }

      return role;
    });
  }

  static async updateRole(workspaceId: string, roleId: string, input: UpdateRoleInput) {
    return db.$transaction(async (tx) => {
      const existing = await tx.role.findFirst({
        where: { id: roleId, workspaceId }
      });

      if (!existing) throw new Error("Role not found");
      if (existing.isSystem) throw new Error("Cannot edit system roles");

      const role = await tx.role.update({
        where: { id: roleId },
        data: {
          displayName: input.displayName,
          experienceTemplate: input.experienceTemplate,
        }
      });

      if (input.capabilities) {
        await tx.roleCapability.deleteMany({
          where: { roleId }
        });

        if (input.capabilities.length > 0) {
          await tx.roleCapability.createMany({
            data: input.capabilities.map(cap => ({
              roleId,
              capabilityCode: cap
            }))
          });
        }
      }

      return role;
    });
  }

  static async deleteRole(workspaceId: string, roleId: string) {
    const existing = await db.role.findFirst({
      where: { id: roleId, workspaceId }
    });

    if (!existing) throw new Error("Role not found");
    if (existing.isSystem) throw new Error("Cannot delete system roles");

    return db.role.delete({
      where: { id: roleId }
    });
  }

  static async duplicateRole(workspaceId: string, sourceRoleId: string, newName: string, creatorUserId: string) {
    const source = await db.role.findFirst({
      where: { id: sourceRoleId, workspaceId },
      include: { capabilities: true }
    });
    if (!source) throw new Error("Source role not found");
    
    return this.createRole(workspaceId, {
      name: newName.toLowerCase().replace(/\s+/g, "_"),
      displayName: newName,
      experienceTemplate: source.experienceTemplate,
      hierarchyLevel: source.hierarchyLevel,
      capabilities: source.capabilities.map(c => c.capabilityCode)
    }, creatorUserId);
  }
}
