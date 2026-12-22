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
# Recomendado: permite validar en /api/notify-telegram-trial que el lead exista en public.leads
SUPABASE_SERVICE_ROLE_KEY="tu_service_role_key"
```

### Arquitectura recomendada para producción: Supabase Database Webhook + Edge Function
Para evitar que un cliente invoque el endpoint directamente sin haber insertado en `public.leads`, puedes disparar la notificación directamente desde Supabase cuando ocurra un `INSERT` en `public.leads`:

1. Despliega la Edge Function con un secreto propio (`WEBHOOK_SECRET`) en lugar de CORS abierto:
```bash
supabase secrets set TELEGRAM_BOT_TOKEN="tu_token_de_botfather" TELEGRAM_CHAT_ID="tu_chat_id" TELEGRAM_WEBHOOK_SECRET="un_secreto_aleatorio_largo"
supabase functions deploy notify-telegram-trial --no-verify-jwt
```
2. En **Supabase Dashboard → Database → Webhooks → Create a new hook**:
   - Table: `public.leads`
   - Events: `INSERT`
   - URL: `https://<TU_PROJECT_REF>.supabase.co/functions/v1/notify-telegram-trial`
   - Header: `x-webhook-secret: <un_secreto_aleatorio_largo>`

Código de referencia para `supabase/functions/notify-telegram-trial/index.ts` (Deno):
```ts
const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;')
   .replaceAll('<', '&lt;')
   .replaceAll('>', '&gt;')
   .replaceAll('"', '&quot;')
   .replaceAll("'", '&#39;');

Deno.serve(async (req) => {
  const expectedSecret = Deno.env.get('TELEGRAM_WEBHOOK_SECRET');
  const providedSecret = req.headers.get('x-webhook-secret');
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return Response.json({ ok: false, reason: 'unauthorized' }, { status: 401 });
  }

  const token = Deno.env.get('TELEGRAM_BOT_TOKEN');
  const chatId = Deno.env.get('TELEGRAM_CHAT_ID');
  if (!token || !chatId) {
    return Response.json({ ok: false, skipped: true, reason: 'not_configured' });
  }

  // Payload de Supabase Database Webhook: { type: 'INSERT', table: 'leads', record: { ... } }
  const payload = await req.json();
  const record = payload?.record ?? {};
  if (record.type !== 'student') {
    return Response.json({ ok: true, skipped: true, reason: 'not_student_lead' });
  }

  const text = [
    '🎓 <b>Nueva clase gratis agendada — LingoBridge</b>',
    '',
    `👤 <b>Nombre:</b> ${escapeHtml(String(record.full_name ?? ''))}`,
    `📧 <b>Correo:</b> ${escapeHtml(String(record.email ?? ''))}`,
    `💬 <b>WhatsApp:</b> ${escapeHtml(String(record.phone ?? ''))}`,
    `📚 <b>Nivel:</b> ${escapeHtml(String(record.english_level ?? ''))}`,
    `📝 <b>Objetivo / Nota:</b> ${escapeHtml(String(record.goal_or_availability ?? ''))}`,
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

## 4. Prueba rápida del endpoint local (solo desarrollo)
> Nota: en producción el endpoint rechaza peticiones sin `Origin` válido del mismo dominio. En desarrollo local (`NODE_ENV !== 'production'`), puedes probarlo con `curl` si `SUPABASE_SERVICE_ROLE_KEY` no está definido o si existe un lead reciente con ese correo y nombre:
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
