import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { sendSMS, smsPret } from '@/lib/twilio'

/**
 * POST /api/orders/[id]/sms
 * Envoie manuellement le SMS "prêt" et marque sms_sent_manually = true.
 * Si la commande passe ensuite à "pret", l'auto-SMS sera alors ignoré.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { data: order, error } = await supabase
    .from('orders')
    .select('id, sms_sent_manually, clients(id, phone)')
    .eq('id', params.id)
    .single()

  if (error || !order) {
    return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
  }

  const phone = (order.clients as { phone: string } | null)?.phone
  if (!phone) {
    return NextResponse.json({ error: 'Pas de téléphone associé' }, { status: 400 })
  }

  try {
    await sendSMS(phone, smsPret(phone, params.id))
  } catch (err) {
    console.error('[SMS manuel]', err)
    return NextResponse.json({ error: "Erreur lors de l'envoi du SMS" }, { status: 500 })
  }

  await supabase
    .from('orders')
    .update({ sms_sent_manually: true })
    .eq('id', params.id)

  return NextResponse.json({ ok: true })
}
