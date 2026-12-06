import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { isAdminRequest } from '../../lib/db.js';

const MAX_BYTES = 2 * 1024 * 1024;

function extensionFor(type) {
  return type === 'image/jpeg' ? 'jpg' : type === 'image/png' ? 'png' : 'webp';
}

function hasValidSignature(buffer, type) {
  if (type === 'image/jpeg') return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (type === 'image/png') return buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === 'image/webp') return buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

export async function POST(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Неверный пароль администратора.' }, { status: 401 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: 'Хранилище фотографий не подключено. Создайте Vercel Blob Store в Storage проекта.' }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Не удалось прочитать файл.' }, { status: 400 });
  }

  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.dataUrl || ''));
  if (!match) {
    return Response.json({ error: 'Поддерживаются только изображения JPG, PNG и WebP.' }, { status: 400 });
  }
  const contentType = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > MAX_BYTES) {
    return Response.json({ error: 'Размер фотографии должен быть не больше 2 МБ.' }, { status: 413 });
  }
  if (!hasValidSignature(buffer, contentType)) {
    return Response.json({ error: 'Файл не похож на корректное изображение.' }, { status: 400 });
  }

  try {
    const blob = await put(`work-photos/${randomUUID()}.${extensionFor(contentType)}`, buffer, {
      access: 'public',
      contentType,
      addRandomSuffix: false,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return Response.json({ url: blob.url }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'Не удалось загрузить фотографию в Vercel Blob.' }, { status: 502 });
  }
}
