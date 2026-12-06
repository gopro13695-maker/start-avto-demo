import { getSiteContent, errorResponse } from '../lib/db.js';

export async function GET() {
  try {
    const content = await getSiteContent();
    return Response.json(content, {
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return errorResponse(error, 'Не удалось загрузить содержимое сайта');
  }
}
