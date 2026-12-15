'use strict';
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
const randomId=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
const utf8=new TextEncoder(),decodeUTF=new TextDecoder();
const summary=b=>({id:b.id,edition:b.edition,title:(b.pro?.active?'PRO · '+(b.pro.d.title||'새 웹툰'):b.c.title)||'제목 없는 작품',author:b.pro?.active?b.pro.d.author:b.c.author,modified:b.modified,total:b.pro?.active?b.pro.chapters:b.waiting?b.draft.count:b.eps.length,at:b.pro?.active?Math.max(0,(b.pro.pages[b.pro.index]?.chapter||1)-1):b.at});
const canCloud=location.protocol==='https:'&&!!crypto.subtle;
const validId=value=>typeof value==='string'&&/^[0-9a-f]{32}$/.test(value);
function readLocal(id){
 if(!validId(id)||hiddenLocal(id))return null;
 if(!db)return JSON.parse(localStorage.getItem('item:'+id));
 return new Promise((ok,fail)=>{
  const r=db.transaction('works').objectStore('works').get('item:'+id);
  r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
 });
}
async function localList(includeTrash=false){return (await localEntries()).filter(x=>includeTrash||!hiddenLocal(x.id))}
async function localEntries(){
 if(!db)return Object.keys(localStorage).filter(x=>x.startsWith('info:')).map(k=>JSON.parse(localStorage.getItem(k)));
 return new Promise((ok,fail)=>{
  const r=db.transaction('works').objectStore('works').getAll(IDBKeyRange.bound('info:','info:~'));
  r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
 });
}
function backupBook(b){
 const {id,modified,...content}=b;
 download(new Blob([JSON.stringify(content)],{type:'application/json'}),(summary(b).title||'짱샘툰')+'-프로젝트.json');
}
async function openBook(next,enterPro=proApp){
 checkBook(next);
 if(book&&!await save(false))return;
 const pos=Number(next.scroll)||0;
 try{await preload(next)}catch{if(book)await preload(book);throw Error('이미지를 불러오지 못했습니다. 원본 파일을 확인해 주세요.')}
 clearTimeout(scrollTimer);
 const fromHome=document.body.classList.contains('homepage');
 document.body.classList.remove('homepage');
 book=next;prior=null;tab=0;dlg.close();pane('center');render(true);form(true);
 $('stage').scrollTop=pos;
 if(await save(false)){
  if(location.protocol!=='file:')history[fromHome?'pushState':'replaceState'](null,'','?work='+book.id);
  document.querySelector('.proEntry').hidden=!book.pro;
  if(enterPro||book.pro?.active)await Pro.open();
  toast((book.c.title||'새 작품')+' · '+(book.at+1)+'화 열림');
 }
}
async function importBook(f){
 try{
  const next=checkBook(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));
  next.id=randomId();next.modified=Date.now();
  await openBook(next);
 }catch{throw Error('프로젝트 파일을 읽을 수 없습니다. 내보내기에서 받은 JSON 파일을 선택하세요.')}
}
function initLibrary(){
 document.addEventListener('dragover',ev=>{if(ev.dataTransfer.types.includes('Files'))ev.preventDefault()});
 document.addEventListener('drop',ev=>{
  const file=ev.dataTransfer.files[0];if(!file)return;
  ev.preventDefault();
  if(!working&&/\.(json|jjangtoon)$/i.test(file.name))importBook(file).catch(e=>toast(e.message));
 });
}
function getCode(){try{return localStorage.getItem('jj-private')||''}catch{return ''}}
const showCode=s=>s.match(/.{1,4}/g).join('-');
const hiddenLocal=id=>!!localStorage.getItem('trash:'+id);
const titleKey=x=>(x.title||'').normalize('NFC').replace(/^PRO · /,'').replace(/\s/g,'').toLowerCase();
function libraryItem(item,web,count,bin){
 const title=esc(item.title),date=new Date(item.modified).toLocaleString('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 const line='<span class="clip"><strong class="clip">'+title+(item.edition==='rain-1'?' · 연출본':'')+'</strong><small>'+(item.at+1)+' / '+item.total+'화 · '+date+'</small>'+
   '<small>'+(book?.id===item.id?'현재 작품 · ':'')+(count>1?'같은 제목 '+count+'개 · ':'')+'#'+item.id.slice(-6)+'</small></span>';
 const open=web?'loadWeb':'openLocal';
 return '<div class="shelfRow">'+(bin?'<div class="shelfOpen">'+line+'</div>'+btn(web?'restoreWeb':'restoreLocal','복원','on','',item.id):
  '<button class="shelfOpen" data-a="'+open+'" data-v="'+item.id+'">'+line+'</button>'+
  (!web?iconBtn('localFile','download','프로젝트 내려받기',item.id):'')+
  btn(open,'열기','on','',item.id)+btn(web?'trashWeb':'trashLocal','삭제','trashBtn','',item.id))+'</div>';
}
let shelfView;
async function changeShelf(id,web,restore){
 const view=shelfView,item=view?.items.find(x=>x.id===id);
 if(!item||!validId(id)||web!==view.web)return;
 const commit=async()=>{
  if(web){
   const code=getCode();
   if(!code||code!==view.code)throw Error('웹 보관함을 다시 열어 주세요.');
   clearTimeout(scheduled.get(id));
   await enqueue(async()=>{
    const {auth,items,revision}=await directory(code),x=items.find(v=>v.id===id);
    if(!x||!revision||x.version!==item.version||!!x.trashed!==restore)throw Error('다른 곳에서 수정됐습니다. 목록을 다시 열어 주세요.');
    if(restore)delete x.trashed;else x.trashed=Date.now();
    await writeEncrypted(auth,'index',utf8.encode(JSON.stringify(items)),revision);
    if(!restore)localStorage.removeItem(cloudKey(code,id));
   });
  }else{
   if(restore)localStorage.removeItem('trash:'+id);
   else{
    if(book?.id===id&&!await save(false))throw Error('현재 작품을 저장할 수 없습니다.');
    localStorage.setItem('trash:'+id,String(Date.now()));
    clearTimeout(scheduled.get(id));
    if(book?.id===id){location.replace('?');return}
   }
   if(document.body.classList.contains('homepage'))await refreshRecent();
  }
  await library(web,restore);
  if($('notice'))$('notice').textContent=restore?'복원했습니다. 작품 목록에서 열 수 있어요.':'휴지통으로 옮겼습니다.';
 };
 if(restore)return commit();
 modal('휴지통으로 옮길까요?', '<p><b>'+esc(item.title)+'</b> · #'+id.slice(-6)+'</p><p class="small">'+(web?'웹 보관함에서만 삭제됩니다. 기기에 저장된 작품은 유지됩니다.':'이 브라우저에서만 삭제됩니다. 웹 보관함은 그대로 유지됩니다.')+' 휴지통에서 복원할 수 있습니다.</p>'+row(btn(web?'web':'library','취소','border'),btn('confirm','휴지통으로 이동','pink')));
 pending=commit;
}
async function library(web=false,bin=false,duplicates=false){
 const code=getCode();
 modal('내 웹툰',
  '<div class="segment">'+btn('library','이 브라우저',web?'':'on')+btn('web','웹 보관함',web?'on':'')+'</div>'+
  row(btn('fresh','새 작품','border','plus'),btn('import','파일 열기','border','picture'))+
  row(btn('rain','비가 오면, 너에게 · 12화 연출본 열기','text','book'))+
  (book?'<div class="note"><b>'+esc(summary(book).title)+'</b> · 현재 '+(summary(book).at+1)+'화'+
  row(btn('backup','파일 다운로드','border','download'),btn('sync','웹에 저장','pink','cloud'))+'</div>':'')+
  (web?(canCloud?(code?row(btn('code','내 복구 코드','text'),btn('linkBox','다른 보관함 열기','text')):row(btn('linkBox','복구 코드로 열기','border'))):'<p>웹 저장은 <a href="https://jjangsaemtoon.vercel.app/" target="_blank" rel="noopener">배포된 짱샘툰</a>에서 사용할 수 있습니다.</p>'):'')+
  '<p class="small">'+(web?'웹에 저장한 작품은 수정 후 자동으로 동기화됩니다. 다른 기기에서 이어서 작업하려면 복구 코드를 보관하세요.':'이 브라우저에 자동 저장됩니다. 다른 브라우저에서는 내려받은 프로젝트 파일을 열거나 이 화면에 끌어 놓으세요.')+'</p><div id="shelf">목록 불러오는 중…</div>');
 const el=$('shelf');shelfView=null;
 try{
  const items=(web?(code&&canCloud?(await directory(code)).items:[]):await localList(true)).filter(x=>validId(x.id));
  if(!el.isConnected)return;
  shelfView={web,code,items};
  const trash=x=>web?!!x.trashed:hiddenLocal(x.id);
  const active=items.filter(x=>!trash(x)),counts=new Map();
  for(const x of active)counts.set(titleKey(x),(counts.get(titleKey(x))||0)+1);
  const shown=items.filter(x=>trash(x)===bin&&(!duplicates||counts.get(titleKey(x))>1)).sort((a,b)=>b.modified-a.modified);
  const prefix=web?'web':'library';
  el.innerHTML='<div class="shelfFilters">'+btn(prefix,'전체 '+active.length,!bin&&!duplicates?'on':'text')+btn(prefix+'Same','같은 제목',duplicates?'on':'text')+btn(prefix+'Bin','휴지통 '+(items.length-active.length),bin?'on':'text')+'</div>'+
   (duplicates?'<p class="small">제목이 같아도 내용이 다를 수 있어요. 수정 시각과 번호를 확인하세요.</p>':'')+
   (shown.map(x=>libraryItem(x,web,counts.get(titleKey(x)),bin)).join('')||'<p class="small">'+(bin?'휴지통이 비어 있습니다.':duplicates?'같은 제목의 작품이 없습니다.':'저장된 작품이 없습니다.')+'</p>');
 }catch(err){el.textContent=err.message}
}
function codeBox(){
 modal('내 웹툰 복구 코드','<p>이 코드를 가진 사람은 웹 보관함에 있는 모든 작품을 열고 수정할 수 있습니다. 개인 메모에 보관하세요. 코드를 잃으면 웹 보관함을 복구할 수 없습니다.</p>'+
 '<input id="ownCode" aria-label="복구 코드" readonly value="'+showCode(getCode())+'">'+row(btn('copyCode','코드 복사','pink','copy'),btn('web','웹 보관함','border')));
}
function linkBox(){
 modal('다른 브라우저에서 이어서 작업','<p>기존 브라우저에서 내 웹툰 → 웹 보관함 → 내 복구 코드를 열어 아래에 붙여 넣으세요.</p>'+
 (getCode()?'<p class="small">다른 보관함으로 전환하기 전에 현재 복구 코드를 보관하세요.</p>':'')+
 '<input id="codeText" autocomplete="off" aria-label="복구 코드" placeholder="복구 코드 32자리">'+row(btn('restoreShelf','웹 보관함 열기','pink')));
}
async function keys(code){
 if(!validId(code))throw Error('복구 코드 32자리를 확인해 주세요.');
 const digest=async purpose=>crypto.subtle.digest('SHA-256',utf8.encode(purpose+code));
 return {proof:hex(await digest('access:')),key:await crypto.subtle.importKey('raw',await digest('secret:'),'AES-GCM',false,['encrypt','decrypt'])};
}
async function apiCall(auth,message){
 const res=await fetch('/api/library',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Bookshelf':auth.proof},body:JSON.stringify(message),signal:AbortSignal.timeout(60000)});
 if(res.status===404&&message.key==='index')return null;
 if(res.status===409)throw Error('다른 브라우저에서 먼저 저장했습니다. 프로젝트를 다운로드한 뒤 웹 보관함에서 최신 버전을 열어 주세요.');
 if(!res.ok)throw Error('웹 저장소에 연결할 수 없습니다. 브라우저에 저장된 작품을 나중에 다시 올려 주세요.');
 return res.json();
}
async function readEncrypted(auth,key){
 const response=await apiCall(auth,{action:'read',key});if(!response)return null;
 const raw=Uint8Array.from(atob(response.data),x=>x.charCodeAt(0));
 const buffer=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData:utf8.encode(key)},auth.key,raw.subarray(12));
 return {bytes:new Uint8Array(buffer),revision:response.revision};
}
async function writeEncrypted(auth,key,bytes,revision){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const buffer=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode(key)},auth.key,bytes);
 const raw=new Uint8Array(buffer);
 let s=String.fromCharCode(...iv);
 for(let i=0;i<raw.length;i+=16384)s+=String.fromCharCode(...raw.subarray(i,i+16384));
 return apiCall(auth,{action:'write',key,revision,data:btoa(s)});
}
async function directory(code){
 const auth=await keys(code),result=await readEncrypted(auth,'index');
 return {auth,items:result?JSON.parse(decodeUTF.decode(result.bytes)):[],revision:result?.revision,exists:!!result};
}
const cloudKey=(code,id)=>'jj-web-'+code.slice(0,8)+'-'+id;
const scheduled=new Map();
let queue=Promise.resolve();
function enqueue(job){
 const task=queue.then(job);queue=task.catch(()=>{});return task;
}
function scheduleCloud(){
 const code=getCode(),id=book.id;
 if(!canCloud||!code||!localStorage.getItem(cloudKey(code,id)))return;
 clearTimeout(scheduled.get(id));
 scheduled.set(id,setTimeout(()=>{
   scheduled.delete(id);
   enqueue(async()=>{
    if(code!==getCode())return;
    const b=await readLocal(id);if(!b)return;
    await uploadBook(code,b);
   }).catch(err=>{if(book.id===id){$('save').textContent='웹 저장 재시도';toast(err.message)}});
 },9000));
}
async function uploadBook(code,b){
 const {auth,items,revision,exists}=await directory(code);
 const old=items.find(x=>x.id===b.id),key=cloudKey(code,b.id);
 if(old?.trashed)throw Error('웹 휴지통에서 작품을 먼저 복원하세요.');
 if(old&&old.version!==localStorage.getItem(key))throw Error('웹에 다른 버전이 있습니다. 현재 파일을 내려받고 웹 보관함에서 최신 작품을 열어 주세요.');
 if(exists&&!revision)throw Error('저장 버전을 확인하지 못했습니다. 파일로 저장해 주세요.');
 const body=new Blob([JSON.stringify(b)]);
 const zip=typeof CompressionStream==='function';
 const bytes=new Uint8Array(await (zip?new Response(body.stream().pipeThrough(new CompressionStream('gzip'))):body).arrayBuffer());
 if(bytes.length>60000000)throw Error('웹 저장은 압축 후 작품당 60MB까지 지원합니다. 파일로 내려받아 주세요.');
 const chunks=[];
 for(let i=0;i<bytes.length;i+=2200000){
  const id=randomId();await writeEncrypted(auth,id,bytes.subarray(i,i+2200000));chunks.push(id);
 }
 const item={...summary(b),chunks,zip,version:randomId()};
 const updated=[item,...items.filter(x=>x.id!==b.id)];
 await writeEncrypted(auth,'index',utf8.encode(JSON.stringify(updated)),revision);
 localStorage.setItem(key,item.version);
 if(book.id===b.id&&book.modified===b.modified)$('save').innerHTML=ico('cloud')+'웹 저장됨';
 if(old)await apiCall(auth,{action:'clean',remove:old.chunks}).catch(()=>{});
}
async function sync(){
 if(!canCloud)return library(true);
 if(!await save(false))return;
 const code=getCode()||randomId(),first=!getCode();
 const snapshot=structuredClone(book);
 clearTimeout(scheduled.get(snapshot.id));
 await busy('웹에 암호화하여 저장 중',async()=>{
  await enqueue(()=>uploadBook(code,snapshot));
  localStorage.setItem('jj-private',code);
 });
 if(!dlg.open){if(first)codeBox();else{await library(true);toast('웹에 저장했습니다.')}}
}
async function loadWeb(id){
 const code=getCode();if(!code)return;
 clearTimeout(scheduled.get(id));
 await busy('웹에서 원고를 불러오는 중',async()=>{
  await queue;
  const {auth,items}=await directory(code),item=items.find(x=>x.id===id);
  if(hiddenLocal(id))throw Error('이 브라우저의 휴지통에서 같은 작품을 먼저 복원해 주세요.');
  if(!item||item.trashed)throw Error('웹 보관함을 새로 열어 주세요.');
  const blocks=[];
  for(const key of item.chunks)blocks.push((await readEncrypted(auth,key)).bytes);
  const body=new Blob(blocks);
  const next=checkBook(JSON.parse(await (item.zip?new Response(body.stream().pipeThrough(new DecompressionStream('gzip'))):body).text()));
  next.id=id;
  const previous=await readLocal(id);
  if(previous&&previous.modified>item.modified){
   const other={...previous,id:randomId()};
   if(db)await new Promise((ok,fail)=>{
    const tx=db.transaction('works','readwrite'),w=tx.objectStore('works');
    w.put(other,'item:'+other.id);w.put(summary(other),'info:'+other.id);tx.oncomplete=ok;tx.onabort=()=>fail(tx.error);
   });
   else {localStorage.setItem('item:'+other.id,JSON.stringify(other));localStorage.setItem('info:'+other.id,JSON.stringify(summary(other)))}
  }
  await openBook(next);
  localStorage.setItem(cloudKey(code,id),item.version);
 });
}
async function findRain(){
 const item=(await localList()).filter(x=>x.edition==='rain-1').sort((a,b)=>b.modified-a.modified)[0];
 return item&&await readLocal(item.id)||rainBook();
}
const libraryActions={
 libraryBin:()=>library(false,true),webBin:()=>library(true,true),librarySame:()=>library(false,false,true),webSame:()=>library(true,false,true),
 trashLocal:id=>changeShelf(id,false,false),restoreLocal:id=>changeShelf(id,false,true),
 trashWeb:id=>changeShelf(id,true,false),restoreWeb:id=>changeShelf(id,true,true),
 rain:async()=>openBook(await findRain()),
 library:()=>library(false),web:()=>library(true),sync,code:codeBox,linkBox,loadWeb,
 openLocal:async id=>openBook(await readLocal(id)),localFile:async id=>backupBook(await readLocal(id)),
 copyCode:async()=>{$('ownCode').select();try{await navigator.clipboard.writeText($('ownCode').value);toast('복구 코드를 복사했습니다.')}catch{toast('선택된 코드를 직접 복사하세요.')}},
 restoreShelf:async()=>{
   const code=$('codeText').value.replace(/[-\s]/g,'').toLowerCase();
   if(!validId(code)||!(await directory(code)).exists)throw Error('코드와 일치하는 보관함이 없습니다.');
   localStorage.setItem('jj-private',code);await library(true);
 }
};
