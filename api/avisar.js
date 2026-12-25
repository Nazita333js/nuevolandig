/*
PARA VERCEL
1. En GitHub, guarda este archivo como api/avisar.js.
2. En Vercel > Settings > Environment Variables agrega:
   TELEGRAM_BOT_TOKEN: el token privado de tu bot
   TELEGRAM_CHAT_ID: el ID de tu chat
   SITE_ORIGIN: la direccion exacta de tu web, sin / final
   Ejemplo de SITE_ORIGIN: https://tu-web.vercel.app
3. Vuelve a desplegar el proyecto despues de guardar las variables.
NO escribas el token en este archivo ni lo subas a GitHub.

Este aviso registra un toque, NO confirma una union al grupo.
Para conectarlo, agrega esto antes de </body> en index.html:
<script>
document.querySelectorAll('a[href="https://t.me/+kuvzrVgy3wExMGFh"]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    fetch('/api/avisar', {method: 'POST', keepalive: true}).catch(function () {});
  });
});
</script>

No envia datos personales del visitante. Los avisos no son un conteo
fiable: pueden repetirse o faltar. La comprobacion de origen evita
solicitudes desde otras paginas, pero no demuestra un clic humano.
*/
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ok: false});
  }
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const origin = process.env.SITE_ORIGIN;
  if (!token || !chatId || !origin) {
    return res.status(503).json({ok: false});
  }
  if (req.headers.origin !== origin) {
    return res.status(403).json({ok: false});
  }
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: chatId, text: 'Alguien toco el boton para ir al grupo de Telegram de Javi Enterprises. Esto no confirma que se haya unido.'}),
      signal: AbortSignal.timeout(8000)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      // No se imprimen el token, la URL privada ni datos del chat.
      console.error('Telegram no acepto el aviso', response.status);
      return res.status(502).json({ok: false});
    }
    return res.status(200).json({ok: true});
  } catch {
    console.error('No se pudo completar el aviso a Telegram');
    return res.status(502).json({ok: false});
  }
};
