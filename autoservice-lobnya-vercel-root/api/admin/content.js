import { getSiteContent, saveSiteContent, isAdminRequest, errorResponse } from '../../lib/db.js';

export async function GET(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Неверный пароль администратора.' }, { status: 401 });
  }
  try {
    return Response.json(await getSiteContent(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return errorResponse(error, 'Не удалось загрузить данные сайта');
  }
}

export async function PUT(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Неверный пароль администратора.' }, { status: 401 });
  }
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 3_500_000) {
    return Response.json({ error: 'Слишком большой объём данных.' }, { status: 413 });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Некорректный JSON.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || !body.settings || !Array.isArray(body.services)) {
    return Response.json({ error: 'Структура данных сайта некорректна.' }, { status: 400 });
  }
  try {
    const saved = await saveSiteContent(body);
    return Response.json(saved, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return errorResponse(error, 'Не удалось сохранить изменения сайта');
  }
}
