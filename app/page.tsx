'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Order, OrderStatus } from '@/lib/types'
import OrderCard from '@/components/OrderCard'

const STATUS_FILTERS = [
  { value: '', label: 'Toutes' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'pret', label: 'Prêtes' },
  { value: 'recupere', label: 'Récupérées' },
]

export default function HomePage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('q', search)
      if (statusFilter) params.set('status', statusFilter)
      const res = await fetch(`/api/orders?${params.toString()}`)
      const data = await res.json()
      setOrders(data.orders ?? [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(fetchOrders, 250)
    return () => clearTimeout(timer)
  }, [fetchOrders])

  const handleStatusChange = (id: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    )
  }

  const enCoursCount = orders.filter((o) => o.status === 'en_cours').length
  const pretCount = orders.filter((o) => o.status === 'pret').length

  return (
    <div>
      {/* Stats rapides */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <div className="text-4xl font-bold text-amber-700">{enCoursCount}</div>
          <div className="text-sm text-amber-600 mt-1 font-medium">En cours</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <div className="text-4xl font-bold text-green-700">{pretCount}</div>
          <div className="text-sm text-green-600 mt-1 font-medium">Prêtes à récupérer</div>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Rechercher par téléphone ou 4 derniers chiffres…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
        />
      </div>

      {/* Filtres de statut */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              statusFilter === f.value
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste des commandes */}
      {loading ? (
        <div className="text-center text-slate-400 py-16 text-sm">Chargement…</div>
      ) : orders.length === 0 ? (
        <div className="text-center text-slate-400 py-16">
          <div className="text-4xl mb-3">📭</div>
          <div className="text-sm">
            {search ? `Aucun résultat pour "${search}"` : 'Aucune commande'}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  )
}
