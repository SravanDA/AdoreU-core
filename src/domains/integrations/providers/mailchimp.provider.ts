import { db } from "@/lib/db"

export class MailchimpService {
  constructor(private workspaceId: string) {}

  /**
   * Fetches the Mailchimp configuration for the workspace.
   */
  private async getConfig() {
    const app = await db.installedApp.findUnique({
      where: {
        workspaceId_appId: {
          workspaceId: this.workspaceId,
          appId: "mailchimp",
        },
      },
    })

    if (!app || app.status !== "active" || !app.config) {
      throw new Error("Mailchimp integration is not active or configured.")
    }

    return app.config as {
      api_key: string
      server_prefix: string
      audience_id: string
    }
  }

  /**
   * Adds or updates a subscriber in the configured audience.
   * @param email Customer's email address
   * @param firstName Customer's first name
   * @param lastName Customer's last name
   * @param tags Array of tags (e.g., 'VIP', 'Haircut')
   */
  async syncSubscriber(email: string, firstName: string, lastName: string, tags: string[] = []) {
    const config = await this.getConfig()

    const payload = {
      email_address: email,
      status_if_new: "subscribed",
      merge_fields: {
        FNAME: firstName,
        LNAME: lastName
      },
      tags: tags
    }

    // TODO: Plug in the actual HTTP request to Mailchimp API here.
    // (Mailchimp requires hashing the email with MD5 for the PUT URL)
    // Example:
    // const md5Email = md5(email.toLowerCase())
    // const response = await fetch(`https://${config.server_prefix}.api.mailchimp.com/3.0/lists/${config.audience_id}/members/${md5Email}`, {
    //   method: 'PUT',
    //   headers: {
    //     'Authorization': `Bearer ${config.api_key}`,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify(payload)
    // })
    // if (!response.ok) throw new Error("Failed to sync subscriber to Mailchimp")

    console.log(`[MailchimpService] Prepared subscriber sync payload for ${email}:`, JSON.stringify(payload))
    return { success: true, payload }
  }
}
