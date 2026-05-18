'use client'

import { useState } from 'react'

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
      <div className="max-w-sm mx-auto text-center py-10">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-8 shadow-sm">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-bold text-slate-800 mb-1">Commande créée !</h2>
          <p className="text-slate-500 text-sm mb-4">Code à communiquer au client</p>
          <div className="bg-white rounded-xl border-2 border-indigo-300 py-5 mb-2">
            <span className="text-6xl font-black text-indigo-700 tracking-[0.3em]">
              {confirmed.code}
            </span>
          </div>
          <p className="text-xs text-slate-400 mb-7">4 derniers chiffres du numéro de téléphone</p>
          <div className="flex flex-col gap-2">
            <a
              href={`/orders/${confirmed.orderId}`}
              className="bg-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-indigo-700 active:scale-95 transition block"
            >
              Voir la commande
            </a>
            <button
              onClick={resetForm}
              className="bg-white border border-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-xl hover:bg-slate-50 active:scale-95 transition"
            >
              Nouvelle commande
            </button>
            <a href="/" className="text-sm text-slate-400 hover:text-slate-600 py-2">
              ← Tableau de bord
            </a>
          </div>
        </div>
      </div>
    )
  }

  /* ── Formulaire ── */
  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Nouvelle commande</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Client */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-4">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</h2>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">
              Numéro de téléphone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+33 6 xx xx xx xx"
              className="w-full border border-slate-300 rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Nom (optionnel)</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nom du client"
              className="w-full border border-slate-300 rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </section>

        {/* Articles */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Articles <span className="text-red-500">*</span>
          </h2>

          {items.map((item, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => updateItem(i, e.target.value)}
                placeholder={`Article ${i + 1} (ex: veste, pantalon…)`}
                className="flex-1 border border-slate-300 rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(i)}
                  className="px-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  aria-label="Supprimer l'article"
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addItem}
            className="text-indigo-600 text-sm font-medium hover:text-indigo-800 text-left py-1"
          >
            + Ajouter un article
          </button>
        </section>

        {/* Détails */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-4">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Détails</h2>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Date prévue</label>
            <input
              type="date"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full border border-slate-300 rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Note interne</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Instructions spéciales, remarques…"
              rows={3}
              className="w-full border border-slate-300 rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white font-bold py-4 rounded-xl text-base hover:bg-indigo-700 active:scale-[0.98] transition disabled:opacity-60"
        >
          {loading ? 'Création en cours…' : 'Créer la commande'}
        </button>
      </form>
    </div>
  )
}
