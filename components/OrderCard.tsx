'use client'

import { useState } from 'react'
import type { Order, OrderStatus } from '@/lib/types'
import StatusBadge from './StatusBadge'

const NEXT_STATUS: Partial<
  Record<OrderStatus, { status: OrderStatus; label: string; className: string }>
> = {
  en_cours: {
    status: 'pret',
    label: '✓ Prêt',
    className: 'bg-green-600 hover:bg-green-700 text-white',
  },
  pret: {
    status: 'recupere',
    label: '✓ Récupéré',
    className: 'bg-slate-600 hover:bg-slate-700 text-white',
  },
}

function fmt(str: string | null) {
  if (!str) return null
  return new Date(str).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

interface Props {
  order: Order
  onStatusChange?: (id: string, newStatus: OrderStatus) => void
}

export default function OrderCard({ order, onStatusChange }: Props) {
  const [loading, setLoading] = useState(false)

  const phone = order.clients?.phone ?? ''
  const code = phone.replace(/\D/g, '').slice(-4)
  const next = NEXT_STATUS[order.status]

  const handleStatusChange = async () => {
    if (!next) return
    setLoading(true)
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next.status }),
      })
      if (res.ok) {
        onStatusChange?.(order.id, next.status)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col gap-3">
      {/* En-tête : code + statut */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-indigo-700 tracking-[0.15em]">{code}</span>
            {order.clients?.name && (
              <span className="text-slate-600 text-sm">{order.clients.name}</span>
            )}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">{phone}</div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Articles */}
      <div>
        <div className="text-xs text-slate-500 font-medium mb-1.5">
          {order.items.length} article{order.items.length > 1 ? 's' : ''}
        </div>
        <div className="flex flex-wrap gap-1">
          {order.items.map((item, i) => (
            <span
              key={i}
              className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-md"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Note */}
      {order.note && (
        <div className="text-xs text-slate-500 italic bg-slate-50 rounded-lg px-2.5 py-1.5">
          📝 {order.note}
        </div>
      )}

      {/* Dates + lien détail */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex gap-2 flex-wrap">
          <span>Créé {fmt(order.created_at)}</span>
          {order.expected_date && (
            <span className="text-indigo-500 font-medium">
              · Prévu {fmt(order.expected_date)}
            </span>
          )}
        </div>
        <a
          href={`/orders/${order.id}`}
          className="text-indigo-500 hover:text-indigo-700 font-semibold ml-2 shrink-0"
        >
          Détail →
        </a>
      </div>

      {/* Action rapide */}
      {next && (
        <button
          onClick={handleStatusChange}
          disabled={loading}
          className={`w-full py-2.5 rounded-lg text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60 ${next.className}`}
        >
          {loading ? 'Mise à jour…' : next.label}
        </button>
      )}
    </div>
  )
}
