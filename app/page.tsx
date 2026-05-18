'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Loader2, PackageOpen, Clock3, CheckCircle2, Layers } from 'lucide-react'
import type { Order, OrderStatus } from '@/lib/types'
import OrderCard from '@/components/OrderCard'

const FILTERS = [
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
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 250)
    return () => clearTimeout(timer)
  }, [fetchOrders])

  const handleStatusChange = (id: string, newStatus: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o)))
  }

  const enCoursCount = orders.filter((o) => o.status === 'en_cours').length
  const pretCount = orders.filter((o) => o.status === 'pret').length
  const totalActive = enCoursCount + pretCount

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard icon={<Layers size={16} />} label="Actives" value={totalActive} color="violet" />
        <StatCard icon={<Clock3 size={16} />} label="En cours" value={enCoursCount} color="amber" />
        <StatCard icon={<CheckCircle2 size={16} />} label="Prêtes" value={pretCount} color="emerald" />
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Téléphone ou 4 derniers chiffres…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 shadow-sm"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              statusFilter === f.value
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 size={20} className="animate-spin mr-2" />
          <span className="text-sm">Chargement…</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <PackageOpen size={40} className="mx-auto mb-3 text-slate-300" />
          <p className="text-slate-400 text-sm">
            {search ? `Aucun résultat pour « ${search} »` : 'Aucune commande'}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: 'violet' | 'amber' | 'emerald'
}) {
  const iconColors = { violet: 'text-violet-500', amber: 'text-amber-500', emerald: 'text-emerald-500' }
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 sm:p-4">
      <div className={`flex items-center gap-1.5 mb-2 ${iconColors[color]}`}>
        {icon}
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide hidden sm:block">{label}</span>
      </div>
      <div className="text-3xl font-black text-slate-800 tabular-nums">{value}</div>
      <div className={`text-xs font-medium mt-0.5 sm:hidden ${iconColors[color]}`}>{label}</div>
    </div>
  )
}
