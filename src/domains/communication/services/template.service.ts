export const templates = {
  guest_recovery_standard: "Hi {{name}}, we haven't seen you in a while! {{context}}",
  membership_renewal_warning: "Hi {{name}}, your membership is expiring on {{expiryDate}}. Let's get it renewed!",
  birthday_celebration: "Happy Birthday {{name}}! Treat yourself to a special service with us.",
  appointment_reminder: "Hi {{name}}, just a reminder for your appointment at {{time}}.",
  appointment_confirmation: "Hi {{name}}, your appointment is confirmed for {{time}}. We look forward to seeing you!",
  post_visit_thank_you: "Hi {{name}}, thank you for your visit today! We hope to see you again soon.",
  review_request: "Hi {{name}}, we'd love to hear about your recent visit. Please leave us a review!",
}

export const templateService = {
  async resolveTemplate(templateName: string, variables: Record<string, string>): Promise<{ body: string }> {
    const templateString = templates[templateName as keyof typeof templates] || "Hello {{name}}!"
    let body = templateString
    for (const [key, value] of Object.entries(variables)) {
      body = body.replace(new RegExp(`{{${key}}}`, 'g'), value)
    }
    return { body }
  }
}
