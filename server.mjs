import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const port=Number(process.argv[2]||4173);
const types={'.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.html':'text/html','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=path==='/'?'index.html':path.slice(1);
  if(!/^[\w.-]+$/.test(file)||!types[extname(file)])return res.writeHead(404).end();
  try{
    const data=await readFile(new URL('./'+file,import.meta.url));
    res.writeHead(200,{'Content-Type':types[extname(file)]+'; charset=utf-8','Cache-Control':'no-store'}).end(data);
  }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
