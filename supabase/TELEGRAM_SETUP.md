# Notificaciones por Telegram — LingoBridge

El proyecto ya incluye el endpoint server-side listo en **`/app/api/notify-telegram-trial/route.ts`**. El token del bot **nunca** se expone en el cliente.

## 1. Crear el bot en `@BotFather`
1. Abre Telegram y busca **`@BotFather`**.
2. Envía `/newbot` y sigue las instrucciones (nombre y usuario que termine en `bot`).
3. Copia el **Bot Token** generado (formato `123456789:AA...`).

## 2. Obtener el `TELEGRAM_CHAT_ID`
- **Chat privado:** envía un mensaje cualquiera a tu bot nuevo y luego abre en el navegador:
  `https://api.telegram.org/bot<TU_TOKEN>/getUpdates`
  Busca `"chat":{"id":123456789}` y copia ese número.
- **Grupo de administradores:** agrega el bot al grupo, envía un mensaje en el grupo, abre la misma URL de `getUpdates` y copia el ID negativo (ej. `-1001234567890`).

## 3. Configurar las variables de entorno (servidor)
En tu entorno de hosting / AI Studio Secrets / `.env.local` (nunca con prefijo `NEXT_PUBLIC_`):
```bash
TELEGRAM_BOT_TOKEN="tu_token_de_botfather"
TELEGRAM_CHAT_ID="tu_chat_id"
```

### Si prefieres desplegarlo como Supabase Edge Function
```bash
supabase secrets set TELEGRAM_BOT_TOKEN="tu_token_de_botfather" TELEGRAM_CHAT_ID="tu_chat_id"
supabase functions deploy notify-telegram-trial
```

Código de referencia para `supabase/functions/notify-telegram-trial/index.ts` (Deno):
```ts
const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;')
   .replaceAll('<', '&lt;')
   .replaceAll('>', '&gt;')
   .replaceAll('"', '&quot;')
   .replaceAll("'", '&#39;');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN');
  const chatId = Deno.env.get('TELEGRAM_CHAT_ID');
  if (!token || !chatId) {
    return Response.json({ ok: false, skipped: true, reason: 'not_configured' });
  }
  const body = await req.json();
  const text = [
    '🎓 <b>Nueva clase gratis agendada — LingoBridge</b>',
    '',
    `👤 <b>Nombre:</b> ${escapeHtml(String(body.fullName ?? ''))}`,
    `📧 <b>Correo:</b> ${escapeHtml(String(body.email ?? ''))}`,
    `💬 <b>WhatsApp:</b> ${escapeHtml(String(body.phone ?? ''))}`,
    `📚 <b>Nivel:</b> ${escapeHtml(String(body.englishLevel ?? ''))}`,
    `📝 <b>Objetivo / Nota:</b> ${escapeHtml(String(body.goal ?? ''))}`,
  ].join('\n');

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });

  if (!res.ok) {
    console.error('Telegram error:', res.status);
    return Response.json({ ok: false, skipped: false, reason: 'telegram_error' });
  }
  return Response.json({ ok: true });
});
```

## 4. Prueba rápida del endpoint local
```bash
curl -X POST http://127.0.0.1:3000/api/notify-telegram-trial \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "María Prueba",
    "email": "maria@ejemplo.com",
    "phone": "+1 809 555 0101",
    "englishLevel": "Intermedio",
    "goal": "Inglés para entrevistas. Horario: tardes.",
    "selectedPlan": "Plan Estándar (8 h/mes)",
    "source": "prueba-local"
  }'
```
Sin las variables configuradas devolverá `{"ok":false,"skipped":true,"reason":"not_configured"}` sin bloquear el guardado del formulario. Con las variables configuradas devolverá `{"ok":true,"skipped":false}` y enviará el mensaje a tu chat de Telegram.
