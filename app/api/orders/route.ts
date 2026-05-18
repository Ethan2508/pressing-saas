import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { sendSMS, smsCreation } from '@/lib/twilio'
import { addWorkingDays, toDateInput, formatPhone } from '@/lib/utils'
import type { CreateOrderPayload } from '@/lib/types'

/**
 * GET /api/orders
 * Query params:
 *   q      — recherche par tél ou 4 derniers chiffres
 *   status — filtre par statut (en_cours | pret | recupere)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const query = searchParams.get('q')?.trim()
  const status = searchParams.get('status')?.trim()

  // Base query
  let ordersQuery = supabase
    .from('orders')
    .select('*, clients(id, phone, name)')
    .order('created_at', { ascending: false })
    .limit(200)

  if (status && ['en_cours', 'pret', 'recupere'].includes(status)) {
    ordersQuery = ordersQuery.eq('status', status)
  }

  // Si recherche par tél ou code 4 chiffres
  if (query) {
    const isLastFour = /^\d{1,4}$/.test(query)
    const { data: clients, error: clientsError } = await supabase
      .from('clients')
      .select('id')
      .filter(
        'phone',
        isLastFour ? 'like' : 'ilike',
        isLastFour ? `%${query}` : `%${query}%`
      )

    if (clientsError) {
      return NextResponse.json({ error: clientsError.message }, { status: 500 })
    }
    if (!clients?.length) {
      return NextResponse.json({ orders: [] })
    }

    ordersQuery = ordersQuery.in(
      'client_id',
      clients.map((c) => c.id)
    )
  }

  const { data: orders, error } = await ordersQuery
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ orders: orders ?? [] })
}

/**
 * POST /api/orders
 * Body: { phone, name?, items, note?, expected_date? }
 */
export async function POST(request: NextRequest) {
  let body: CreateOrderPayload
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body JSON invalide' }, { status: 400 })
  }

  const { phone, name, items, note, expected_date } = body

  if (!phone?.trim()) {
    return NextResponse.json({ error: 'Le numéro de téléphone est requis' }, { status: 400 })
  }
  const validItems = (items ?? []).map((i) => i.trim()).filter(Boolean)
  if (!validItems.length) {
    return NextResponse.json({ error: 'Au moins un article est requis' }, { status: 400 })
  }

  const cleanPhone = formatPhone(phone.trim())

  // Date prévue : j+3 jours ouvrés si non fournie
  const finalExpectedDate = expected_date || toDateInput(addWorkingDays(new Date(), 3))

  // Find-or-create client (ne jamais écraser les données existantes depuis le formulaire commande)
  let { data: client } = await supabase
    .from('clients')
    .select('id, phone, name, first_name, last_name')
    .eq('phone', cleanPhone)
    .single()

  if (!client) {
    const { data: newClient, error: insertError } = await supabase
      .from('clients')
      .insert({ phone: cleanPhone, name: name?.trim() || null })
      .select()
      .single()

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }
    client = newClient
  }

  // Créer la commande
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      client_id: client.id,
      items: validItems,
      note: note?.trim() || null,
      expected_date: finalExpectedDate,
      status: 'en_cours',
    })
    .select('*, clients(id, phone, name)')
    .single()

  if (orderError) {
    return NextResponse.json({ error: orderError.message }, { status: 500 })
  }

  // SMS création (non-bloquant)
  sendSMS(cleanPhone, smsCreation(cleanPhone, validItems, order.id, finalExpectedDate)).catch(
    (err) => console.error('[SMS création]', err)
  )

  const code = cleanPhone.replace(/\D/g, '').slice(-4)
  return NextResponse.json({ order, code }, { status: 201 })
}
