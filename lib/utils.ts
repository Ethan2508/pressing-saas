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
