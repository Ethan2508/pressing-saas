'use client'

import { useState } from 'react'
import { Phone, Calendar, StickyNote, Check, ChevronRight } from 'lucide-react'
import type { Order, OrderStatus } from '@/lib/types'
import StatusBadge from './StatusBadge'

const STATUS_CONFIG: Record<
  OrderStatus,
  { stripe: string; nextStatus?: OrderStatus; nextLabel?: string; nextClass?: string }
> = {
  en_cours: {
    stripe: 'bg-amber-400',
    nextStatus: 'pret',
    nextLabel: 'Marquer comme prête',
    nextClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
  },
  pret: {
    stripe: 'bg-emerald-400',
    nextStatus: 'recupere',
    nextLabel: 'Marquer comme récupérée',
    nextClass: 'bg-slate-700 hover:bg-slate-600 text-white',
  },
  recupere: {
    stripe: 'bg-slate-200',
  },
}

function fmtDate(str: string | null) {
  if (!str) return null
  return new Date(str).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

interface Props {
  order: Order
  onStatusChange?: (id: string, newStatus: OrderStatus) => void
}

export default function OrderCard({ order, onStatusChange }: Props) {
  const [loading, setLoading] = useState(false)

  const phone = order.clients?.phone ?? ''
  const code = phone.replace(/\D/g, '').slice(-4)
  const cfg = STATUS_CONFIG[order.status]
  const maxVisible = 3
  const visibleItems = order.items.slice(0, maxVisible)
  const extraCount = order.items.length - maxVisible

  const handleAction = async () => {
    if (!cfg.nextStatus) return
    setLoading(true)
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: cfg.nextStatus }),
      })
      if (res.ok) onStatusChange?.(order.id, cfg.nextStatus)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
      {/* Stripe + header */}
      <div className="flex">
        <div className={`w-1 shrink-0 ${cfg.stripe}`} />
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <span className="font-mono text-3xl font-black text-slate-800 tracking-widest leading-none">
                {code}
              </span>
              {order.clients?.name && (
                <p className="text-slate-500 text-sm mt-0.5 font-medium">{order.clients.name}</p>
              )}
              <div className="flex items-center gap-1 mt-0.5">
                <Phone size={10} className="text-slate-400" />
                <span className="text-slate-400 text-xs">{phone}</span>
              </div>
            </div>
            <StatusBadge status={order.status} />
          </div>

          {/* Items */}
          <div className="flex flex-wrap gap-1 mb-3">
            {visibleItems.map((item, i) => (
              <span key={i} className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-md font-medium">
                {item}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="bg-slate-100 text-slate-400 text-xs px-2 py-0.5 rounded-md">
                +{extraCount}
              </span>
            )}
          </div>

          {/* Meta */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-slate-400">
              {order.expected_date && (
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {fmtDate(order.expected_date)}
                </span>
              )}
              {order.note && (
                <span className="flex items-center gap-1">
                  <StickyNote size={11} />
                  <span className="max-w-[120px] truncate">{order.note}</span>
                </span>
              )}
            </div>
            <a
              href={`/orders/${order.id}`}
              className="flex items-center gap-0.5 text-xs text-slate-400 hover:text-violet-600 transition font-medium"
            >
              Détail <ChevronRight size={13} />
            </a>
          </div>
        </div>
      </div>

      {/* Action button */}
      {cfg.nextLabel && (
        <button
          onClick={handleAction}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition active:scale-[0.99] disabled:opacity-60 border-t border-slate-100 ${cfg.nextClass}`}
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Check size={14} />
          )}
          {loading ? 'Mise à jour…' : cfg.nextLabel}
        </button>
      )}
    </div>
  )
}
