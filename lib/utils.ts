/**
 * Ajoute `days` jours ouvrés (lun–ven) à partir de `date`.
 * Retourne la nouvelle date (sans muter l'originale).
 */
export function addWorkingDays(date: Date, days: number): Date {
  const d = new Date(date)
  let added = 0
  while (added < days) {
    d.setDate(d.getDate() + 1)
    const dow = d.getDay() // 0 = dim, 6 = sam
    if (dow !== 0 && dow !== 6) added++
  }
  return d
}

/** Formatte une Date en 'YYYY-MM-DD' pour les inputs type="date" */
export function toDateInput(d: Date): string {
  return d.toISOString().split('T')[0]
}

/**
 * Formate un numéro de téléphone pour l'affichage.
 * - Français 10 chiffres (0XXXXXXXXX) → "0X XX XX XX XX"
 * - International (+CCXXXXXXXXX)       → "+CC XX XX XX XX …"
 * - Autre                              → groupes de 2 chiffres
 */
export function formatPhone(raw: string): string {
  if (!raw) return raw
  const cleaned = raw.replace(/[\s.\-()]/g, '') // garde + et chiffres

  if (cleaned.startsWith('+')) {
    const digits = cleaned.slice(1)
    if (digits.length < 3) return cleaned
    const cc = digits.slice(0, 2)  // code pays (2 chiffres, ex: 33, 41, 32, 44)
    const rest = digits.slice(2)
    const groups = rest.match(/.{1,2}/g) ?? []
    return '+' + cc + ' ' + groups.join(' ')
  }

  const digits = cleaned.replace(/\D/g, '')
  if (!digits) return raw

  // Numéro français 10 chiffres
  if (digits.startsWith('0') && digits.length === 10) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`
  }

  // Générique : groupes de 2
  const groups = digits.match(/.{1,2}/g) ?? []
  return groups.join(' ')
}

/**
 * Prénom : première lettre en majuscule par mot/segment (gère les prénoms composés).
 * "jean-marie" → "Jean-Marie", "anne sophie" → "Anne Sophie"
 */
export function formatFirstName(raw: string): string {
  if (!raw) return raw
  return raw
    .trim()
    .toLowerCase()
    .split(' ')
    .map((part) =>
      part
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join('-')
    )
    .join(' ')
}

/**
 * Nom de famille : tout en MAJUSCULES.
 * "dupont" → "DUPONT", "de la croix" → "DE LA CROIX"
 */
export function formatLastName(raw: string): string {
  if (!raw) return raw
  return raw.trim().toUpperCase()
}

/** Nom d'affichage complet à partir d'un client */
export function displayName(client: {
  first_name?: string | null
  last_name?: string | null
  name?: string | null
}): string {
  const parts = [client.first_name, client.last_name].filter(Boolean)
  if (parts.length) return parts.join(' ')
  return client.name ?? ''
}
