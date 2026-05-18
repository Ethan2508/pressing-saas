'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Users,
  Plus,
  Search,
  Phone,
  User,
  Loader2,
  X,
  ChevronRight,
  UserPlus,
} from 'lucide-react'
import { formatPhone, formatFirstName, formatLastName, displayName } from '@/lib/utils'
import type { Client } from '@/lib/types'

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  const fetchClients = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('q', search)
      const res = await fetch(`/api/clients?${params}`)
      const data = await res.json()
      setClients(data.clients ?? [])
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const t = setTimeout(fetchClients, 250)
    return () => clearTimeout(t)
  }, [fetchClients])

  const handleClientAdded = (newClient: Client) => {
    setClients((prev) => {
      // Remplace si déjà là, sinon prepend
      const exists = prev.find((c) => c.id === newClient.id)
      if (exists) return prev.map((c) => (c.id === newClient.id ? newClient : c))
      return [newClient, ...prev]
    })
    setShowForm(false)
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Titre */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Users size={18} className="text-violet-500" />
          <h1 className="text-lg font-bold text-slate-800">Clients</h1>
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {clients.length}
          </span>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className={`flex items-center gap-1.5 font-semibold px-3 py-2 rounded-lg text-sm transition-all ${
            showForm
              ? 'bg-slate-200 text-slate-700'
              : 'bg-violet-600 hover:bg-violet-500 text-white shadow-sm'
          }`}
        >
          {showForm ? <X size={14} /> : <UserPlus size={14} />}
          {showForm ? 'Annuler' : 'Nouveau client'}
        </button>
      </div>

      {/* Formulaire ajout */}
      {showForm && <AddClientForm onAdded={handleClientAdded} />}

      {/* Recherche */}
      <div className="relative mb-4">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Nom, prénom ou téléphone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 shadow-sm"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Liste */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 size={20} className="animate-spin mr-2" />
          <span className="text-sm">Chargement…</span>
        </div>
      ) : clients.length === 0 ? (
        <div className="text-center py-16">
          <Users size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-slate-400 text-sm">
            {search ? `Aucun résultat pour « ${search} »` : 'Aucun client enregistré'}
          </p>
        </div>
      ) : (
        <ul className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {clients.map((client) => {
            const name = displayName(client)
            return (
              <li key={client.id} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 transition">
                {/* Avatar initiales */}
                <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                  <span className="text-violet-700 text-xs font-bold">
                    {name
                      ? name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
                      : <User size={14} className="text-violet-500" />}
                  </span>
                </div>
                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800 text-sm truncate">
                    {name || <span className="text-slate-400 font-normal italic">Sans nom</span>}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Phone size={10} className="text-slate-400 shrink-0" />
                    <span className="text-xs text-slate-500">{formatPhone(client.phone)}</span>
                  </div>
                </div>
                <a
                  href={`/?q=${encodeURIComponent(client.phone)}`}
                  className="text-xs text-violet-500 hover:text-violet-700 flex items-center gap-0.5 shrink-0 font-medium"
                  title="Voir les commandes"
                >
                  Commandes <ChevronRight size={13} />
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────── */
/*  Formulaire d'ajout de client                              */
/* ─────────────────────────────────────────────────────────── */
function AddClientForm({ onAdded }: { onAdded: (c: Client) => void }) {
  const [phone, setPhone]         = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName]   = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const phoneInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { phoneInputRef.current?.focus() }, [])

  const handleBlurPhone = () => {
    if (phone) setPhone(formatPhone(phone))
  }
  const handleBlurFirst = () => {
    if (firstName) setFirstName(formatFirstName(firstName))
  }
  const handleBlurLast = () => {
    if (lastName) setLastName(formatLastName(lastName))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!phone.trim()) {
      setError('Le numéro de téléphone est requis.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone.trim(),
          first_name: firstName.trim() || undefined,
          last_name: lastName.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Erreur lors de la création.')
        return
      }
      onAdded(data.client)
    } catch {
      setError('Erreur réseau.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-violet-200 shadow-sm p-4 mb-4">
      <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
        <UserPlus size={14} className="text-violet-500" /> Nouveau client
      </h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* Téléphone */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Téléphone <span className="text-red-400">*</span>
            <span className="ml-1 font-normal text-slate-400">(ex: 06 12 34 56 78 ou +41 76 123 45 67)</span>
          </label>
          <div className="relative">
            <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={phoneInputRef}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={handleBlurPhone}
              placeholder="+33 6 XX XX XX XX"
              className="w-full pl-8 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Prénom */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Prénom</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              onBlur={handleBlurFirst}
              placeholder="Jean-Marie"
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>
          {/* Nom */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nom <span className="font-normal text-slate-400">(majuscules auto)</span></label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              onBlur={handleBlurLast}
              placeholder="DUPONT"
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>
        </div>

        {error && (
          <p className="text-red-600 text-xs flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-red-500 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-violet-600 text-white font-semibold py-2.5 rounded-lg text-sm hover:bg-violet-500 active:scale-[0.98] transition disabled:opacity-60"
        >
          {loading ? (
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Plus size={14} />
          )}
          {loading ? 'Enregistrement…' : 'Enregistrer le client'}
        </button>
      </form>
    </div>
  )
}
