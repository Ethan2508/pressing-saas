import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Plus, Scissors, Users } from 'lucide-react'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Pressing Manager',
  description: 'Gestion des commandes pressing et retouches',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <header className="bg-slate-900 sticky top-0 z-20">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-violet-500 rounded-lg flex items-center justify-center shadow-sm">
                <Scissors size={15} className="text-white" />
              </div>
              <span className="font-bold text-white text-base tracking-tight">Pressing</span>
            </a>
          <div className="flex items-center gap-2">
            <a
              href="/clients"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white font-medium px-3 py-1.5 rounded-lg hover:bg-white/10 text-sm transition-all"
            >
              <Users size={14} />
              Clients
            </a>
            <a
              href="/orders/new"
              className="flex items-center gap-1.5 bg-violet-500 hover:bg-violet-400 text-white font-semibold px-3.5 py-2 rounded-lg text-sm active:scale-95 transition-all shadow-sm"
            >
              <Plus size={15} />
              Nouvelle commande
            </a>
          </div>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  )
}
