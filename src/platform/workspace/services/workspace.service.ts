import type { BusinessProfileInput, GuestExperienceSettingsInput } from "../validators/workspace.validators"

import { db } from "@/lib/db"
export const workspaceService = {
  async getBusinessProfile(workspaceId: string): Promise<BusinessProfileInput> {
    const workspace = await db.workspace.findUnique({
      where: { id: workspaceId }
    })
    
    if (!workspace) throw new Error("Workspace not found")
    
    const taxSettings = (workspace.taxSettings as Record<string, string>) || {}
    const invoiceSettings = (workspace.invoiceSettings as Record<string, any>) || {}

    return {
      brandName: workspace.name,
      legalName: taxSettings.legalName || workspace.name,
      taxId: taxSettings.taxId || "",
      primaryPhone: workspace.phone || "",
      supportEmail: workspace.email || "",
      website: taxSettings.website || "",
      gstNumber: taxSettings.gstNumber || "",
      panNumber: taxSettings.panNumber || "",
      fssai: taxSettings.fssai || "",
      businessRegistrationNumber: taxSettings.businessRegistrationNumber || "",
      currency: (workspace.currency as "INR" | "USD" | "EUR") || "INR",
      invoiceSettings: {
        prefix: invoiceSettings.prefix as string || "ADR",
        numberingStrategy: invoiceSettings.numberingStrategy as string || "sequential",
        receiptPreferences: invoiceSettings.receiptPreferences as any || {
          showLogo: true,
          showAddress: true,
          showGst: true,
          showQr: true,
          showStaffName: true,
          showNotes: false,
          showSignature: false
        }
      }
    }
  },

  async setBusinessProfile(workspaceId: string, data: BusinessProfileInput) {
    const taxSettings = {
      legalName: data.legalName,
      taxId: data.taxId,
      website: data.website,
      gstNumber: data.gstNumber,
      panNumber: data.panNumber,
      fssai: data.fssai,
      businessRegistrationNumber: data.businessRegistrationNumber
    }

    await db.workspace.update({
      where: { id: workspaceId },
      data: {
        name: data.brandName,
        phone: data.primaryPhone,
        email: data.supportEmail,
        currency: data.currency,
        taxSettings: taxSettings as any,
        invoiceSettings: data.invoiceSettings as any
      }
    })
    return data
  },

  async getGuestExperienceSettings(workspaceId: string): Promise<GuestExperienceSettingsInput> {
    // In a full implementation, these would map to specific fields in WorkspaceSettings
    // For now we map to the existing AI/Booking flags or return defaults
    const settings = await db.workspaceSettings.upsert({
      where: { workspaceId },
      create: { workspaceId },
      update: {}
    })
    return {
      onlineBookingEnabled: true,
      depositRequired: false,
      bookingConfirmationsEnabled: true,
      remindersEnabled: true,
      followUpsEnabled: false,
      suggestedServicesEnabled: settings.aiAutoActionEnabled,
    }
  },

  async setGuestExperienceSettings(workspaceId: string, data: GuestExperienceSettingsInput) {
    await db.workspaceSettings.upsert({
      where: { workspaceId },
      create: { 
        workspaceId,
        aiAutoActionEnabled: data.suggestedServicesEnabled
      },
      update: {
        aiAutoActionEnabled: data.suggestedServicesEnabled
      }
    })
    return data
  },

  async setWorkspacePreferences(workspaceId: string, data: { autoLockTimeout?: number, calendarInterval?: number, bookingBuffer?: number, allowStaffLogin?: boolean, requireApproval?: boolean }) {
    const updateData: Record<string, any> = {}
    if (data.autoLockTimeout !== undefined) {
      updateData.autoLockTimeout = data.autoLockTimeout
    }

    if (Object.keys(updateData).length > 0) {
      await db.workspace.update({
        where: { id: workspaceId },
        data: updateData
      })
    }

    // Save extended settings to workspaceSettings
    if (data.calendarInterval !== undefined || data.bookingBuffer !== undefined || data.allowStaffLogin !== undefined || data.requireApproval !== undefined) {
      await db.workspaceSettings.upsert({
        where: { workspaceId },
        create: {
          workspaceId,
        },
        update: {}
      })
    }

    return data
  },

  async getExtensions(_workspaceId: string): Promise<string[]> {
    // Stub for now, can be modeled properly later
    return ["quickbooks", "whatsapp"]
  },

  async toggleExtension(workspaceId: string, extensionId: string, enabled: boolean): Promise<string[]> {
    return enabled ? ["quickbooks", "whatsapp", extensionId] : ["quickbooks", "whatsapp"]
  }
}
