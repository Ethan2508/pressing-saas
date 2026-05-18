'use client'

import { useState, useEffect } from 'react'
import type { Order, OrderStatus } from '@/lib/types'
import StatusBadge from '@/components/StatusBadge'

const STATUS_TRANSITIONS: Partial<
  Record<OrderStatus, { to: OrderStatus; label: string; className: string }>
> = {
  en_cours: {
    to: 'pret',
    label: '✓ Marquer comme prête',
    className: 'bg-green-600 hover:bg-green-700 text-white',
  },
  pret: {
    to: 'recupere',
    label: '✓ Marquer comme récupérée',
    className: 'bg-slate-600 hover:bg-slate-700 text-white',
  },
}

function dt(str: string | null) {
  if (!str) return '—'
  return new Date(str).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function d(str: string | null) {
  if (!str) return '—'
  return new Date(str).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/orders/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.order) setOrder(data.order)
        else setError(data.error ?? 'Commande introuvable')
      })
      .catch(() => setError('Erreur réseau'))
      .finally(() => setLoading(false))
  }, [params.id])

  const handleStatusChange = async (newStatus: OrderStatus) => {
    setUpdating(true)
    setError('')
    try {
      const res = await fetch(`/api/orders/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (res.ok) setOrder(data.order)
      else setError(data.error ?? 'Erreur de mise à jour')
    } catch {
      setError('Erreur réseau')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return <div className="text-center py-16 text-slate-400 text-sm">Chargement…</div>
  }
  if (!order) {
    return (
      <div className="text-center py-16 text-slate-400">
        <div className="text-4xl mb-3">🔍</div>
        <div className="text-sm">{error || 'Commande introuvable'}</div>
        <a href="/" className="text-indigo-500 hover:text-indigo-700 text-sm mt-4 block">
          ← Retour au tableau de bord
        </a>
      </div>
    )
  }

  const phone = order.clients?.phone ?? ''
  const code = phone.replace(/\D/g, '').slice(-4)
  const transition = STATUS_TRANSITIONS[order.status]

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <a href="/" className="text-indigo-500 hover:text-indigo-700 text-sm font-medium">
          ← Retour
        </a>
        <h1 className="text-lg font-bold text-slate-800">Commande #{code}</h1>
      </div>

      {/* Client + statut */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4 flex items-start justify-between">
        <div>
          <div className="text-4xl font-black text-indigo-700 tracking-[0.2em]">{code}</div>
          {order.clients?.name && (
            <div className="text-slate-700 font-medium mt-1">{order.clients.name}</div>
          )}
          <div className="text-sm text-slate-400 mt-0.5">{phone}</div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Articles */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Articles ({order.items.length})
        </h2>
        <ul className="space-y-2">
          {order.items.map((item, i) => (
            <li key={i} className="flex items-center gap-2 text-slate-700">
              <span className="text-slate-400 text-xs w-5 text-right">{i + 1}.</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Note interne */}
      {order.note && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <h2 className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
            Note interne
          </h2>
          <p className="text-slate-700 text-sm">{order.note}</p>
        </div>
      )}

      {/* Dates */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Dates
        </h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Créée le</dt>
            <dd className="text-slate-700">{dt(order.created_at)}</dd>
          </div>
          {order.expected_date && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Date prévue</dt>
              <dd className="text-slate-700 font-semibold">{d(order.expected_date)}</dd>
            </div>
          )}
          {order.ready_at && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Prête le</dt>
              <dd className="text-green-700">{dt(order.ready_at)}</dd>
            </div>
          )}
          {order.picked_up_at && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Récupérée le</dt>
              <dd className="text-slate-700">{dt(order.picked_up_at)}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* Action de statut */}
      {transition && (
        <button
          onClick={() => handleStatusChange(transition.to)}
          disabled={updating}
          className={`w-full py-4 rounded-xl text-base font-bold transition active:scale-[0.98] disabled:opacity-60 ${transition.className}`}
        >
          {updating ? 'Mise à jour…' : transition.label}
        </button>
      )}

      {order.status === 'recupere' && (
        <div className="text-center text-slate-400 text-sm py-4">Commande clôturée ✓</div>
      )}
    </div>
  )
}
