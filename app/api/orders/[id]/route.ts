import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { sendSMS, smsPret } from '@/lib/twilio'
import type { UpdateOrderPayload } from '@/lib/types'

const VALID_STATUSES = ['en_cours', 'pret', 'recupere']

/**
 * GET /api/orders/[id]
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { data: order, error } = await supabase
    .from('orders')
    .select('*, clients(id, phone, name)')
    .eq('id', params.id)
    .single()

  if (error || !order) {
    return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
  }

  return NextResponse.json({ order })
}

/**
 * PATCH /api/orders/[id]
 * Body: { status: 'en_cours' | 'pret' | 'recupere' }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let body: UpdateOrderPayload
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body JSON invalide' }, { status: 400 })
  }

  const { status } = body
  if (!VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
  }

  const updates: Record<string, unknown> = { status }
  if (status === 'pret') updates.ready_at = new Date().toISOString()
  if (status === 'recupere') updates.picked_up_at = new Date().toISOString()

  const { data: order, error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', params.id)
    .select('*, clients(id, phone, name)')
    .single()

  if (error || !order) {
    return NextResponse.json({ error: error?.message ?? 'Commande introuvable' }, { status: 500 })
  }

  // SMS "prêt" (non-bloquant) — seulement si pas déjà envoyé manuellement
  if (status === 'pret' && order.clients?.phone && !order.sms_sent_manually) {
    sendSMS(order.clients.phone, smsPret(order.clients.phone, params.id)).catch(
      (err) => console.error('[SMS prêt]', err)
    )
  }

  return NextResponse.json({ order })
}
