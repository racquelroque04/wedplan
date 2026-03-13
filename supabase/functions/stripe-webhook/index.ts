import Stripe from 'https://esm.sh/stripe@17?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2024-12-18.acacia',
})

const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const body = await req.text()
    const signature = req.headers.get('stripe-signature')

    if (!signature) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing stripe-signature header' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret)

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      const weddingId = session.metadata?.wedding_id

      if (!weddingId) {
        return new Response(
          JSON.stringify({ success: false, error: 'Missing wedding_id in metadata' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const supabase = createClient(supabaseUrl, supabaseServiceKey)

      const { error: updateError } = await supabase
        .from('weddings')
        .update({ is_premium: true })
        .eq('id', weddingId)

      if (updateError) {
        console.error('Failed to update wedding:', updateError)
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to update wedding' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const { error: auditError } = await supabase
        .from('audit_logs')
        .insert({
          wedding_id: weddingId,
          user_id: session.metadata?.user_id ?? null,
          action: 'upgrade_to_premium',
          entity_type: 'wedding',
          entity_id: weddingId,
          metadata: {
            stripe_session_id: session.id,
            amount_total: session.amount_total,
            customer_email: session.customer_email,
          },
        })

      if (auditError) {
        console.error('Failed to write audit log:', auditError)
      }
    }

    return new Response(
      JSON.stringify({ success: true, data: { received: true } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Webhook error:', err.message)
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
