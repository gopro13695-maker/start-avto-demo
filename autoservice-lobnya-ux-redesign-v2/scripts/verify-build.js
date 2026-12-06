import { access } from 'node:fs/promises';

const required = [
  'index.html',
  'admin.html',
  'css/styles.css',
  'js/app.js',
  'js/admin.js',
  'data/site.json',
  'api/content.js',
  'api/health.js',
  'api/lead.js',
  'api/admin/content.js',
  'api/admin/leads.js',
  'api/admin/upload-image.js',
  'lib/db.js',
];

for (const file of required) {
  await access(new URL(`../${file}`, import.meta.url));
}
console.log(`Проверка пройдена: найдено ${required.length} обязательных файлов.`);
