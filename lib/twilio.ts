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
  expectedDate?: string | null
): string {
  const code = phone.replace(/\D/g, '').slice(-4)
  const dateStr = expectedDate
    ? ` Prêt le ${new Date(expectedDate).toLocaleDateString('fr-FR')}.`
    : ''
  return `Pressing: Commande enregistrée (code ${code}). Articles: ${items.join(', ')}.${dateStr} Merci !`
}

/** SMS envoyé quand la commande passe à "prêt" */
export function smsPret(phone: string): string {
  const code = phone.replace(/\D/g, '').slice(-4)
  return `Pressing: Votre commande (code ${code}) est prête ! Venez la récupérer. À bientôt !`
}
