'use client'

import { useState, useEffect, useRef } from 'react'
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
  ChevronDown,
} from 'lucide-react'
import { ARTICLES } from '@/lib/articles'
import { addWorkingDays, toDateInput, displayName } from '@/lib/utils'

interface ArticleItem {
  name: string
  qty: number
}

interface ClientSuggestion {
  id: string
  phone: string
  first_name: string | null
  last_name: string | null
  name: string | null
}

interface Confirmed {
  code: string
  orderId: string
}

function defaultDate() {
  return toDateInput(addWorkingDays(new Date(), 3))
}

export default function NewOrderPage() {
  const [phone, setPhone] = useState('')
  const [clientName, setClientName] = useState('')
  const [suggestions, setSuggestions] = useState<ClientSuggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const phoneRef = useRef<HTMLDivElement>(null)

  const [items, setItems] = useState<ArticleItem[]>([{ name: '', qty: 1 }])
  const [note, setNote] = useState('')
  const [expectedDate, setExpectedDate] = useState(defaultDate)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null)

  // Autocomplete téléphone
  useEffect(() => {
    if (phone.replace(/\D/g, '').length < 3) {
      setSuggestions([])
      return
    }
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/clients?phone=${encodeURIComponent(phone)}`)
      const data = await res.json()
      setSuggestions(data.clients ?? [])
      setShowSuggestions(true)
    }, 300)
    return () => clearTimeout(timer)
  }, [phone])

  // Fermer la dropdown si clic extérieur
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (phoneRef.current && !phoneRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selectSuggestion = (c: ClientSuggestion) => {
    setPhone(c.phone)
    setClientName(displayName(c))
    setShowSuggestions(false)
    setSuggestions([])
  }

  const addItem = () => setItems([...items, { name: '', qty: 1 }])
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i))
  const updateItem = (i: number, field: keyof ArticleItem, val: string | number) => {
    const updated = [...items]
    updated[i] = { ...updated[i], [field]: val }
    setItems(updated)
  }

  const resetForm = () => {
    setPhone('')
    setClientName('')
    setItems([{ name: '', qty: 1 }])
    setNote('')
    setExpectedDate(defaultDate())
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
    const validItems = items
      .filter((i) => i.name.trim())
      .map((i) => (i.qty > 1 ? `${i.name} x${i.qty}` : i.name))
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
            {/* Téléphone + autocomplete */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Téléphone <span className="text-red-400">*</span>
              </label>
              <div className="relative" ref={phoneRef}>
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  placeholder="+33 6 xx xx xx xx"
                  className="w-full pl-9 pr-3 py-3 border border-slate-200 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-violet-400"
                  required
                />
                {/* Dropdown suggestions */}
                {showSuggestions && suggestions.length > 0 && (
                  <ul className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                    {suggestions.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => selectSuggestion(c)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-violet-50 transition"
                        >
                          <User size={13} className="text-slate-400 shrink-0" />
                          <span className="text-sm font-medium text-slate-700">{c.phone}</span>
                          {(c.first_name || c.last_name || c.name) && (
                            <span className="text-xs text-slate-400 ml-auto">
                              {displayName(c)}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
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
                {/* Dropdown article */}
                <div className="relative flex-1">
                  <select
                    value={item.name}
                    onChange={(e) => updateItem(i, 'name', e.target.value)}
                    className="w-full appearance-none border border-slate-200 rounded-lg pl-3 pr-8 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 text-slate-700"
                  >
                    <option value="">— Choisir un article —</option>
                    {ARTICLES.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                {/* Quantité */}
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={item.qty}
                  onChange={(e) => updateItem(i, 'qty', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 border border-slate-200 rounded-lg px-2 py-2.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition shrink-0"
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
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Date prévue
                <span className="ml-2 text-xs text-slate-400 font-normal">(j+3 jours ouvrés par défaut)</span>
              </label>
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
