import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { formatPhone, formatFirstName, formatLastName } from '@/lib/utils'
import type { CreateClientPayload } from '@/lib/types'

/**
 * GET /api/clients?phone=xxx   → autocomplete (max 5)
 * GET /api/clients?q=xxx       → recherche liste complète (max 200)
 * GET /api/clients             → tous les clients (max 200)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const phoneQuery = searchParams.get('phone')?.trim()   // autocomplete
  const fullQuery  = searchParams.get('q')?.trim()       // recherche liste

  // Autocomplete téléphone
  if (phoneQuery !== null) {
    if (phoneQuery.length < 3) return NextResponse.json({ clients: [] })

    const { data } = await supabase
      .from('clients')
      .select('id, phone, first_name, last_name, name')
      .ilike('phone', `%${phoneQuery}%`)
      .limit(5)

    return NextResponse.json({ clients: data ?? [] })
  }

  // Recherche ou liste complète
  let q = supabase
    .from('clients')
    .select('id, phone, first_name, last_name, name, created_at')
    .order('last_name', { ascending: true })
    .order('first_name', { ascending: true })
    .limit(200)

  if (fullQuery) {
    // Recherche par téléphone OU nom
    q = q.or(
      `phone.ilike.%${fullQuery}%,last_name.ilike.%${fullQuery}%,first_name.ilike.%${fullQuery}%,name.ilike.%${fullQuery}%`
    )
  }

  const { data, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ clients: data ?? [] })
}

/**
 * POST /api/clients
 * Body: { phone, first_name?, last_name? }
 */
export async function POST(request: NextRequest) {
  let body: CreateClientPayload
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body JSON invalide' }, { status: 400 })
  }

  const { phone, first_name, last_name } = body

  if (!phone?.trim()) {
    return NextResponse.json({ error: 'Le numéro de téléphone est requis' }, { status: 400 })
  }

  const cleanPhone    = formatPhone(phone.trim())
  const cleanFirst    = first_name ? formatFirstName(first_name) : null
  const cleanLast     = last_name  ? formatLastName(last_name)   : null

  // Upsert : crée ou met à jour (sans écraser les champs existants si non fournis)
  const { data: client, error } = await supabase
    .from('clients')
    .upsert(
      {
        phone:      cleanPhone,
        first_name: cleanFirst,
        last_name:  cleanLast,
      },
      { onConflict: 'phone', ignoreDuplicates: false }
    )
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ client }, { status: 201 })
}
