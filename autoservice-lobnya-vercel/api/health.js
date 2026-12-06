import { getSiteContent, errorResponse } from '../lib/db.js';

export async function GET() {
  try {
    await getSiteContent();
    return Response.json({
      ok: true,
      database: 'connected',
      adminConfigured: Boolean(process.env.ADMIN_PASSWORD),
      imageStorageConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return errorResponse(error, 'База данных не подключена или недоступна');
  }
}
