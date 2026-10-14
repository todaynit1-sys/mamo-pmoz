import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code=await readFile(path.join(root,'api/airkorea.js'),'utf8');
const {default:handler}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(url.pathname==='/api/airkorea'){req.query=Object.fromEntries(url.searchParams);res.status=n=>(res.statusCode=n,res);res.json=data=>res.end(JSON.stringify(data));await handler(req,res);return;}const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!file.startsWith(root+'/')){res.writeHead(403).end();return;}const body=await readFile(file);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript'})[path.extname(file)]||'application/octet-stream');res.end(body);}catch{res.writeHead(404).end('Not found');}}).listen(3000,'127.0.0.1',()=>console.log('Development server listening on port 3000'));
