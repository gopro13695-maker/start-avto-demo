const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'site.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const UPLOAD_DIR = path.join(ROOT, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const PORT = Number(process.env.PORT || 4173);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.xml':'application/xml; charset=utf-8'};
if (!fs.existsSync(LEADS_FILE)) fs.writeFileSync(LEADS_FILE, '[]', 'utf8');
const rate = new Map();

function readJson(file, fallback) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; } }
function writeJsonAtomic(file, value) { const tmp=file+'.'+crypto.randomBytes(5).toString('hex')+'.tmp';fs.writeFileSync(tmp, JSON.stringify(value,null,2), 'utf8');fs.renameSync(tmp,file); }
function send(res, status, value) { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value)); }
function readBody(req, limit=3*1024*1024) { return new Promise((resolve,reject)=>{let body='',size=0;req.on('data',chunk=>{size+=chunk.length;if(size>limit){reject(new Error('Слишком большой запрос'));req.destroy();return;}body+=chunk.toString('utf8')});req.on('end',()=>{try{resolve(body?JSON.parse(body):{})}catch{reject(new Error('Некорректный JSON'))}});req.on('error',reject)}); }
function authorized(req) { if(!ADMIN_PASSWORD) return false; const provided=String(req.headers['x-admin-password']||'');const a=Buffer.from(provided),b=Buffer.from(ADMIN_PASSWORD);return a.length===b.length&&crypto.timingSafeEqual(a,b); }
function clean(v,max=2000) { return String(v??'').trim().slice(0,max); }
function handleLead(req,res) {
  const ip=(req.socket.remoteAddress||'unknown').replace(/^::ffff:/,'');const now=Date.now();const previous=rate.get(ip)||[];const fresh=previous.filter(t=>now-t<10*60*1000);if(fresh.length>=8)return send(res,429,{error:'Слишком много заявок. Попробуйте позже.'});fresh.push(now);rate.set(ip,fresh);
  readBody(req,50000).then(body=>{
    const name=clean(body.name,100),phone=clean(body.phone,60);
    if(!name||!phone)return send(res,400,{error:'Укажите имя и телефон.'});
    if(body.consent!=='yes')return send(res,400,{error:'Необходимо согласие на обработку персональных данных.'});
    const leads=readJson(LEADS_FILE,[]);const entry={id:crypto.randomUUID(),name,phone,car:clean(body.car,120),service:clean(body.service,120),datetime:clean(body.datetime,120),comment:clean(body.comment,1500),consent:true,createdAt:new Date().toISOString()};
    leads.push(entry);writeJsonAtomic(LEADS_FILE,leads);return send(res,201,{ok:true,id:entry.id});
  }).catch(e=>send(res,400,{error:e.message||'Не удалось обработать заявку'}));
}
function handleApi(req,res,url) {
  if(req.method==='GET'&&url.pathname==='/api/content') return send(res,200,readJson(CONTENT_FILE,{}));
  if(req.method==='POST'&&url.pathname==='/api/lead') return handleLead(req,res);
  if(url.pathname.startsWith('/api/admin/')) {
    if(!ADMIN_PASSWORD)return send(res,503,{error:'Администрирование не настроено. Задайте переменную ADMIN_PASSWORD и перезапустите сервер.'});
    if(!authorized(req))return send(res,401,{error:'Неверный пароль администратора.'});
    if(req.method==='POST'&&url.pathname==='/api/admin/upload-image') return readBody(req,3*1024*1024).then(body=>{
      const match=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.dataUrl||''));
      if(!match)return send(res,400,{error:'Поддерживаются только JPG, PNG и WebP.'});
      const type=match[1],buffer=Buffer.from(match[2],'base64');
      if(!buffer.length||buffer.length>2*1024*1024)return send(res,413,{error:'Размер фотографии должен быть не больше 2 МБ.'});
      const valid=type==='image/jpeg'?(buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff):type==='image/png'?buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):(buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP');
      if(!valid)return send(res,400,{error:'Файл не похож на корректное изображение.'});
      const ext=type==='image/jpeg'?'jpg':type==='image/png'?'png':'webp',filename=crypto.randomUUID()+'.'+ext;
      fs.writeFileSync(path.join(UPLOAD_DIR,filename),buffer);
      return send(res,200,{url:'/uploads/'+filename});
    }).catch(e=>send(res,400,{error:e.message||'Не удалось загрузить фотографию'}));
    if(req.method==='GET'&&url.pathname==='/api/admin/content')return send(res,200,readJson(CONTENT_FILE,{}));
    if(req.method==='PUT'&&url.pathname==='/api/admin/content')return readBody(req,32*1024*1024).then(body=>{if(!body||typeof body!=='object'||!body.settings||!Array.isArray(body.services))return send(res,400,{error:'Структура данных сайта некорректна.'});writeJsonAtomic(CONTENT_FILE,body);send(res,200,body)}).catch(e=>send(res,400,{error:e.message}));
    if(req.method==='GET'&&url.pathname==='/api/admin/leads')return send(res,200,readJson(LEADS_FILE,[]));
    return send(res,404,{error:'Метод не найден'});
  }
  return send(res,404,{error:'API endpoint not found'});
}
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname.startsWith('/api/'))return handleApi(req,res,url);
  let pathname=decodeURIComponent(url.pathname);if(pathname==='/')pathname='/index.html';
  const target=path.resolve(ROOT,'.'+pathname);if(!target.startsWith(ROOT+path.sep)&&target!==ROOT)return (res.writeHead(403),res.end('Forbidden'));
  fs.stat(target,(err,stat)=>{if(err||!stat.isFile()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Страница не найдена');}
    const ext=path.extname(target).toLowerCase();res.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});fs.createReadStream(target).pipe(res);
  });
});
server.listen(PORT,'0.0.0.0',()=>{console.log(`Автосервис: http://localhost:${PORT}`);console.log(ADMIN_PASSWORD?'Панель администратора: пароль активен':'ВНИМАНИЕ: задайте ADMIN_PASSWORD для включения панели управления.');});
