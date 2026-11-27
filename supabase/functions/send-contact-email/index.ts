import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

// 메일 본문(HTML)에 넣는 사용자 입력값 이스케이프 (HTML 삽입 방지)
const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    if (!RESEND_API_KEY) {
      console.error('RESEND_API_KEY is not set')
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY not configured' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      })
    }

    const { name, phone, service, message } = await req.json()
    console.log(`Contact form received: name=${name}, phone=${phone}, service=${service}`)

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Eunyeon Website <onboarding@resend.dev>',
        to: ['eunyeon266@gmail.com'],
        subject: `[새로운 문의 접수] ${name} 님 (${service ?? '미선택'})`,
        html: `
          <h2>새로운 홈페이지 문의가 접수되었습니다.</h2>
          <p><strong>이름:</strong> ${esc(name)}</p>
          <p><strong>연락처:</strong> ${esc(phone)}</p>
          <p><strong>서비스:</strong> ${esc(service ?? '미입력')}</p>
          <p><strong>문의내용:</strong><br/>${esc(message ?? '미입력').replace(/\n/g, '<br/>')}</p>
        `,
      }),
    })

    const data = await res.json()
    console.log(`Resend response: status=${res.status}`, JSON.stringify(data))

    if (!res.ok) {
      console.error('Resend error:', JSON.stringify(data))
      return new Response(JSON.stringify({ error: 'Resend API failed', detail: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      })
    }

    return new Response(JSON.stringify({ ok: true, id: data.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Unexpected error:', error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
