import { createHash, randomUUID } from 'node:crypto';
import { cleanText, ensureSchema, errorResponse } from '../lib/db.js';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Некорректные данные формы.' }, { status: 400 });
  }

  const name = cleanText(body.name, 100);
  const phone = cleanText(body.phone, 60);
  if (!name || !phone) {
    return Response.json({ error: 'Укажите имя и телефон.' }, { status: 400 });
  }
  if (body.consent !== 'yes') {
    return Response.json({ error: 'Необходимо согласие на обработку персональных данных.' }, { status: 400 });
  }

  try {
    const sql = await ensureSchema();
    const forwarded = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const ip = forwarded.split(',')[0].trim().slice(0, 100);
    const ipHash = createHash('sha256').update(ip).digest('hex');
    const allowed = await sql`
      INSERT INTO autosite_rate_limits (ip_hash)
      SELECT ${ipHash}
      WHERE (
        SELECT COUNT(*) FROM autosite_rate_limits
        WHERE ip_hash = ${ipHash}
          AND created_at > now() - interval '10 minutes'
      ) < 8
      RETURNING id
    `;
    if (!allowed.length) {
      return Response.json({ error: 'Слишком много заявок. Попробуйте позже.' }, { status: 429 });
    }

    const id = randomUUID();
    await sql`
      INSERT INTO autosite_leads
        (id, name, phone, car, service, preferred_datetime, comment, consent)
      VALUES (
        ${id}, ${name}, ${phone}, ${cleanText(body.car, 120)},
        ${cleanText(body.service, 120)}, ${cleanText(body.datetime, 120)},
        ${cleanText(body.comment, 1500)}, true
      )
    `;
    return Response.json({ ok: true, id }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return errorResponse(error, 'Не удалось сохранить заявку. Попробуйте позже или позвоните нам.');
  }
}
