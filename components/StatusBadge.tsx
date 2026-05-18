import type { OrderStatus } from '@/lib/types'

const CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  en_cours: {
    label: 'En cours',
    className: 'bg-amber-100 text-amber-800 border border-amber-200',
  },
  pret: {
    label: 'Prêt',
    className: 'bg-green-100 text-green-800 border border-green-200',
  },
  recupere: {
    label: 'Récupéré',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
}

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = CONFIG[status]
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  )
}
