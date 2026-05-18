'use client'

import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Phone,
  Calendar,
  Clock,
  CheckCircle2,
  Package,
  StickyNote,
  Check,
  User,
  MessageSquare,
} from 'lucide-react'
import type { Order, OrderStatus } from '@/lib/types'
import StatusBadge from '@/components/StatusBadge'

const STATUS_TRANSITIONS: Partial<
  Record<OrderStatus, { to: OrderStatus; label: string; className: string }>
> = {
  en_cours: {
    to: 'pret',
    label: 'Marquer comme prête',
    className: 'bg-emerald-600 hover:bg-emerald-500 text-white',
  },
  pret: {
    to: 'recupere',
    label: 'Marquer comme récupérée',
    className: 'bg-slate-700 hover:bg-slate-600 text-white',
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
  const [smsSending, setSmsSending] = useState(false)
  const [smsSuccess, setSmsSuccess] = useState(false)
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

  const handleSendSMS = async () => {
    setSmsSending(true)
    setError('')
    try {
      const res = await fetch(`/api/orders/${params.id}/sms`, { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setSmsSuccess(true)
        setOrder((prev) => prev ? { ...prev, sms_sent_manually: true } : prev)
        setTimeout(() => setSmsSuccess(false), 3000)
      } else {
        setError(data.error ?? "Erreur lors de l'envoi du SMS")
      }
    } catch {
      setError('Erreur réseau')
    } finally {
      setSmsSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <span className="w-5 h-5 border-2 border-slate-200 border-t-slate-400 rounded-full animate-spin mr-2" />
        <span className="text-sm">Chargement…</span>
      </div>
    )
  }
  if (!order) {
    return (
      <div className="text-center py-20 text-slate-400">
        <Package size={40} className="mx-auto mb-3 text-slate-300" />
        <p className="text-sm mb-4">{error || 'Commande introuvable'}</p>
        <a href="/" className="text-violet-500 hover:text-violet-700 text-sm font-medium">
          ← Tableau de bord
        </a>
      </div>
    )
  }

  const phone = order.clients?.phone ?? ''
  const code = phone.replace(/\D/g, '').slice(-4)
  const transition = STATUS_TRANSITIONS[order.status]

  const steps: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
    { key: 'en_cours', label: 'En cours', icon: <Clock size={14} /> },
    { key: 'pret', label: 'Prête', icon: <CheckCircle2 size={14} /> },
    { key: 'recupere', label: 'Récupérée', icon: <Check size={14} /> },
  ]
  const statusOrder = ['en_cours', 'pret', 'recupere']
  const currentIdx = statusOrder.indexOf(order.status)

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <a href="/" className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition">
          <ArrowLeft size={18} />
        </a>
        <h1 className="text-lg font-bold text-slate-800">Détail commande</h1>
      </div>

      {/* Hero : code + client */}
      <div className="bg-slate-900 rounded-xl p-5 mb-4 flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-xs mb-1 uppercase tracking-widest font-medium">Code client</p>
          <span className="font-mono text-5xl font-black text-white tracking-[0.3em]">{code}</span>
          {order.clients?.name && (
            <div className="flex items-center gap-1.5 mt-2">
              <User size={12} className="text-slate-400" />
              <span className="text-slate-300 text-sm">{order.clients.name}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 mt-1">
            <Phone size={12} className="text-slate-400" />
            <span className="text-slate-400 text-xs">{phone}</span>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Progress stepper */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between">
          {steps.map((step, i) => {
            const done = currentIdx >= i
            const active = currentIdx === i
            return (
              <div key={step.key} className="flex-1 flex items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                    active ? 'bg-violet-600 text-white shadow-sm' :
                    done ? 'bg-emerald-100 text-emerald-700' :
                    'bg-slate-100 text-slate-400'
                  }`}>
                    {step.icon}
                  </div>
                  <span className={`text-xs font-medium ${active ? 'text-violet-600' : done ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 mb-5 rounded ${currentIdx > i ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Articles */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
          <Package size={14} className="text-slate-400" />
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Articles · {order.items.length}
          </h2>
        </div>
        <ul className="divide-y divide-slate-100">
          {order.items.map((item, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700">
              <span className="text-slate-300 text-xs w-4 text-right shrink-0">{i + 1}.</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Note interne */}
      {order.note && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <StickyNote size={13} className="text-amber-500" />
            <h2 className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Note interne</h2>
          </div>
          <p className="text-slate-700 text-sm">{order.note}</p>
        </div>
      )}

      {/* Dates */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
          <Calendar size={14} className="text-slate-400" />
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Dates</h2>
        </div>
        <dl className="divide-y divide-slate-100 text-sm">
          <div className="flex justify-between px-4 py-2.5">
            <dt className="text-slate-500">Créée le</dt>
            <dd className="text-slate-700">{dt(order.created_at)}</dd>
          </div>
          {order.expected_date && (
            <div className="flex justify-between px-4 py-2.5">
              <dt className="text-slate-500">Date prévue</dt>
              <dd className="font-semibold text-slate-800">{d(order.expected_date)}</dd>
            </div>
          )}
          {order.ready_at && (
            <div className="flex justify-between px-4 py-2.5">
              <dt className="text-slate-500">Prête le</dt>
              <dd className="text-emerald-700 font-medium">{dt(order.ready_at)}</dd>
            </div>
          )}
          {order.picked_up_at && (
            <div className="flex justify-between px-4 py-2.5">
              <dt className="text-slate-500">Récupérée le</dt>
              <dd className="text-slate-700">{dt(order.picked_up_at)}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
          {error}
        </div>
      )}

      {/* Action de statut */}
      {transition && (
        <button
          onClick={() => handleStatusChange(transition.to)}
          disabled={updating}
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition active:scale-[0.98] disabled:opacity-60 shadow-sm ${transition.className}`}
        >
          {updating ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Check size={16} />
          )}
          {updating ? 'Mise à jour…' : transition.label}
        </button>
      )}

      {/* Bouton SMS manuel */}
      {order.status !== 'recupere' && (
        <button
          onClick={handleSendSMS}
          disabled={smsSending || order.sms_sent_manually}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition active:scale-[0.98] mt-2 border ${
            smsSuccess
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : order.sms_sent_manually
              ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {smsSending ? (
            <span className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
          ) : (
            <MessageSquare size={14} />
          )}
          {smsSuccess
            ? 'SMS envoyé !'
            : order.sms_sent_manually
            ? 'SMS déjà envoyé'
            : 'Envoyer SMS au client'}
        </button>
      )}

      {order.status === 'recupere' && (
        <div className="flex items-center justify-center gap-2 text-slate-400 text-sm py-4">
          <CheckCircle2 size={16} className="text-emerald-400" />
          Commande clôturée
        </div>
      )}
    </div>
  )
}
