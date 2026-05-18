/** Liste des articles pressing proposés dans le formulaire */
export const ARTICLES = [
  'Pantalon',
  'Costume',
  'Tailleur',
  'Veste',
  'Jupe',
  'Manteau',
  'Imperméable',
  'Robe',
  'Pull',
  'Corsage',
  'Cravate',
  'Foulard',
  'Blouson',
  'Couvert',
  'Duvet',
  'Chemise',
  'Chemisier',
] as const

export type ArticleName = (typeof ARTICLES)[number]
