import { ensureSchema, isAdminRequest, errorResponse } from '../../lib/db.js';

export async function GET(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Неверный пароль администратора.' }, { status: 401 });
  }
  try {
    const sql = await ensureSchema();
    const rows = await sql`
      SELECT
        id::text AS id,
        name,
        phone,
        car,
        service,
        preferred_datetime AS datetime,
        comment,
        consent,
        created_at AS "createdAt"
      FROM autosite_leads
      ORDER BY created_at DESC
      LIMIT 300
    `;
    return Response.json(rows, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return errorResponse(error, 'Не удалось загрузить заявки');
  }
}
