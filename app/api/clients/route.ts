import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

/**
 * GET /api/clients?phone=xxx
 * Autocomplete : retourne les 5 clients dont le téléphone contient `phone`.
 */
export async function GET(request: NextRequest) {
  const phone = request.nextUrl.searchParams.get('phone')?.trim() ?? ''

  if (phone.length < 3) {
    return NextResponse.json({ clients: [] })
  }

  const { data, error } = await supabase
    .from('clients')
    .select('id, phone, name')
    .ilike('phone', `%${phone}%`)
    .limit(5)

  if (error) {
    return NextResponse.json({ clients: [] })
  }

  return NextResponse.json({ clients: data ?? [] })
}
