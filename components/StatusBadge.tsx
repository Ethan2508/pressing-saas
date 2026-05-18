import type { OrderStatus } from '@/lib/types'

const CONFIG: Record<OrderStatus, { label: string; dot: string; text: string; bg: string }> = {
  en_cours: {
    label: 'En cours',
    dot: 'bg-amber-400',
    text: 'text-amber-700',
    bg: 'bg-amber-50 border border-amber-200',
  },
  pret: {
    label: 'Prête',
    dot: 'bg-emerald-400',
    text: 'text-emerald-700',
    bg: 'bg-emerald-50 border border-emerald-200',
  },
  recupere: {
    label: 'Récupérée',
    dot: 'bg-slate-300',
    text: 'text-slate-500',
    bg: 'bg-slate-50 border border-slate-200',
  },
}

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, dot, text, bg } = CONFIG[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${bg} ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}
