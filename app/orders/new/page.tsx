'use client'

import { useState } from 'react'
import {
  Phone,
  User,
  Shirt,
  Plus,
  X,
  CalendarDays,
  StickyNote,
  ArrowLeft,
  ArrowRight,
  LayoutDashboard,
  RotateCcw,
  CheckCircle,
} from 'lucide-react'

interface Confirmed {
  code: string
  orderId: string
}

export default function NewOrderPage() {
  const [phone, setPhone] = useState('')
  const [clientName, setClientName] = useState('')
  const [items, setItems] = useState<string[]>([''])
  const [note, setNote] = useState('')
  const [expectedDate, setExpectedDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null)

  const addItem = () => setItems([...items, ''])
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i))
  const updateItem = (i: number, val: string) => {
    const updated = [...items]
    updated[i] = val
    setItems(updated)
  }

  const resetForm = () => {
    setPhone('')
    setClientName('')
    setItems([''])
    setNote('')
    setExpectedDate('')
    setError('')
    setConfirmed(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!phone.trim()) {
      setError('Le numéro de téléphone est requis.')
      return
    }
    const validItems = items.map((i) => i.trim()).filter(Boolean)
    if (!validItems.length) {
      setError('Ajoutez au moins un article.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone.trim(),
          name: clientName.trim() || undefined,
          items: validItems,
          note: note.trim() || undefined,
          expected_date: expectedDate || undefined,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Erreur lors de la création.')
        return
      }

      setConfirmed({ code: data.code, orderId: data.order.id })
    } catch {
      setError('Erreur réseau. Vérifiez votre connexion.')
    } finally {
      setLoading(false)
    }
  }

  /* ── Écran de confirmation ── */
  if (confirmed) {
    return (
      <div className="max-w-sm mx-auto py-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-emerald-500 px-6 py-5 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle size={24} className="text-white" />
            </div>
            <h2 className="text-white font-bold text-lg">Commande enregistrée</h2>
          </div>
          <div className="p-6 text-center">
            <p className="text-slate-500 text-sm mb-3">Code à donner au client</p>
            <div className="bg-slate-900 rounded-xl py-6 mb-3">
              <span className="font-mono text-5xl font-black text-white tracking-[0.4em]">
                {confirmed.code}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-6">4 derniers chiffres du numéro de téléphone</p>
            <div className="flex flex-col gap-2">
              <a
                href={`/orders/${confirmed.orderId}`}
                className="flex items-center justify-center gap-2 bg-violet-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-violet-500 active:scale-95 transition"
              >
                <ArrowRight size={16} /> Voir la commande
              </a>
              <button
                onClick={resetForm}
                className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 font-semibold py-3 px-6 rounded-xl hover:bg-slate-50 active:scale-95 transition"
              >
                <RotateCcw size={14} /> Nouvelle commande
              </button>
              <a href="/" className="flex items-center justify-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 py-2">
                <LayoutDashboard size={13} /> Tableau de bord
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── Formulaire ── */
  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <a href="/" className="text-slate-400 hover:text-slate-600 transition">
          <ArrowLeft size={18} />
        </a>
        <h1 className="text-lg font-bold text-slate-800">Nouvelle commande</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Client */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
            <User size={14} className="text-slate-400" />
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</h2>
          </div>
          <div className="p-4 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Téléphone <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+33 6 xx xx xx xx"
                  className="w-full pl-9 pr-3 py-3 border border-slate-200 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-violet-400"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom (optionnel)</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Nom du client"
                  className="w-full pl-9 pr-3 py-3 border border-slate-200 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Articles */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
            <Shirt size={14} className="text-slate-400" />
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Articles <span className="text-red-400">*</span>
            </h2>
          </div>
          <div className="p-4 flex flex-col gap-2">
            {items.map((item, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-xs text-slate-400 w-5 text-right shrink-0">{i + 1}.</span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateItem(i, e.target.value)}
                  placeholder="ex: veste, pantalon, robe…"
                  className="flex-1 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-1.5 text-violet-600 text-sm font-medium hover:text-violet-800 mt-1 ml-7"
            >
              <Plus size={14} /> Ajouter un article
            </button>
          </div>
        </section>

        {/* Détails */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
            <CalendarDays size={14} className="text-slate-400" />
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Détails</h2>
          </div>
          <div className="p-4 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Date prévue</label>
              <input
                type="date"
                value={expectedDate}
                onChange={(e) => setExpectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
                <StickyNote size={13} className="text-slate-400" /> Note interne
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Instructions spéciales, taches, retouches…"
                rows={3}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
              />
            </div>
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-violet-600 text-white font-bold py-3.5 rounded-xl text-sm hover:bg-violet-500 active:scale-[0.98] transition disabled:opacity-60 shadow-sm"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Plus size={16} />
          )}
          {loading ? 'Création…' : 'Créer la commande'}
        </button>
      </form>
    </div>
  )
}
