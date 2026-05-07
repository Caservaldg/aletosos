/* ============================================================
   Envío de correos vía Resend.
   API key: VITE_RESEND_API_KEY (se configura en .env)
   ============================================================ */

const RESEND_KEY = import.meta.env.VITE_RESEND_API_KEY;
const FROM_DEFAULT = 'Aletosos <onboarding@resend.dev>'; // hasta que verifiques tu dominio

export async function enviarEmail({ to, subject, html, from = FROM_DEFAULT }) {
  if (!RESEND_KEY) {
    console.warn('[email] Falta VITE_RESEND_API_KEY — no se envía correo.');
    return { ok: false, error: 'API key no configurada' };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.message || 'Error al enviar' };
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

/* Plantilla editorial para confirmaciones de inscripción */
export function plantillaConfirmacion({ nombre, salida }) {
  const fecha = salida.fecha
    ? new Date(salida.fecha + 'T00:00:00').toLocaleDateString('es-CO', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : '';
  return `
<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#FAFAF7;font-family:Georgia,serif;color:#0A1929;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:32px 24px;">
      <tr>
        <td style="padding-bottom:24px;border-bottom:1px solid #E2E2DC;">
          <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#5A8CAE;font-family:Helvetica,Arial,sans-serif;">
            Aletosos · confirmación
          </div>
          <div style="font-size:32px;line-height:1.1;margin-top:10px;font-style:italic;color:#0A1929;">
            Tu lugar está reservado, ${nombre.split(' ')[0]}.
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 0;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#0A1929;">
          <p style="margin:0 0 16px;">
            Confirmamos tu inscripción a <strong style="font-style:italic;font-family:Georgia,serif;">${salida.nombre}</strong>.
          </p>
          <table cellpadding="0" cellspacing="0" style="margin:16px 0;background:#EEF3F8;border-radius:12px;padding:18px;width:100%;">
            <tr><td style="padding:6px 0;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#5A8CAE;">Fecha</td></tr>
            <tr><td style="padding:0 0 14px;font-size:18px;font-family:Georgia,serif;">${fecha}${salida.hora ? ' · ' + salida.hora : ''}</td></tr>
            ${salida.lugar ? `
            <tr><td style="padding:6px 0;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#5A8CAE;">Lugar</td></tr>
            <tr><td style="padding:0;font-size:16px;">${salida.lugar}</td></tr>` : ''}
          </table>
          ${salida.descripcion ? `<p style="margin:16px 0 0;color:#334155;">${salida.descripcion}</p>` : ''}
        </td>
      </tr>
      <tr>
        <td style="padding-top:20px;border-top:1px solid #E2E2DC;font-family:Georgia,serif;font-style:italic;font-size:14px;color:#2B6A8F;">
          "avivamos la chispa de la aleta que sos"
        </td>
      </tr>
      <tr>
        <td style="padding-top:18px;font-size:11px;color:#94a3b8;font-family:Helvetica,Arial,sans-serif;">
          Si tenés dudas, respondé este correo y te contactamos.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
