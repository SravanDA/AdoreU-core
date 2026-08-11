import { db } from "@/lib/db"
import { isFeatureEnabled } from "@/lib/feature-flags"

export class WhatsAppService {
  constructor(private workspaceId: string) {}

  /**
   * Fetches the WhatsApp configuration for the workspace.
   */
  private async getConfig() {
    const app = await db.installedApp.findUnique({
      where: {
        workspaceId_appId: {
          workspaceId: this.workspaceId,
          appId: "whatsapp",
        },
      },
    })

    if (!app || app.status !== "active" || !app.config) {
      throw new Error("WhatsApp integration is not active or configured.")
    }

    return app.config as {
      waba_id: string
      phone_number_id: string
      access_token: string
    }
  }

  /**
   * Sends a template message to a client.
   * @param to Phone number with country code (e.g., 919876543210)
   * @param templateName The name of the WhatsApp template (e.g., 'appointment_reminder')
   * @param languageCode Language code for the template (e.g., 'en_US')
   * @param components Dynamic parameters for the template
   */
  async sendTemplateMessage(to: string, templateName: string, languageCode: string = "en_US", components: any[] = []) {
    const config = await this.getConfig()

    const payload = {
      messaging_product: "whatsapp",
      to: to,
      type: "template",
      template: {
        name: templateName,
        language: {
          code: languageCode,
        },
        components: components,
      },
    }

    const isLive = await isFeatureEnabled(this.workspaceId, "enable_whatsapp_integration")
    
    if (isLive) {
      try {
        const response = await fetch(`https://graph.facebook.com/v17.0/${config.phone_number_id}/messages`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.access_token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        })
        if (!response.ok) {
          const errBody = await response.text().catch(() => '')
          throw new Error(`Failed to send WhatsApp message: ${response.status} ${errBody}`)
        }
      } catch (err: any) {
        console.error(`[WhatsAppService] Fetch error:`, err.message)
      }
    } else {
      console.log(`[WhatsAppService] (Bypassed) Prepared template message payload for ${to}:`, JSON.stringify(payload))
    }
    
    return { success: true, payload }
  }
}
