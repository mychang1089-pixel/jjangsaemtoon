import {get, put, del} from '@vercel/blob';
import {createHash} from 'node:crypto';

const sha=value=>createHash('sha256').update(value).digest('hex');
const id=/^[a-f0-9]{32}$/;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(status,obj={})=>Response.json(obj,{status,headers});

// Only a hash of the browser's random capability reaches this function.
// The encryption key for both the directory and the pages stays in the browser.
export async function POST(request){
 const proof=request.headers.get('x-bookshelf')||'';
 if(!/^[a-f0-9]{64}$/.test(proof)||request.headers.get('sec-fetch-site')==='cross-site')return reply(403);
 const root='library/'+sha(proof)+'/';
 try{
  const {action,key,data,revision,remove}=await request.json();
  if(action==='clean'){
   if(!Array.isArray(remove)||!remove.length||remove.length>40||!remove.every(x=>typeof x==='string'&&id.test(x)))return reply(400);
   await del(remove.map(x=>root+x));
   return reply(200);
  }  if(typeof key!=='string'||(key!=='index'&&!id.test(key)))return reply(400);
  const path=root+key;
  if(action==='read'){
   const item=await get(path,{access:'private',useCache:false});
   if(!item)return reply(404);
   const bytes=Buffer.from(await new Response(item.stream).arrayBuffer());
   return reply(200,{revision:item.blob.etag,data:bytes.toString('base64')});
  }
  if(action!=='write'||typeof data!=='string'||data.length>3300000||data.length<40||!/^[a-zA-Z0-9+/]+=*$/.test(data))return reply(400);
  const replace=key==='index'&&typeof revision==='string'&&revision.length>0;
  const result=await put(path,Buffer.from(data,'base64'),{
   access:'private',addRandomSuffix:false,contentType:'application/octet-stream',
   allowOverwrite:replace,...(replace?{ifMatch:revision}:{})
  });
  return reply(200,{revision:result.etag});
 }catch(err){
  if(/precondition|already exists|conflict/i.test(err.name+' '+err.message))return reply(409);
  console.error('library storage',err.name);
  return reply(503);
 }
}

