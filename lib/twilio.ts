import twilio from 'twilio'

/**
 * Envoie un SMS via Twilio.
 * Si les variables d'env ne sont pas configurées, log un warning et skip.
 */
export async function sendSMS(to: string, body: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const fromNumber = process.env.TWILIO_PHONE_NUMBER

  if (!accountSid || !authToken || !fromNumber) {
    console.warn('[Twilio] Variables manquantes – SMS ignoré pour:', to)
    return
  }

  const client = twilio(accountSid, authToken)
  await client.messages.create({ body, from: fromNumber, to })
}

/** SMS envoyé à la création de la commande */
export function smsCreation(
  phone: string,
  items: string[],
  orderId: string,
  expectedDate?: string | null
): string {
  const code = phone.replace(/\D/g, '').slice(-4)
  const dateStr = expectedDate
    ? ` Prêt le ${new Date(expectedDate).toLocaleDateString('fr-FR')}.`
    : ''
  const appUrl = process.env.APP_URL
  const trackLink = appUrl ? ` Suivi : ${appUrl}/track/${orderId}` : ''
  return `Pressing: Commande enregistrée (code ${code}). ${items.join(', ')}.${dateStr}${trackLink} Merci !`
}

/** SMS envoyé quand la commande passe à "prêt" (auto ou manuel) */
export function smsPret(phone: string, orderId: string): string {
  const code = phone.replace(/\D/g, '').slice(-4)
  const appUrl = process.env.APP_URL
  const trackLink = appUrl ? ` Suivi : ${appUrl}/track/${orderId}` : ''
  return `Pressing: Votre commande (code ${code}) est prête !${trackLink} À bientôt !`
}
