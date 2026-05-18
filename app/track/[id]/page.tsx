import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import type { Order } from '@/lib/types'
import { CheckCircle2, Clock, Check, Package, Calendar, Phone } from 'lucide-react'

function d(str: string | null) {
  if (!str) return '—'
  return new Date(str).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const STATUS_CONFIG = {
  en_cours: {
    label: 'En cours de traitement',
    message: 'Vos articles sont en cours de nettoyage. Nous vous préviendrons dès que votre commande sera prête.',
    color: 'amber',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    dot: 'bg-amber-400',
  },
  pret: {
    label: 'Prête à récupérer !',
    message: 'Votre commande est prête. Vous pouvez venir la récupérer dès maintenant.',
    color: 'emerald',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    dot: 'bg-emerald-400',
  },
  recupere: {
    label: 'Récupérée',
    message: 'Commande récupérée. Merci de votre confiance !',
    color: 'slate',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    text: 'text-slate-600',
    dot: 'bg-slate-400',
  },
}

const STEPS = [
  { key: 'en_cours', label: 'En cours', icon: <Clock size={14} /> },
  { key: 'pret', label: 'Prête', icon: <CheckCircle2 size={14} /> },
  { key: 'recupere', label: 'Récupérée', icon: <Check size={14} /> },
]

const STATUS_ORDER = ['en_cours', 'pret', 'recupere']

export default async function TrackPage({ params }: { params: { id: string } }) {
  const { data: order } = await supabase
    .from('orders')
    .select('*, clients(id, phone, name)')
    .eq('id', params.id)
    .single<Order>()

  if (!order) notFound()

  const config = STATUS_CONFIG[order.status]
  const currentIdx = STATUS_ORDER.indexOf(order.status)
  const phone = order.clients?.phone ?? ''
  const code = phone.replace(/\D/g, '').slice(-4)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header minimal */}
      <header className="bg-slate-900 px-4 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-black">P</span>
          </div>
          <span className="text-white font-bold text-lg">Pressing</span>
        </div>
      </header>

      <main className="max-w-sm mx-auto px-4 py-8">
        {/* Code + statut */}
        <div className="bg-slate-900 rounded-2xl p-6 mb-5 text-center">
          <p className="text-slate-400 text-xs uppercase tracking-widest mb-2">Votre commande</p>
          <div className="font-mono text-5xl font-black text-white tracking-[0.4em] mb-4">{code}</div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {config.label}
          </span>
        </div>

        {/* Message contextuel */}
        <div className={`rounded-xl border p-4 mb-5 ${config.bg} ${config.border}`}>
          <p className={`text-sm ${config.text}`}>{config.message}</p>
        </div>

        {/* Stepper */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-5">
          <div className="flex items-center justify-between">
            {STEPS.map((step, i) => {
              const done = currentIdx >= i
              const active = currentIdx === i
              return (
                <div key={step.key} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                      active ? 'bg-violet-600 text-white shadow-md' :
                      done ? 'bg-emerald-100 text-emerald-700' :
                      'bg-slate-100 text-slate-400'
                    }`}>
                      {step.icon}
                    </div>
                    <span className={`text-xs font-medium text-center ${
                      active ? 'text-violet-600' : done ? 'text-emerald-600' : 'text-slate-400'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 mb-5 rounded ${currentIdx > i ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Articles */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-5">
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

        {/* Infos */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-8">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
            <Calendar size={14} className="text-slate-400" />
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Informations</h2>
          </div>
          <dl className="divide-y divide-slate-100 text-sm">
            {order.clients?.name && (
              <div className="flex justify-between px-4 py-2.5">
                <dt className="text-slate-500">Client</dt>
                <dd className="text-slate-700 font-medium">{order.clients.name}</dd>
              </div>
            )}
            <div className="flex justify-between px-4 py-2.5">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Phone size={11} /> Téléphone
              </dt>
              <dd className="text-slate-700">{phone}</dd>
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
                <dd className="text-emerald-700 font-medium">{d(order.ready_at)}</dd>
              </div>
            )}
          </dl>
        </div>

        <p className="text-center text-xs text-slate-400">
          Une question ? Contactez votre pressing.
        </p>
      </main>
    </div>
  )
}
