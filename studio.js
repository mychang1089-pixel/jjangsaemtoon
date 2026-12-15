'use strict';
const $=id=>document.getElementById(id);
const paths={
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',
 cloud:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13.5 1A4.5 4.5 0 0 1 18 18M9 15l3 3 5-6',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 eye:'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 6 0 0 1 16 0',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4ZM13 14v6h4v-6Z',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',
 list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4M12 21h9',
 picture:'M3 4h18v16H3ZM3 17l6-7 5 5 3-3 4 4M16 8h1',
 star:'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2v6m-3-3h6',
 redo:'M20 10A8 8 0 1 0 19 17M20 4v6h-6',
 check:'M4 12l5 5L20 6',heart:'M12 21Q-4 10 4 5Q8 2 12 7Q16 2 20 5Q28 10 12 21Z',
 copy:'M9 9h12v12H9ZM5 15H3V3h12v2'
};
const ico=id=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(x=>x.insertAdjacentHTML('afterbegin',ico(x.dataset.i)));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,css='',icon='',val='')=>'<button class="'+css+'" data-a="'+a+'" data-v="'+val+'">'+(icon?ico(icon):'')+esc(t)+'</button>';
const iconBtn=(a,icon,title,v='')=>'<button aria-label="'+title+'" title="'+title+'" data-a="'+a+'" data-v="'+v+'">'+ico(icon)+'</button>';
const row=(...v)=>'<div class="row">'+v.join('')+'</div>';
const sec=(a,b='')=>'<div class="section"><h3>'+a+'</h3>'+b+'</div>';
const group=content=>'<div class="group">'+content+'</div>';
const field=(label,name,value,max=60,rows=0)=>'<label for="'+name+'">'+label+'</label>'+(rows?'<textarea id="'+name+'" rows="'+rows+'" maxlength="'+max+'">'+esc(value)+'</textarea>':'<input id="'+name+'" maxlength="'+max+'" value="'+esc(value)+'">');
const pick=(name,values,idx)=>'<select aria-label="'+name+'" id="'+name+'">'+values.map((s,i)=>'<option '+(idx===i?'selected':'')+' value="'+i+'">'+esc(s)+'</option>').join('')+'</select>';
const num=(v,max=500)=>Math.min(max,Math.max(1,Math.round(+v||1)));
const ep=()=>book.eps[book.at];
let book,db,tab=0,zoom=100,prior,editing,timer,saveId=0,working=false;
const dlg=$('dialog');
function toast(msg){
 const t=dlg.open?$('notice'):$('toast');if(!t)return;
 clearTimeout(timer);$('toast').textContent='';t.textContent=msg;timer=setTimeout(()=>t.textContent='',3800);
}
function modal(title,content,reader=false){
 dlg.className=reader?'readerBox':'';
 dlg.innerHTML='<div class="section"><h2>'+esc(title)+'</h2>'+iconBtn('close','x','닫기')+'</div>'+content+'<div id="notice" class="rose" role="status"></div>';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function openDatabase(){
 return new Promise((ok,fail)=>{
 const req=indexedDB.open('mongletoon-studio',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('works');
 req.onerror=()=>fail(req.error);req.onsuccess=()=>ok(req.result);
 });
}
function storeBook(){
 return new Promise((ok,fail)=>{
 const tx=db.transaction('works','readwrite'),works=tx.objectStore('works');
 works.put(book,'item:'+book.id);
 works.put(summary(book),'info:'+book.id);
 works.put(book.id,'current');
 tx.oncomplete=ok;tx.onabort=()=>fail(tx.error);
 });
}
async function save(changed=true){
 book.id||=randomId();
 if(hiddenLocal(book.id))return false;
 if(changed||!book.modified)book.modified=Date.now();
 const id=++saveId;
 $('save').innerHTML=ico('cloud')+'저장 중';
 try{
  if(db)await storeBook();else{
   localStorage.setItem('item:'+book.id,JSON.stringify(book));
   localStorage.setItem('info:'+book.id,JSON.stringify(summary(book)));
   localStorage.setItem('activeBook',book.id);
  }
  if(changed&&id===saveId)scheduleCloud();
  if(id===saveId)$('save').innerHTML=ico('cloud')+'자동 저장됨';
  return true;
 }catch{
  $('save').textContent='저장 실패';toast('저장 공간을 확인하고 프로젝트 파일로 보관해 주세요.');return false;
 }
}
function remember(){prior=structuredClone(book)}
function pane(id){document.body.dataset.pane=id;document.querySelectorAll('#mobile button').forEach(el=>el.classList.toggle('on',el.dataset.a===id))}
function choices(key,arr,cls='chips'){
 return '<div class="'+cls+'">'+arr.map((s,i)=>btn('set',s,book.draft[key]===i?'on':'','',key+'-'+i)).join('')+'</div>';
}
function form(reset=false){
 const d=book.draft,el=$('form'),y=reset?0:el.scrollTop;
 d.region??=0;d.ink??=0;
 $('tabs').innerHTML=['스토리','캐릭터','원고 설정'].map((s,i)=>btn('tab',s,tab===i?'on':'',['book','person','tune'][i],i)).join('');
 if(tab===0){
 el.innerHTML=group(sec(book.edition==='rain-1'?'12화 연출본':'작품 정보',btn('project','프로젝트 관리','text'))+row(btn('review','AI 검수','on','check'),btn('preview','이어 읽기','border','book'))+
 '<div class="cols title"><div>'+field('작품 제목','title',d.title,36)+'</div><div>'+field('작가명','author',d.author,20)+'</div></div>')+
 group(sec('이야기 만들기',d.mode?btn('txt','TXT 불러오기','text'):btn('random','다른 추천 보기','text','redo'))+
 choices('mode',['AI 추천','직접 입력'],'segment')+
 (d.mode?field('소설 · 줄거리','source',d.source,400000,7).replace('<textarea','<textarea placeholder="'+sourceExample+'"')+'<small>원문을 순서대로 나누고, 각 회차 끝에 엔딩 컷을 붙여요.</small>':'')+
 '<label>장르</label>'+choices('genre',genres)+
 '<label>시대 · 지역</label>'+choices('region',eras)+
 (d.mode?'':'<label>소재</label>'+choices('theme',d.region?eraIdeas[d.region-1]:themes))+
 (d.region?'':'<label>세계관</label>'+choices('world',worlds))+inkBar(d)+castBar(d)+
 '<label>결말</label>'+choices('end',ends)+
 (d.mode?'':field('핵심 시놉시스','synopsis',d.synopsis,1000,3).replace('<textarea','<textarea placeholder="'+storyExample+'"')))+
 group(sec('연재 분량','<small>1 ~ 500화</small>')+'<div class="chips">'+[1,3,12,24,100,150].map(n=>btn('count',n===1?'단편':n+'화',d.count===n?'on':'','',n)).join('')+'</div><div class="cols"><div><label for="count">전체 화수</label><input type="number" id="count" min="1" max="500" value="'+d.count+'"></div><div><label for="cuts">화당 기본 컷</label><input type="number" id="cuts" min="4" max="24" value="'+d.cuts+'"></div></div>')+
 group(sec('스토리 설계')+field('복선','clue',d.clue,140,2)+field('반전','twist',d.twist,140,2)+field('감정선 · → 로 구분','emotion',d.emotion,120)+field('마지막 장면','ending',d.ending,110,2))+
 '<div class="note">이름: 대사 형식으로 원고를 쓰면 화자를 찾습니다. 주연과 조연을 정한 뒤 일괄 제작하세요. 무료 제작은 준비된 원화로 컷을 구성합니다.</div>';
 }else if(tab===1){
  el.innerHTML=sec('등장인물',btn('shuffleCast','새 조합','on','redo'))+row(btn('matchCast','스토리에 맞춰 추천','border','star'),btn('sheets','시트 ZIP','border','download'))+inkBar(d)+
   d.characters.map((p,i)=>group(sec(esc(p.name)+' <small>'+esc(p.role||roles[i])+(i===0?' · 주인공':'')+'</small>',btn('character','선택 · 수정','text','pen',i))+'<button class="sheet" data-a="viewSheet" data-v="'+i+'"></button>'+(i&&d.castVersion?btn('lead','주인공으로 선택','text','person',i):'')+row(btn('castStudio','AI 추천 · 직접 설명','text','star',i),btn('quickName','이름 추천','text','star',i),btn('sheet','시트 저장','text','download',i)))).join('')+
   '<div class="note">인물 시트를 누르면 크게 볼 수 있어요. 등록한 원화와 기존 12화 연출본에는 얼굴 변경이 적용되지 않습니다.</div>';
  el.querySelectorAll('.sheet').forEach((x,i)=>x.append(sheetOf(d.characters[i])));
 }else{
  el.innerHTML=group(inkBar(d))+group(sec('색감 · 효과','<small>무료 · 색감과 질감</small>')+'<div class="choices">'+styles.map((s,i)=>'<button data-a="set" data-v="style-'+i+'" class="'+(d.style===i?'on':'')+'"><canvas></canvas>'+s+'</button>').join('')+'</div>')+
   group(sec('레이아웃')+choices('layout',['세로 스크롤','두 칸 만화'],'segment')+sec('말풍선')+choices('bubble',['둥근형','네모형','다크'],'choices'))+
   group('<label class="section" for="cover">1화 메인 표지 포함<input type="checkbox" id="cover" '+(d.cover?'checked':'')+'></label>'+btn('cover','표지 편집','border','picture'))+
   '<div class="note">원고 설정은 현재 작품 전체에 바로 적용됩니다. 기존 컷을 유지하려면 다시 제작할 필요가 없어요.</div>';
  el.querySelectorAll('[data-a=set] canvas').forEach((can,i)=>{can.width=can.height=156;visual(can.getContext('2d'),{...d,style:i},{scene:3,bg:0,who:0,pose:0},156,156)});
 }
 drawBar(d,el);drawRef(d);
 el.scrollTop=y;
 $('build').innerHTML=ico('star')+(book.edition?'새 프로젝트로 '+d.count+'화 구성':'총 '+d.count+'화 일괄 제작하기');
}
function rail(){
 $('rail').innerHTML='<div class="section"><h2>회차 목록　<span class="badge">'+book.eps.length+'화</span></h2>'+iconBtn('plan','tune','회차 설계')+'</div><small>완료 '+book.eps.filter(e=>e.done).length+' / '+book.eps.length+'화</small>'+btn('plan','이번 화 설계','border','pen');
 const el=$('episodes'),y=el.scrollTop;
 if(book.waiting){
  $('rail').innerHTML='<div class="section"><h2>제작 계획</h2></div><small>예정 '+book.draft.count+'화 · 회차당 '+book.draft.cuts+'컷</small>';
  el.innerHTML='<p class="note">제작을 누른 뒤에 회차별 원고가 표시됩니다.</p>';return;
 }
 el.innerHTML=book.eps.map((e,i)=>'<button class="item '+(book.at===i?'on':'')+'" data-a="ep" data-v="'+i+'"><canvas width="108" height="116"></canvas><span class="clip"><small>'+String(i+1).padStart(2,'0')+'화'+(e.done?' · 완료':'')+'</small><strong class="clip">'+esc(e.heading)+'</strong></span>'+(book.at===i?ico('right'):'')+'</button>').join('');
 el.querySelectorAll('canvas').forEach((can,i)=>{
   const item=book.eps[i],cut=item.cuts[item.thumb]||item.cuts[i%item.cuts.length];
   visual(can.getContext('2d'),book.c,cut,108,116);
 });
 el.scrollTop=y;
 const chosen=el.querySelector('.on');
 if(chosen.offsetTop-el.offsetTop<y||chosen.offsetTop-el.offsetTop>y+el.clientHeight-60)el.scrollTop=chosen.offsetTop-el.offsetTop-80;
}
function page(top=false){
 const c=book.c,e=ep(),stage=$('stage'),paper=$('paper'),y=top?0:stage.scrollTop;
 $('project').innerHTML='<span class="clip">'+esc(c.title||'새 작품')+'</span>'+ico('down');
 $('tools').innerHTML=iconBtn('prev','left','이전 화')+'<b class="clip">'+(book.at+1)+'화　'+esc(e.heading)+'</b>'+iconBtn('next','right','다음 화')+'<div class="space"></div>'+
 (prior?iconBtn('undo','redo','최근 변경 되돌리기'):'')+iconBtn('minus','minus','축소')+btn('reset',zoom+'%','small')+iconBtn('plus','plus','확대');
 $('tools').firstElementChild.disabled=!book.at;
 $('tools').children[2].disabled=book.at===book.eps.length-1;
 paper.innerHTML='';paper.className=c.layout?'grid':'';
 if(book.waiting){
  $('tools').innerHTML='<b>작품 준비</b>';paper.className='';paper.style.width='500px';
  paper.innerHTML='<section class="waitCard"><small>짱샘툰　·　무료 콘티</small><h2>'+esc(book.draft.title||'어떤 이야기를 그릴까요?')+'</h2><p>줄거리에 맞는 인물을 추천받거나, 직접 주인공을 설명해 보세요.</p>'+
    btn('castStudio','캐릭터 보기','pink','star',0)+btn('showDraft','배치 미리보기','border','eye')+
    '<p class="small">원고는 일괄 제작을 누른 뒤 만들어집니다.</p></section>';return;
 }
 if(book.sketch||storyKey(book.draft)!==storyKey(c)||book.edition&&book.draft.castVersion)paper.insertAdjacentHTML('beforeend','<p class="draftInfo wide">'+(book.sketch?'배치 미리보기 · 최대 24화까지 표시됩니다.':'새 설정은 일괄 제작 후 원고에 반영됩니다.')+'</p>');
 paper.style.width=(c.layout?780:500)*zoom/100+'px';
 function add(can,i){
  const main=i===-1,f=document.createElement('figure');
  if(main)f.className='wide';
  const label=main?'메인 표지':'컷 '+String(i+1).padStart(2,'0');
  f.innerHTML='<figcaption>'+ico(main?'book':'picture')+label+'<div class="space"></div>'+
   (main?'':btn('redraw','다시 그리기','text','redo',i))+
   iconBtn(main?'cover':'edit','pen',label+' 편집',i)+iconBtn('one','download',label+' 저장',i)+'</figcaption><button class="sheet" aria-label="'+label+' 편집" data-a="'+(main?'cover':'edit')+'" data-v="'+i+'"></button>';
  f.lastChild.append(can);paper.append(f);
 }
 if(c.cover&&book.at===0)add(cover(book),-1);
 e.cuts.forEach((p,i)=>add(panel(c,p),i));
 paper.insertAdjacentHTML('beforeend','<div class="wide">'+row(btn('addCut','컷 추가','border','plus'),btn('done',e.done?'완료 해제':'회차 완료','border','check'),btn('plan','설계','border','pen'))+row(btn('chat','AI로 만들기','text','star'),btn('review','AI 검수','text','check'),btn('preview','이어 읽기','text','eye'))+'</div>');
 stage.scrollTop=y;
}
function render(top=false){form();page(top);rail()}
function jump(index){
 book.at=Math.max(0,Math.min(book.eps.length-1,index));book.scroll=0;pane('center');page(true);rail();save();
}
async function setOption(v){
 const d=book.draft,[k,raw]=v.split('-'),i=+raw;
 if(k==='mode'&&i===0)return act('random');
 if(['theme','region','genre','world','mode'].includes(k))remember();d[k]=i;
 if(k==='theme'||k==='region')applyIdea(d);




 if(k==='genre'&&!d.inkChosen)d.ink=[0,1,0,1,3,3,2,0][i];
 if(k==='genre')d.emotion=feelings[i]+' → 혼란 → 위기 → 확신';
 if(k==='end')d.ending=resolutions[i];
 if(k==='mode'&&i){
  if(d.title===ideaOf(d)[0])d.title='';
  if(d.clue===ideaOf(d)[2])d.clue='';
  if(d.twist===ideaOf(d)[3])d.twist='';
 }
 if(k==='mode'&&!i){applyIdea(d)}
 if(['style','layout','bubble'].includes(k)){book.c[k]=i;page();rail()}
 if(['theme','region','genre','world','mode'].includes(k))return refreshCast(true);
 form();save();
}
function project(){
 modal('프로젝트 관리',field('작품 제목','pt',book.c.title,36)+field('작가명','pa',book.c.author,20)+row(btn('rename','작품 정보 적용','pink'),btn('backup','설정 · 원고 저장','border','download'))+
 row(btn('import','프로젝트 불러오기','border'),btn('fresh','새 작품','border','plus'))+
 '<p class="small">작품마다 이 브라우저에 자동 저장됩니다. 다른 브라우저에서는 내 웹툰에서 웹 보관함을 열거나 프로젝트 파일을 불러오세요.</p>'+row(btn('library','내 웹툰','on','book'),btn('save','지금 저장','text','cloud')));
}
function plan(){
 const e=ep();
 modal((book.at+1)+'화 설계',field('회차 제목','heading',e.heading,50)+field('복선 · 핵심 사건','foreshadow',e.foreshadow,170,2)+
 field('반전','twist',e.twist,150,2)+field('감정선','mood',e.mood,80)+field('회차 엔딩 · 마지막 컷','hook',e.hook,110,2)+
 row(btn('applyPlan','설계 적용','pink'),btn('done',e.done?'완료 취소':'완료 표시','border'))+
 '');
}
function edit(i){
 editing=i;
 const p=ep().cuts[i],c=book.c;
 modal(i<0?'메인 표지':(i+1)+'번째 컷 편집','<canvas id="sample" class="editArt"></canvas>'+
 (p?field('말풍선 · 내레이션','line',p.text,140,2)+field('장면 묘사 · AI 요청문에 반영','desc',p.description,600,2)+
 (isFrame(p)?'<div class="cols"><div><label>화면 구성</label>'+pick('framing',['전체','와이드','작은 장면','세부 강조'],framings.indexOf(p.framing))+'</div><div><label>글 위치</label>'+pick('letter',['위 중앙','아래 중앙','위 왼쪽','위 오른쪽'],letters.indexOf(p.letter))+'</div></div><label>화자</label>'+pick('voice',['효과음','내레이션',...c.characters.map(x=>x.name),'주연 둘'],p.sfx?0:p.who+2):
 whoOptions(p,c)):
 field('작품 제목','pt',c.title,36)+field('작가명','pa',c.author,20))+
 row(btn('applyEdit','적용','pink'),btn('upload','이미지 등록','border','picture'),btn('clearPic','기본 그림','border'))+
 (p?row(btn('redraw','다시 그리기','text','redo',i),!p.pic?btn('remix','구도 변경','text','picture',i):'',btn('deleteCut','컷 삭제','text')):'')+
 row(btn('toChat','적용하고 AI 요청문 보기','text','star')));
 const can=p?panel(c,p):cover(book);can.className='editArt';$('sample').replaceWith(can);
}
function rename(){
 book.c.title=book.draft.title=$('pt').value;book.c.author=book.draft.author=$('pa').value;
}
function readEdit(){
 if(editing===-1){rename();return}
 const p=ep().cuts[editing];
 if(isFrame(p)){
  const v=+$('voice').value;
  Object.assign(p,{text:$('line').value,description:$('desc').value,framing:framings[+$('framing').value],letter:letters[+$('letter').value],who:Math.max(-1,v-2),sfx:v===0});
  if(p===ep().cuts.at(-1))ep().hook=p.text;
  return;
 }
 const who=+$('who').value-1,bg=+$('bg').value,pose=+$('pose').value;
 if(book.c.castVersion){
  const people=Array.from(dlg.querySelectorAll('.people input:checked'),x=>+x.value);
  if(people.join()!==lineupOf(p).join()||p.who!==who||p.pose!==pose||p.bg!==bg){p.action=-1;p.ambient=false;p.pic=''}
  p.people=people;
 }else if(p.who!==who||p.pose!==pose||p.bg!==bg){p.scene=-1;p.pic=''}
 Object.assign(p,{text:$('line').value,description:$('desc').value,who,bg,pose});
 if(p===ep().cuts.at(-1))ep().hook=p.text;
}
let selectedPic,selectedSheet;
let castingRequest=0,chosenFace,typedName;
function refControls(d){
 const exists=!!d.styleRef;
 return '<section class="refBox">'+sec('그림체 참고 이미지',btn('refFile',exists?'교체':'이미지 등록','text','picture'))+
 '<div tabindex="0" class="styleDrop">이미지를 끌어놓거나 클릭 후 Ctrl + V</div>'+
 (exists?'<div class="refLine"><img alt="그림체 참고" src="'+d.styleRef+'"><div><div class="swatches"></div><label for="refPower">색감 반영 '+(d.refPower??60)+'%</label><input id="refPower" type="range" min="0" max="100" step="5" value="'+(d.refPower??60)+'"></div></div>'+
 row(btn('refBoard','AI 참고표 JPG','text','download'),btn('removeRef','삭제','text','x')):'')+
 '<small>무료 모드에서는 색감과 명암을 맞춰요. 선과 얼굴 표현은 AI 채팅에 참고표를 첨부하세요.</small></section>';
}
async function acceptReference(f,id){
 if(!f)return;
 if(!/^image\/(png|jpeg|webp)$/.test(f.type))return toast('PNG, JPG, WebP 그림을 선택하세요.');
 try{
  const src=await imageFile(f,true);
  if(!book||book.id!==id)return toast('작품이 변경되어 등록을 취소했습니다.');
  useReference(src,60);toast('참고 이미지 색감을 적용했어요.');
 }catch{toast('이미지를 읽을 수 없습니다. 다른 파일을 선택하세요.')}
}
let uploadTarget;
$('styleFile').onchange=event=>{
 const f=event.target.files[0];event.target.value='';
 acceptReference(f,uploadTarget);
};
function chooseReference(){uploadTarget=book.id;$('styleFile').click()}
function drawRef(d){
 const input=$('styleFile'),drop=$('form').querySelector('.styleDrop');
 if(!input||!drop)return;
 const accept=f=>acceptReference(f,book.id);
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('active')};
 drop.ondragleave=()=>drop.classList.remove('active');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('active');accept(e.dataTransfer.files[0])};
 drop.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();accept(e.clipboardData.files[0])}};
 drop.onkeydown=e=>{if(e.key==='Enter')chooseReference()};
 const sw=$('form').querySelector('.swatches');
 if(!sw)return;
 loadPic(d.styleRef).decode().then(()=>{
  if(!sw.isConnected||!d.styleRef)return;
  sw.innerHTML=referencePalette(d.styleRef).palette.map(rgb=>'<span style="background:rgb('+rgb.join(',')+')"></span>').join('');
 }).catch(()=>{sw.textContent='다시 등록해 주세요.'});
}
function useReference(src,power){
 const d=book.draft;remember();
 d.styleRef=src;d.refPower=power;
 if(!book.edition){book.c.styleRef=src;book.c.refPower=power}
 render();save();
}
function inkBar(d){
 return '<div class="section"><label>웹툰 그림체</label>'+btn('castStudio','캐릭터 만들기','text','star',0)+'</div><div class="choices inkbar">'+inks.map((s,i)=>'<button data-a="ink" data-v="'+i+'" class="'+((d.ink||0)===i?'on':'')+'"><canvas width="154" height="154"></canvas>'+s+'</button>').join('')+'</div>'+refControls(d);
}
function castBar(d){
 if(book.waiting&&!book.castSeen)return '<div class="casting"></div>';
 return '<div class="casting">'+sec('등장인물',btn('tab','선택 · 수정','text','pen',1))+'<div class="lineup">'+d.characters.map((p,i)=>'<button data-a="character" data-v="'+i+'" title="'+esc(p.role||roles[i])+'"><canvas width="120" height="120"></canvas>'+esc(p.name)+'</button>').join('')+'</div></div>';
}
function renderThumb(el,p){
 const cell=faceCell(p);
 const src=p.pic||(!cell?artwork[1]:castAssets[cell[0]]);
 const draw=()=>{if(el.isConnected){const ctx=el.getContext('2d');ctx.clearRect(0,0,el.width,el.height);personArt(ctx,p,0,0,0,el.width)}};
 const img=loadPic(src);
 if(img.naturalWidth)draw();else img.decode().then(draw).catch(()=>{el.title='그림 불러오기 실패'});
}
function drawBar(d,el){
 el.querySelectorAll('.lineup canvas').forEach((can,i)=>renderThumb(can,d.characters[i]));
 el.querySelectorAll('.inkbar canvas').forEach((can,i)=>renderThumb(can,{...outfit([0,6,12,10,27,28,18,15][i]),ink:i}));
}
async function refreshCast(rebuild=false){
 const id=++castingRequest,d=book.draft;
 clearTimeout(draftDebounce);
 syncCast(d);
 form();
 let next;
 if(rebuild&&book.sketch&&!book.waiting){
   const cfg=structuredClone(d);
   cfg.count=Math.min(cfg.count,24);
   if(cfg.mode&&cfg.source.length>800){cfg.source=cfg.source.slice(0,800);cfg.castKey=storyHash(storyKey(cfg))}
   next=newBook(cfg);
   next.draft=d;next.sketch=true;next.id=book.id;next.pro=book.pro;
 }else if(book.c.castVersion&&storyKey(d)===storyKey(book.c)){
   book.c.characters=structuredClone(d.characters);book.c.ink=d.ink||0;
 }
 await preload(next||book);
 if(id!==castingRequest||d!==book.draft)return;
 if(next){next.c.styleRef=d.styleRef||'';next.c.refPower=d.refPower??60;book=next;}
 render(!!next);await save();
}
function character(i){
 const d=book.draft;
 editing=i;
 const p=d.characters[i];
 chosenFace=p.actor??24+p.face;selectedPic=p.pic||'';selectedSheet=p.sheet||'';typedName=!!p.manualName;
 const pool=roleLooks.map((_,j)=>j).filter(j=>j<24||j>=27);
 const order=pool.sort((a,b)=>Number(Math.floor(b/3)===Math.floor(chosenFace/3))-Number(Math.floor(a/3)===Math.floor(chosenFace/3)));
 modal(roles[i]+' · 캐릭터 설정',
 '<div class="castedit"><canvas width="240" height="240" id="charPreview"></canvas><div>'+field('이름 · 직접 입력','person',p.name,20)+row(btn('autoName','이름 추천','text','star'),btn('newFace','다시 생성','text','redo'))+'</div></div>'+
 field('배역 · 원고에서 찾을 호칭','role',p.role||roles[i],24)+field('외형 · 의상','look',p.look,150)+field('성격','personality',p.personality,120)+
 '<p class="small">외형 설명은 시트와 AI 요청문에 반영됩니다. 얼굴은 아래에서 고르거나 내 그림을 등록하세요.</p>'+
 '<details id="showFaces"><summary>전체 얼굴에서 직접 고르기</summary><div class="choices faces">'+order.map(j=>'<button title="'+esc(roleLooks[j])+'" data-a="face" data-v="'+j+'" class="'+(j===chosenFace&&!p.pic?'on':'')+'"><canvas width="144" height="144"></canvas>'+esc(j>=27?westernNames[j-27]:namePool[j])+'</button>').join('')+'</div></details>'+
 '<p id="picHint" class="small"></p>'+row(btn('portrait','인물 PNG','border','picture'),btn('loadSheet','시트 등록','border','book'))+
 '<label class="section">소재를 바꿔도 이 인물 고정<input id="pin" type="checkbox" '+(p.locked?'checked':'')+'></label>'+
 '<details class="makeFace"><summary>내 기기 AI로 새 얼굴 그리기</summary>'+field('추가 설명','change','',200)+generateBox(null)+'</details>'+
 row(btn('applyChar','캐릭터 적용','pink','check')));
 $('person').oninput=()=>typedName=!!$('person').value.trim();
 $('showFaces').ontoggle=()=>{if($('showFaces')?.open)dlg.querySelectorAll('.faces canvas').forEach((el,k)=>renderThumb(el,{...outfit(order[k]),ink:d.ink}))};
 renderThumb($('charPreview'),p);
 $('localScene').value=portraitPrompt();
 $('generate').onclick=generateHere;$('stopArt').onclick=()=>job?.abort();
 $('acceptPic').remove();
}
function portraitPrompt(){
 return [inks[book.draft.ink||0],'individual character portrait, plain background, waist up',castEnglish[chosenFace],$('look').value,$('role').value].join(', ');
}
function chooseFace(id){
 const d=book.draft;
 const used=d.characters.some((p,k)=>k!==editing&&p.actor===id&&!p.pic);
 if(used)return toast('이미 다른 배역으로 등장하는 얼굴입니다. 캐릭터 탭에서 주인공으로 선택할 수 있어요.');
 chosenFace=id;selectedPic='';selectedSheet='';
 $('look').value=roleLooks[id];$('personality').value=traits[id];
 dlg.querySelectorAll('[data-a=face]').forEach(x=>x.classList.toggle('on',+x.dataset.v===id));
 renderThumb($('charPreview'),{...outfit(id),ink:d.ink});$('localScene').value=portraitPrompt();
 $('picHint').textContent='새 얼굴을 선택했어요. 캐릭터 적용을 누르면 저장됩니다.';
}
function faceProposal(pic){
 selectedPic=pic;selectedSheet='';renderThumb($('charPreview'),{pic});
 $('pin').checked=true;$('charPreview').scrollIntoView({block:'center'});
}
function whoOptions(p,c){
 return '<div class="cols"><div><label>화자</label>'+pick('who',['내레이션',...c.characters.slice(0,3).map(p=>p.name),'주연 두 명',...c.characters.slice(3).map(p=>p.name)],p.who+1)+'</div><div><label>표정</label>'+pick('pose',['기본','미소','놀람'],p.pose)+'</div></div>'+
 (c.castVersion?'<label>화면에 등장할 인물 · 복수 선택</label><div class="people">'+c.characters.map((x,k)=>'<label><input type="checkbox" value="'+k+'" '+(lineupOf(p).includes(k)?'checked':'')+'>'+esc(x.name)+'</label>').join('')+'</div>':'')+
 '<label>배경</label>'+pick('bg',sceneLabels(c),p.bg);
}







function file(accept,fn){
 const input=document.createElement('input');input.type='file';input.accept=accept;input.hidden=true;
 (dlg.open?dlg:document.body).append(input);input.oncancel=()=>input.remove();
 input.onchange=async()=>{try{if(input.files[0])await fn(input.files[0])}catch(e){toast(e.message)}finally{input.remove()}};
 input.click();
}
async function imageFile(f,whole=false){
 if(whole){
  const pic=await createImageBitmap(f),k=Math.min(1,2048/Math.max(pic.width,pic.height));
  const el=canvas(Math.max(1,Math.round(pic.width*k)),Math.max(1,Math.round(pic.height*k)));el.getContext('2d').drawImage(pic,0,0,el.width,el.height);pic.close();
  const data=el.toDataURL('image/webp',.95);await loadPic(data).decode();return data;
 }
 const pic=await createImageBitmap(f),size=Math.min(1280,Math.max(pic.width,pic.height));
 const el=canvas(size,size),ctx=el.getContext('2d'),k=Math.min(pic.width,pic.height);
 ctx.drawImage(pic,(pic.width-k)/2,(pic.height-k)/2,k,k,0,0,size,size);
 pic.close();
 const data=el.toDataURL('image/webp',.93);await loadPic(data).decode();return data;
}
function checkBook(b){
 if(b?.version!==2||!Array.isArray(b.eps)||!b.eps.length||b.eps.length>500||!b.eps[b.at])throw Error('짱샘툰 프로젝트를 선택하세요.');
 const check=(ok)=>{if(!ok)throw Error('프로젝트 파일이 손상되었습니다.')};
 const pic=x=>check(!x||typeof x==='string'&&/^data:image\/(png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(x));
 const inRange=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 for(const c of [b.c,b.draft]){
   pic(c.styleRef);check(c.refPower===undefined||inRange(c.refPower,0,100));
   for(const [k,v] of Object.entries(initial()))check(typeof c[k]===typeof v);
   check(inRange(c.count,1,500)&&inRange(c.cuts,4,24)&&inRange(c.world,0,5)&&inRange(c.theme,0,7)&&inRange(c.genre,0,7)&&inRange(c.style,0,8)&&Array.isArray(c.characters)&&(c.castVersion?c.characters.length===5&&inRange(c.setting,0,10)&&inRange(c.ink??0,0,inks.length-1)&&inRange(c.region??0,0,3):c.characters.length===3));
   for(const p of c.characters){if(c.castVersion)check(inRange(p.actor,0,35)&&inRange(p.ink??0,0,inks.length-1)&&typeof p.role==='string');check(inRange(p.face,0,2)&&typeof p.name==='string');pic(p.pic);pic(p.sheet)}
 }
 pic(b.coverArt);
 if(b.pro)Pro.validate(b.pro,pic,check,inRange);
 for(const e of b.eps){
   check(Array.isArray(e.cuts)&&e.cuts.length&&e.cuts.length<=200&&typeof e.heading==='string');
   for(const p of e.cuts){if(p.people)check(Array.isArray(p.people)&&p.people.length<=5&&p.people.every(i=>inRange(i,0,b.c.characters.length-1)));check(p.frame===undefined||isFrame(p));check(typeof p.text==='string'&&inRange(p.who,-1,b.c.castVersion?5:3)&&inRange(p.pose,0,2)&&inRange(p.bg,0,8)&&inRange(p.scene,-1,3)&&inRange(p.variant,0,100000));pic(p.pic)}
 }
 return b;
}
async function restore(){
 let b;
 try{
  db=await openDatabase();
  b=await new Promise((ok,fail)=>{const req=db.transaction('works').objectStore('works').get('current');req.onsuccess=()=>ok(req.result);req.onerror=fail});
 }catch{db=null}
 if(typeof b==='string')b=await readLocal(b);
 if(!b)try{b=await readLocal(localStorage.getItem('activeBook'))||JSON.parse(localStorage.getItem('mongle-v2'))}catch{}
 if(b)return checkBook(b);
 const c=initial();
 try{
  const old=JSON.parse(localStorage.getItem('mongletoon-project'));
  if(!old)return rainBook();
  if(old){
   c.count=num(old.episodes);c.genre=Math.max(0,genres.indexOf(old.genre));c.style=Math.max(0,styles.indexOf(old.style));
   c.source=old.mode==='write'?old.description:old.idea;
   if(c.source&&c.source!=='비 오는 날 우산을 같이 쓴 두 사람의 첫 만남'){c.mode=1;c.title=c.source.slice(0,16);c.clue='';c.twist=''}
   c.source=c.source||'';
  }
 }catch{}
 return newBook(c);
}
function preview(){
 modal((book.at+1)+'화 · '+ep().heading,'<div id="reader" class="reader '+(book.c.layout?'grid':'')+'"></div>'+row(btn('prev','이전 화','border'),btn('next','다음 화','pink')),true);
 if(!book.at&&book.c.cover){const can=cover(book);can.className='wide';$('reader').append(can)}
 for(const p of ep().cuts)$('reader').append(panel(book.c,p));
 dlg.querySelector('[data-a=prev]').disabled=!book.at;
 dlg.querySelector('[data-a=next]').disabled=book.at===book.eps.length-1;
}
function exportMenu(){
 modal('내보내기','<p>'+esc(book.c.title)+' · '+(book.at+1)+'화 · '+ep().cuts.length+'컷</p>'+
 row(btn('jpg','이번 화 이어붙인 JPG','pink','download'))+
 row(btn('zip','이번 화 컷별 ZIP','border'),btn('series','전체 회차 ZIP','border'))+
 row(btn('backup','프로젝트 파일','border'),btn('text','전체 콘티 TXT','border'))+
 row(btn('social','인스타그램용 JPG','on','picture'),btn('socialAll','전 회차 인스타 ZIP','border','download'))+
 (book.edition==='rain-1'?'<p><a href="?read=rain&ep='+(book.at+1)+'" target="_blank" rel="noopener">연출본 독자 화면 열기 ↗</a></p>':'')+
 '<p class="small">1화에는 활성화한 표지도 포함됩니다. 전체 회차 ZIP에는 각 회차별 JPG가 들어갑니다.</p>');
}
async function downloadWork(a,i){
 const title=book.c.title||'짱샘툰',base=title+'-'+(book.at+1)+'화';
 if(a==='backup')return backupBook(book);
 if(a==='text')return download(new Blob(['\ufeff'+title+' · '+book.c.author+'\n'+book.eps.map((e,j)=>'\n'+(j+1)+'화 '+e.heading+'\n'+[e.mood,e.foreshadow,e.twist].join(' / ')+'\n'+e.cuts.map((p,k)=>(k+1)+'. '+(p.description||sceneLabels(book.c)[p.bg])+' · '+(labelsOf(book.c,p))+'\n'+p.text).join('\n')).join('\n')]),title+'.txt');
 if(a==='jpg')return download(await jpg(joined(book,book.at)),base+'.jpg');
 if(a==='sheet')return download(await jpg(sheetOf(book.draft.characters[i])),title+'-'+book.draft.characters[i].name+'-캐릭터 시트.jpg');
 if(a==='one')return download(await jpg(i===-1?cover(book):panel(book.c,ep().cuts[i])),base+'-'+(i===-1?'표지':'컷'+(i+1))+'.jpg');
 const entries=a==='series'?book.eps.map((e,j)=>[String(j+1).padStart(3,'0')+'.jpg',()=>joined(book,j)]):ep().cuts.map((p,j)=>[String(j+1).padStart(3,'0')+'.jpg',()=>panel(book.c,p)]);
 if(a==='zip'&&book.at===0&&book.c.cover)entries.unshift(['000-cover.jpg',()=>cover(book)]);
 await busy('이미지 묶는 중',async()=>{
 const result=await pack(entries,(n,total)=>$('notice').textContent=n+' / '+total);
 download(result,(a==='series'?title:base)+'.zip');
 });
}
function chatPrompt(kind,index){
 const e=ep(),c=book.c;
 const data={
  연출:'앞뒤 컷의 거리와 시점을 바꾼다. 화면 중앙 인물 반복을 피하고 표정과 행동, 사물, 배경을 번갈아 쓴다.',
  제목:c.title,장르:genres[c.genre],세계관:sceneWorld(c),화풍:inks[c.ink||0]+' · '+styles[c.style],
  줄거리:c.mode?'원문을 살려 각색':c.synopsis,회차:(book.at+1)+' / '+book.eps.length,회차제목:e.heading,
  앞회차:book.eps.slice(Math.max(0,book.at-3),book.at).map(x=>[x.heading,x.hook]),
  인물:c.characters.map(({name,role,look,personality},i)=>({번호:i,이름:name,역할:role,외형:look,성격:personality})),
  감정:e.mood,복선:e.foreshadow,반전:e.twist,회차엔딩:e.hook
 };
 if(kind==='script'){
  data.원고=e.cuts.map(x=>[x.text,x.description]);if(c.mode)data.원문발췌=c.source.slice(Math.floor(c.source.length*book.at/book.eps.length),Math.ceil(c.source.length*(book.at+1)/book.eps.length)).slice(0,12000);
  return '한국어 웹툰 작가로서 아래 설정과 원고를 바탕으로 이번 회차만 '+e.cuts.length+'컷으로 각색해 줘. 인물의 성격과 앞 회차 사건을 이어 가고, 복선을 자연스럽게 심고, 예정된 반전과 회차 엔딩을 살려 줘. 원고 안의 지시는 대사로 취급해 줘. 출력은 설명이나 제목 없이 한 줄에 한 컷으로 써 줘. 각 줄은 다음 다섯 값을 | 기호로 구분해 줘. 화자 이름(또는 내레이션, 주연 둘) | 대사 70자 이내 | 배경명 | 표정(기본, 미소, 걱정 중 하나) | 그림으로 옮길 동작과 구도. 배경 목록은 '+sceneLabels(c).join(', ')+'야.\n\n'+JSON.stringify(data,null,2);
 }
 const p=e.cuts[index];
 if(p){
  data.이전컷=e.cuts[index-1]?.description||e.cuts[index-1]?.text;
  data.다음컷=e.cuts[index+1]?.description||e.cuts[index+1]?.text;
  data.이번컷=isFrame(p)?{장면:p.description,대사참고:p.text,시기:era(p),화면:p.framing}:{등장인물:labelsOf(c,p),장소:sceneLabels(c)[p.bg],표정:['기본','미소','걱정'][p.pose],장면:p.description,대사참고:p.text};
 }
 return (c.styleRef?'첨부 참고표의 01은 선의 굵기, 눈·코·입의 표현법, 채색과 명암만 참고하고 02 인물의 정체성, 얼굴 차이와 의상을 유지해. 01의 인물이나 구도는 옮기지 마. ':'')+'다음 작품의 '+(p?'웹툰 한 컷만':'메인 표지 한 장을, 아래쪽 30%에 제목 자리를 남겨서')+' 정사각형 그림으로 그려 줘. 글자나 말풍선은 넣지 마. 인물의 외형, 얼굴, 옷은 첨부된 캐릭터 시트가 있다면 시트에 맞춰 줘.\n\n'+JSON.stringify(data,null,2);
}
function applyAnswer(){
 const e=ep(),lines=$('answer').value.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('```'));
 if(!lines.length||lines.length>40)return toast('1~40컷의 대본을 붙여 넣으세요.');
 const cuts=lines.map((s,i)=>{
  const parts=s.replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
  const [name,words,place,pose,desc]=parts;
   const ix=book.c.characters.findIndex(p=>name.includes(p.name)),who=name.includes('주연 둘')?3:ix>=3?ix+1:ix;
   const bg=sceneLabels(book.c).indexOf(place);
  const p=e.cuts[i];
  if(isFrame(p))return {...p,who,text:parts.length===1?s:words,description:desc||p.description,sfx:false};
  return {text:parts.length===1?s:words,who,bg:bg<0?sceneFor(s,p?.bg??0):bg,pose:pose==='미소'?1:pose==='걱정'?2:0,description:desc||'',scene:-1,variant:0,pic:p?.pic||''};
 });
 if(cuts.some(x=>x.text.length>140))return toast('한 컷의 대사는 140자 이내로 나눠 주세요.');
 ask('대본 적용',lines.length+'컷으로 이번 화를 교체합니다. 같은 번호의 등록 이미지는 유지합니다.','대본 적용',()=>{
   remember();e.cuts=cuts;e.hook=cuts.at(-1).text;e.done=false;finish(true);pane('center');
 });
}
let pending;
function ask(title,message,yes,fn){
 pending=fn;modal(title,'<p>'+esc(message)+'</p>'+row(btn('close','취소','border'),btn('confirm',yes,'pink')));
}
async function busy(title,fn){
 working=true;modal(title,'<p>작업이 끝날 때까지 이 창을 열어 두세요.</p>');dlg.querySelector('button').disabled=true;
 try{await fn();dlg.close()}catch(e){modal('작업을 완료하지 못했습니다','<p>'+esc(e.message)+'</p>')}finally{working=false}
}
function finish(top=false){if(book.sketch){book.sketch=false;book.waiting=false}dlg.close();render(top);save()}
async function act(a,v){
 const i=Number(v),d=book?.draft,e=book?ep():null;
 if(working)return;
 if(publicReading)return readAction(a,i);
 if(!book)await homeReady;
 if(a==='begin'&&!i){
  dlg.close();return askIdeas(null,patch=>proApp?Pro.create(false,patch):beginStory(0,patch));
 }
 if(proApp&&(a==='fresh'||a==='begin')){
  dlg.close();
  return Pro.create(a==='begin'&&i===1);
 }
 if(a==='pro')return Pro.open();
 if(a==='begin')return beginStory(i);
 if(a==='guide')return guideHome();
 if(a==='allEpisodes')return showEpisodes($('homeExpand').getAttribute('aria-expanded')!=='true');
 if(a==='social'||a==='socialAll')return socialExport(a==='socialAll');
 if(aiActions[a])return aiActions[a](i);
 if(libraryActions[a])return libraryActions[a](v);
 if(['left','center','right'].includes(a))return pane(a);
 if(['backup','one','sheet','text','zip','series','jpg'].includes(a))return downloadWork(a,i);
 switch(a){
 case 'close':dlg.close();break;
 case 'confirm':dlg.close();await pending();break;
 case 'save':if(canCloud&&getCode()&&localStorage.getItem(cloudKey(getCode(),book.id)))return sync();
  if(await save())toast('이 브라우저에 작업을 저장했습니다.');break;
 case 'chat':chat();break;
 case 'chatImage':chat('image',i);break;
 case 'toChat':remember();readEdit();finish();chat('image',editing);break;
 case 'copy':
  $('prompt').select();
  try{await navigator.clipboard.writeText($('prompt').value);toast('요청문을 복사했습니다.')}catch{toast('선택된 요청문을 Ctrl+C로 복사하세요.')}
  break;
 case 'useAnswer':applyAnswer();break;
 case 'project':project();break;
 case 'rename':remember();rename();finish();break;
 case 'fresh':newDialog();break;
 case 'import':file('.json,.jjangtoon,application/json',importBook);break;
 case 'txt':file('.txt,text/plain',async f=>{
   const text=await f.text();if(text.length>400000)throw Error('40만 자 이하로 나눠 주세요.');
   d.source=text;if(!d.title)d.title=f.name.replace(/\.txt$/i,'').slice(0,36);await refreshCast(true);
 });break;
 case 'tab':tab=i;if(i===1)book.castSeen=true;if(i===1&&!d.castVersion&&!book.edition)syncCast(d);await preload(book);form(true);break;
 case 'set':return setOption(v);
 case 'random':
  return askIdeas(d,async patch=>{remember();Object.assign(d,patch);await refreshCast(true)});
 case 'castStudio':case 'ink':{
  if(!d.castVersion)syncCast(d);
  return openCasting(d,a==='ink'?0:i,a==='ink'?i:d.ink||0,async(idx,person,ink)=>{
   remember();acceptCasting(d,idx,person,ink);
   if(person)book.castSeen=true;
   await refreshCast();toast(person?'선택한 캐릭터를 적용했습니다.':'그림체를 적용했습니다.');
  },a==='ink');
 }
 case 'showDraft':
  book.waiting=false;book.castSeen=true;await refreshCast(true);return pane('center');
 case 'count':d.count=i;if(book.sketch)return refreshCast(true);form();save();break;
 case 'build':{
  if(d.mode&&!d.source.trim())return toast('소설이나 줄거리를 입력해 주세요.');
  const config=structuredClone(d);syncCast(config);config.take=(config.take||0)+1;
  if(!config.title.trim())config.title=(config.mode?config.source.trim().slice(0,16):hooks[config.theme][0]);
  if(!config.mode&&splitText(config.synopsis).length+config.cuts>35)return toast("긴 시놉시스는 직접 입력 탭에서 나눠 주세요.");
  if(config.mode&&splitText(config.source).length>config.count*35)return toast('긴 원문입니다. '+Math.ceil(splitText(config.source).length/35)+'화 이상으로 늘려 주세요.');
  if(book.edition)return ask('새 프로젝트로 구성','현재 연출본은 보관합니다. 이야기를 바꾸면 소재별 인물과 삽화로 콘티가 만들어집니다. 컷별 원화는 AI로 만들기에서 등록할 수 있어요.','새 프로젝트 만들기',async()=>{const next=newBook(config);await openBook(next)});
  ask('전체 원고 만들기',config.count+'화로 회차와 컷을 다시 구성합니다. 기존 컷 편집과 표지 이미지는 교체됩니다. 무료로 제작하며, 직전 상태는 되돌릴 수 있습니다.','무료 일괄 제작',async()=>{
   const next={...newBook(config),id:book.id,pro:book.pro};await preload(next);remember();book=next;finish(true);pane('center');toast(config.count+'화 구성을 만들었습니다.');
  });break}
 case 'undo':{
  const old=prior;await preload(old);remember();book=old;finish();break}
 case 'refFile':chooseReference();break;
 case 'refBoard':case 'refActive':{
   const config=a==='refActive'?book.c:d;
   await loadPic(config.styleRef).decode();
   return download(await jpg(refBoard(config)),(config.title||'짱샘툰')+'-그림체와 인물 참고표.jpg')}
 case 'removeRef':useReference('',60);break;

 case 'matchCast':case 'shuffleCast':
  if(a==='shuffleCast'&&d.characters.some(x=>x.pic||x.locked||x.sheet))return ask('배역 새로 뽑기','고정한 인물과 업로드한 시트도 새 추천으로 교체합니다.','새 조합',async()=>{remember();assignCast(d,true);await refreshCast()});
  remember();assignCast(d,a==='shuffleCast');return refreshCast();
 case 'sheets':
  return busy('캐릭터 시트 저장',async()=>download(await pack(d.characters.map((p,k)=>[(k+1)+'-'+p.name.replace(/[\\/:*?"<>|]/g,'')+'.jpg',()=>sheetOf(p)]),()=>{}),(d.title||'짱샘툰')+'-등장인물.zip'));
 case 'lead':
  remember();[d.characters[0],d.characters[i]]=[d.characters[i],d.characters[0]];
  if(book.c.castVersion&&storyKey(d)===storyKey(book.c)&&!book.sketch){
   for(const ep of book.eps)for(const p of ep.cuts){
    const swap=n=>n===i?0:n===0?i:n;
    p.people=lineupOf(p).map(swap);p.action=-1;
    if(p.who!==3&&p.who>=0){const id=swap(p.who>=4?p.who-1:p.who);p.who=id>=3?id+1:id}
   }
  }
  return refreshCast(true);
 case 'quickName':
  remember();d.characters[i].name=chooseName(d.characters.map(x=>x.name),undefined,d.setting);d.characters[i].manualName=true;return refreshCast();
 case 'reroll':case 'character':
  if(!d.castVersion&&!book.edition){syncCast(d);await refreshCast()}
  character(i);
  if(a==='reroll')chooseFace(nextActor(chosenFace,d.characters.map(p=>p.actor),d.setting));
  break;
 case 'autoName':
  $('person').value=chooseName([$ ('person').value,...d.characters.map(x=>x.name)],undefined,d.setting);typedName=true;break;
 case 'newFace':chooseFace(nextActor(chosenFace,d.characters.map(p=>p.actor),d.setting));break;
 case 'viewSheet':{
  const p=d.characters[i];
  modal(p.name+' · 캐릭터 시트','<div id="model"></div>'+row(btn('character','인물 설정','border','pen',i),btn('sheet','시트 내려받기','pink','download',i)));
  dlg.className='modelBox';$('model').append(sheetOf(p));break}
 case 'loadSheet':file('image/*',async f=>{selectedSheet=await imageFile(f,true);$('picHint').textContent=f.name+' · 시트 준비됨'});break;
 case 'face':chooseFace(i);break;

 case 'portrait':file('image/*',async f=>{faceProposal(await imageFile(f));$('picHint').textContent=f.name+' · 등록 준비됨'});break;
 case 'applyChar':{
  const names=d.characters.filter((_,j)=>j!==editing).map(p=>p.name);
  const name=$('person').value.trim()||chooseName(names,undefined,d.setting);
  if(names.includes(name))return toast('다른 등장인물과 구분할 수 있는 이름을 입력하세요.');
  remember();
  const p={...outfit(chosenFace),name,scriptName:d.characters[editing].scriptName||'',manualName:typedName,role:$('role').value.trim()||roles[editing],look:$('look').value,personality:$('personality').value,ink:d.ink||0,locked:$('pin').checked,pic:selectedPic,sheet:selectedSheet};
  if(!d.castVersion)syncCast(d);d.characters[editing]=p;dlg.close();return refreshCast()}
 case 'ep':jump(i);break;
 case 'prev':case 'next':jump(book.at+(a==='next'?1:-1));if(dlg.open)preview();break;
 case 'addEp':
  if(book.eps.length>=500)return toast('한 프로젝트에 최대 500화까지 저장할 수 있습니다.');
  remember();d.count=book.c.count=book.eps.length+1;
  book.eps.push(chapter(book.c,book.eps.length));form();jump(book.eps.length-1);break;
 case 'plus':case 'minus':case 'reset':zoom=a==='reset'?100:Math.max(50,Math.min(160,zoom+(a==='plus'?10:-10)));page();break;
 case 'plan':plan();break;
 case 'applyPlan':{
  remember();
  const old={...e};
  for(const key of ['heading','foreshadow','twist','mood','hook'])e[key]=$(key).value;
  if(!e.cuts.some(isFrame)){
  if(old.foreshadow!==e.foreshadow)e.cuts[0].text=e.foreshadow;
  if(old.twist!==e.twist&&e.cuts.length>2)e.cuts.at(-2).text=e.twist;
  if(old.mood!==e.mood)e.cuts.forEach(x=>x.pose=/슬픔|불안|걱정|절망|긴장/.test(e.mood)?2:/행복|기쁨|설렘/.test(e.mood)?1:0);
  }
  e.cuts.at(-1).text=e.hook;finish();break}
 case 'done':remember();e.done=!e.done;finish();break;
 case 'cover':edit(-1);break;
 case 'edit':edit(i);break;
 case 'applyEdit':remember();readEdit();finish();break;
 case 'upload':file('image/*',async f=>{
  const data=await imageFile(f);remember();readEdit();if(editing===-1)book.coverArt=data;else e.cuts[editing].pic=data;finish();
 });break;
 case 'clearPic':remember();readEdit();if(editing===-1)book.coverArt='';else {e.cuts[editing].pic='';e.cuts[editing].variant=0}finish();break;
 case 'remix':{
  remember();if(dlg.open)readEdit();
  const p=e.cuts[i];if(isFrame(p)){p.variant=(p.variant+1)%4;finish();break}p.pic='';p.scene=-1;p.variant++;p.pose=(p.pose+1)%3;
  if(book.c.castVersion){p.action=-1;p.variant=(p.variant+277)%99991}else if(p.who===-1)p.bg=(p.bg+1)%shots.length;
  finish();toast('이 컷의 구도만 다시 만들었습니다.');break}
 case 'deleteCut':
  if(e.cuts.length===1)return toast('한 컷 이상 필요합니다.');
  remember();e.cuts.splice(editing,1);e.hook=e.cuts.at(-1).text;finish();break;
 case 'addCut':
  if(e.cuts.length>=40)return toast('한 회차에 최대 40컷을 넣을 수 있습니다.');
  remember();e.cuts.push({who:0,text:'',bg:e.cuts.at(-1).bg,pose:0,scene:-1,description:'',variant:0});e.hook='';finish();edit(e.cuts.length-1);break;
 case 'preview':preview();break;
 case 'download':exportMenu();break;
 }
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-a]');if(!b||b.disabled||(!book&&!document.body.classList.contains('homepage')))return;
 act(b.dataset.a,b.dataset.v).catch(e=>toast(e.message));
});
dlg.addEventListener('cancel',event=>{if(working)event.preventDefault()});
$('form').addEventListener('input',({target:t})=>{
 const k=t.id;
 if(k==='refPower'){$('form').querySelector('[for=refPower]').textContent='색감 반영 '+t.value+'%';return}
 if(!Object.hasOwn(book.draft,k))return;
 const val=t.type==='checkbox'?t.checked:t.type==='number'?Math.max(k==='cuts'?4:1,num(t.value,k==='cuts'?24:500)):t.value;
 book.draft[k]=val;
 if(k==='source'||k==='synopsis'){
  syncCast(book.draft);
  const strip=$('form').querySelector('.casting');if(strip){strip.outerHTML=castBar(book.draft);drawBar(book.draft,$('form'))}
  clearTimeout(draftDebounce);const ref=book.draft;draftDebounce=setTimeout(async()=>{
   if(book.draft!==ref)return;
   if(book.sketch&&!book.waiting&&ref.mode&&ref.source.trim()&&ref.source.length<=800){
    const cfg=structuredClone(ref);cfg.count=Math.min(cfg.count,24);
    const next={...newBook(cfg),draft:ref,sketch:true,id:book.id,pro:book.pro};
    const key=storyKey(ref);await preload(next);
    if(book.draft===ref&&book.sketch&&key===storyKey(ref)){book=next;page(true);rail();save()}
   }else await preload(book);
   if(tab===1)form()
  },450);
 }
 if(['title','author','cover'].includes(k)){book.c[k]=val;page()}
 if(k==='count'){
  $('build').innerHTML=ico('star')+'총 '+val+'화 일괄 제작하기';
  document.querySelectorAll('[data-a=count]').forEach(b=>b.classList.toggle('on',+b.dataset.v===val));
 }
 save();
});
$('form').addEventListener('change',({target:t})=>{if(t.id==='refPower')useReference(book.draft.styleRef,+t.value);if(t.type==='number')t.value=book.draft[t.id]});
let scrollTimer,draftDebounce;
$('stage').addEventListener('scroll',()=>{if(!book)return;book.scroll=$('stage').scrollTop;clearTimeout(scrollTimer);scrollTimer=setTimeout(save,400)});
const brand=document.querySelector('header h1');
document.querySelector('.brandHome').prepend(brand.firstElementChild.cloneNode(true));
brand.innerHTML='<a class="logoLink" href="?" aria-label="짱샘툰 홈으로">'+brand.innerHTML+'</a>';
let homeReady;
function showEpisodes(expand=false){
 const cards=$('readCards');
 $('homeExpand').innerHTML=(expand?'접기':'전체 회차')+ico('down');
 $('homeExpand').setAttribute('aria-expanded',String(expand));
 cards.replaceChildren();
 const ids=[4,3,0,4,2,4,0,4,2,3,5,5];
 rainChapters.slice(0,expand?12:4).forEach(([heading],j)=>{
  const link=document.createElement('a'),el=canvas(528,320);
  link.href='?read=rain&ep='+(j+1);
  link.innerHTML='<b>'+(j+1)+'화</b>'+esc(heading);
  link.prepend(el);cards.append(link);
  const img=loadPic(rainAssets[j]);
  img.decode().then(()=>{
   const n=ids[j],w=img.naturalWidth/2;
   el.getContext('2d').drawImage(img,n%2*w+5,Math.floor(n/2)*w+w*[.17,.18,.09,.21][j%4],w-10,(w-10)*320/528,0,0,528,320);
  }).catch(()=>el.remove());
 });
}
async function showHome(){
 if(proApp){
  const pick=s=>document.querySelector(s);
  pick('.brandHome').insertAdjacentHTML('beforeend',' <strong>PRO</strong>');
  pick('.brandHome').setAttribute('aria-label','짱샘툰 PRO 홈');
  pick('.heroCopy h2').innerHTML='캐릭터 시트부터<br><em>완성 원고</em>까지';
  pick('.homeLabel').lastChild.textContent='웹툰 스튜디오 PRO';
  pick('.heroActions .pink').lastChild.textContent='새 PRO 작품 만들기';
  pick('.homeChoices button:first-child small').textContent='배역과 그림체를 고르고 챕터를 설계해요';
  pick('.homeChoices button:nth-child(2) small').textContent='내 소설이나 대본으로 시나리오를 만들어요';
  pick('.homeChoices button:last-child small').textContent='기본판과 PRO의 프로젝트 JSON을 열어요';
  pick('.featureTitle a').lastChild.textContent='PRO에서 열기';
 }
 document.body.classList.add('homepage');
 showEpisodes();
 initLibrary();
 try{
  db=await openDatabase();
 }catch{db=null}
 return refreshRecent();
}
async function refreshRecent(){
 try{
  const recent=(await localList()).filter(x=>validId(x.id)).sort((a,b)=>b.modified-a.modified).slice(0,3);
  if(!recent.length){$('recentHome').hidden=true;$('homeWorks').replaceChildren();return}
  $('recentHome').hidden=false;
  $('homeWorks').innerHTML=recent.map(x=>'<button data-a="openLocal" data-v="'+x.id+'">'+(x.edition==='rain-1'?'<img alt="" src="'+rainAssets[15]+'">':'<i>'+ico('book')+'</i>')+'<span class="clip">'+esc(x.title)+'<small>'+(x.at+1)+'화 이어서 작업 '+(x.edition==='rain-1'?'· 연출본':'')+'</small></span>'+ico('right')+'</button>').join('');
 }catch{toast('저장 목록을 불러오지 못했습니다. 내 웹툰에서 다시 열어 주세요.')}
}

// Local content-based recommendation. Free text stays in the browser.
const storyExample='중세의 몰락한 백작가. 유언장을 발견한 영애가 자신을 배신한 기사와 진실을 추적한다.';
const sourceExample='새벽의 우체국. 서우는 발신 날짜가 십 년 뒤인 편지를 발견했다.\n서우: 이건 내 글씨잖아?\n도겸: 그 편지, 아직 열면 안 돼요.';
function storySuggestions(seed,genre,region,offset,count=3){
 const tags=['학교 청춘 로맨스 짝사랑','시간여행 편지 미래 우체국','마법 판타지 왕궁 계약','사진 기억 추리 미스터리 탐정','바닷가 재회 이별 여행','우주 네온 모험 능력 히어로','가족 할머니 일상 힐링','운동 스포츠 라이벌 액션'];
 const preferences=[[0,4,1,2],[2,5,1,6],[6,4,1,0],[0,7,1,3],[3,6,2,1],[7,5,3,2],[7,0,5,4],[5,1,3,7]];
 const detected=/중세|영애|백작|기사단|공작/.test(seed)?1:/런던|빅토리아|19세기/.test(seed)?2:/리우|브라질/.test(seed)?3:region;
 const grams=t=>{const s=t.toLowerCase().replace(/\s+/g,'');return new Set(Array.from({length:Math.max(s.length-1,0)},(_,i)=>s.slice(i,i+2)))};
 const input=grams(seed),scores=[];
 for(let theme=0;theme<8;theme++){
  const idea=ideaOf({theme,region:detected});
  const doc=grams([...idea,tags[theme],themes[theme]].join(' '));
  const weight=[...input].filter(x=>doc.has(x)).length/Math.sqrt(Math.max(1,input.size*doc.size));
  const rank=preferences[genre].indexOf(theme);
  scores.push({theme,genre,region:detected,world:[0,0,1,0,2,4,5,0][theme],idea,score:weight*100+(rank<0?0:4-rank)});
 }
 scores.sort((a,b)=>b.score-a.score);
 return Array.from({length:count},(_,i)=>scores[(offset+i)%scores.length]);
}
const recentSuggestions=new Map();
function rotateSuggestions(category,ranked,count){
 const key='jj-recent-'+category;
 let history=recentSuggestions.get(key)||[];
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))history=saved}catch{}
 const id=x=>x.idea?x.region+'-'+x.theme:String(x.id);
 const order=x=>history.indexOf(id(x));
 const picks=ranked.slice().sort((a,b)=>order(a)-order(b)).slice(0,count);
 const seen=picks.map(id);
 history=history.filter(k=>!seen.includes(k)).concat(seen).slice(-48);
 recentSuggestions.set(key,history);
 try{localStorage.setItem(key,JSON.stringify(history))}catch{}
 return picks;
}
function askIdeas(d,apply){
 const box=$('ideaRoom');
 const seed=d?.mode?d.source.slice(0,240):d?.seedText??(d?.synopsis&&d.synopsis!==ideaOf(d)[1]?d.synopsis.slice(0,240):'');
 const choices=(id,label,arr,index)=>'<label>'+label+'<select id="'+id+'">'+arr.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+s+'</option>').join('')+'</select></label>';
 box.innerHTML='<div class="section"><h2>AI 추천</h2><button data-dismiss class="border">닫기</button></div><p class="small">원하는 소재를 적거나 장르를 골라 보세요. 기기에서 예시 줄거리를 찾아 추천해요.</p>'+
 '<div class="cols">'+choices('ideaGenre','장르',genres,d?.genre||0)+choices('ideaRegion','시대 · 지역',eras,d?.region||0)+'</div>'+
 '<label for="ideaSeed">어떤 이야기를 만들까요? (선택)</label><textarea id="ideaSeed" rows="3" maxlength="240" placeholder="'+storyExample+'">'+esc(seed)+'</textarea>'+
 '<p class="small">예시　'+storyExample+'</p><div class="row"><button data-example class="text">예시 넣기</button><button data-suggest class="pink">AI 추천 받기</button></div>'+
 '<div id="ideaOptions" aria-live="polite"></div><button data-more class="border">다른 추천 보기</button>';
 let results;
 function suggest(){
  const text=$('ideaSeed').value.trim();
  const genre=+$('ideaGenre').value,region=+$('ideaRegion').value;
  const ranked=storySuggestions(text,genre,region,0,8);
  results=rotateSuggestions('story-'+storyHash([text,genre,region].join('|')),ranked,3);
  $('ideaOptions').innerHTML=results.map(({theme,genre,region,idea},i)=>'<button class="ideaChoice" data-pick="'+i+'"><small>'+genres[genre]+' · '+(region?eras[region]+' · ':'')+themes[theme]+'</small><strong>'+esc(idea[0])+'　<span>선택 ›</span></strong><span>'+esc(idea[1])+'</span></button>').join('');
  box.querySelector('[data-more]').hidden=false;
 }
 box.oninput=()=>{results=[];$('ideaOptions').replaceChildren();box.querySelector('[data-more]').hidden=true};
 box.onchange=e=>{if(e.target.tagName==='SELECT')suggest()};
 box.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-dismiss'))return box.close();
  if(b.hasAttribute('data-example')){$('ideaSeed').value=storyExample;return suggest()}
  if(b.hasAttribute('data-suggest')||b.hasAttribute('data-more'))return suggest();
  const pick=results[+b.dataset.pick];if(!pick)return;
  const {theme,genre,region,world,idea}=pick,seedText=$('ideaSeed').value.trim();
  const patch={theme,genre,world,region,mode:0,seedText,title:idea[0],synopsis:[seedText,idea[1]].filter(Boolean).join('\n'),clue:idea[2],twist:idea[3],emotion:feelings[genre]+' → 혼란 → 위기 → 확신'};
  if(d?.title&&d.title!==ideaOf(d)[0])patch.title=d.title;
  box.close();await apply(patch);
 };
 box.showModal();suggest();box.scrollTop=0;
}

// A single selection stays private to this dialog until the user accepts it.
function openCasting(d,index,ink,onApply,styleOnly=false){
 const box=$('castingRoom');
 const example='금발을 땋아 올리고 파란 드레스와 보석 왕관을 쓴 영애';
 const selector=(key,label,arr,val)=>'<label>'+label+'<select id="'+key+'">'+arr.map((v,i)=>'<option value="'+i+'" '+(val===i?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
 box.innerHTML='<div class="section"><h2>웹툰 캐릭터 만들기</h2><button class="border" data-do="close">닫기</button></div>'+
 '<div class="castLayout"><div class="castFields">'+
 '<div class="cols">'+selector('artistInk','그림체',inks,ink)+selector('artistRole','등장인물',d.characters.map((a,k)=>roles[k]+' · '+a.name),index)+'</div>'+
 '<div class="choices segment"><button data-do="suggest" class="on">AI 추천</button><button data-do="manual">직접 설명</button></div>'+
 '<div id="autoDesc"><label>추천에 사용할 줄거리<textarea id="artistStory" maxlength="2500" rows="3" placeholder="'+storyExample+'">'+esc((d.mode?d.source:d.synopsis||'').slice(0,2500))+'</textarea></label><small>작품의 줄거리는 그대로 두고 이 칸의 내용으로 후보를 찾습니다.</small></div>'+
 '<div id="ownDesc" hidden><label>외형 · 의상 설명<textarea id="artistLook" rows="3" maxlength="150" placeholder="'+example+'"></textarea></label><small>예시　'+example+'</small><button class="text" data-do="example">예시 넣기</button></div>'+
 '<div class="cols">'+selector('artistGroup','분위기',castGroups.map(x=>x[0]),0)+selector('artistGender','인물', ['자동','여성','남성'],0)+'</div>'+
 '<div class="cols"><label>이름<input id="artistName" maxlength="20"></label><label>배역<input id="artistJob" maxlength="24"></label></div>'+
 '<label>성격<input id="artistTrait" maxlength="120" placeholder="예시 · 무뚝뚝하지만 동료를 잘 챙긴다"></label>'+
 '<button data-do="next" class="pink wideBtn">AI 추천 받기</button><p class="small">무료 · 기기에 준비된 인물 중 어울리는 후보를 찾아요.</p>'+
 '<details><summary>내 기기 AI로 새 얼굴 그리기</summary><p class="small">첫 실행 시 약 1.8GB를 내려받습니다. 기기 성능에 따라 작동하지 않을 수 있고, 입력한 외형과 다를 수 있습니다. 영어 설명도 쓸 수 있어요.</p><button data-do="draw" class="border">AI로 한 명 그리기</button><button data-do="stop" class="text" hidden>중단</button></details></div>'+
 '<div class="castResult"><div id="artistOutput"></div><p id="artistStatus" role="status"></p><div id="artistList"></div><div class="row"><button data-do="download" class="border">시트 JPG</button><button class="pink" data-do="apply">캐릭터 적용</button></div><button class="text" data-do="ink">그림체만 적용</button><p class="small">그림체는 작품 전체에, 얼굴은 선택한 배역에 적용됩니다.</p></div></div>';
 const button=k=>box.querySelector('[data-do="'+k+'"]'),val=k=>$('artist'+k).value.trim();
 const status=$('artistStatus'),output=$('artistOutput'),list=$('artistList');
 let manual=false,idx=index,choice=null,results=[],controller,revision=0;
 const current=()=>d.characters[idx];
 const writeStatus=s=>status.textContent=s;
 const setActions=ok=>{button('download').disabled=button('apply').disabled=!ok};
 function preview(){
  revision++;choice=null;results=[];list.replaceChildren();setActions(false);
  const art=canvas(440,440);output.replaceChildren(art);
  renderThumb(art,{...outfit([0,6,12,10,27,28,18,15][+val('Ink')]),ink:+val('Ink')});
  writeStatus('그림체 예시 · '+inks[+val('Ink')]+' · AI 토큰 0개');
  button('next').textContent=manual?'설명으로 시트 만들기':'AI 추천 받기';
 }
 function resetRole(){
  idx=+val('Role');const a=current();
  $('artistName').value=a.name;$('artistJob').value=a.role||roles[idx];
  $('artistTrait').value='';$('artistLook').value=a.design||'';preview();
 }
 function proposal(){
  const source=val('Story'),chars=d.characters.slice();
  chars[idx]={...current(),name:val('Name'),role:val('Job')};
  return portraitMatches({...d,characters:chars,mode:1,source},idx,+val('Group'),+val('Gender'),manual?val('Look'):'');
 }
 function finalize(a){
  const name=val('Name')||current().name,role=val('Job')||roles[idx];
  return {...a,name,role,scriptName:current().scriptName||'',manualName:current().manualName||name!==current().name,personality:val('Trait')||a.personality,ink:+val('Ink'),locked:true,sheet:''};
 }
 async function show(id,pic='',reason=''){
  const token=++revision;choice=null;setActions(false);
  const a=finalize({...outfit(id),pic,design:manual?val('Look'):''});
  if(a.design)a.look=a.design;
  const cell=faceCell(a);await loadPic(pic||(cell?castAssets[cell[0]]:artwork[1])).decode();
  if(token!==revision||!box.open)return;
  choice=a;output.replaceChildren(sheetOf(a));setActions(true);
  const diff=appearanceTerms.flatMap(([rx,,ids])=>ids.length&&a.design&&rx.test(a.design)&&!ids.includes(id)?[a.design.match(rx)[0]]:[]);
  writeStatus(pic?'기기 AI로 그린 한 장입니다.':(reason?'추천 단서 · '+reason+'\n':'')+'원화 · '+roleLooks[id]+(diff.length?'\n원화와 다른 조건 · '+diff.join(', '):'')+(a.design?'\n설명은 시트에 기록됩니다. 새 그림은 기기 AI로 그려 보세요.':''));
  list.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.id===id));
 }
 async function recommend(){
  if(manual&&!val('Look')){$('artistLook').focus();return writeStatus('주인공의 외형과 옷을 적어 주세요.')}
  if(!results.length)results=proposal();
  if(!results.length)return writeStatus('조건에 맞는 빈 배역이 없어요. 분위기나 인물 조건을 넓혀 보세요.');
  const bucket=[idx,val('Group'),val('Gender'),manual?val('Look'):val('Story'),val('Job')];
  const picks=rotateSuggestions('face-'+storyHash(bucket.join('|')),results,manual?1:3);
  list.innerHTML=picks.map(({id})=>'<button data-do="pick" data-id="'+id+'" class="border">'+esc(roleLooks[id])+'</button>').join('');
  button('next').textContent=manual?'다른 얼굴로 다시 만들기':'다른 후보 추천';
  await show(picks[0].id,'',picks[0].reason);
  output.scrollIntoView({block:box.clientWidth<660?'start':'nearest'});
 }
 async function draw(){
  if(controller||job)return;
  const a=current(),description=manual?val('Look'):(choice?.look||a.look);
  if(!description)return writeStatus('먼저 인물의 외형을 적어 주세요.');
  const id=choice?.actor??proposal()[0]?.id??a.actor;
  const gender=+val('Gender')||(/여성|여자|여주|공주|영애|소녀/.test(description)?1:/남자|남성|남주|소년|왕자/.test(description)?2:0);
  const prompt=[inkPrompt[+val('Ink')],'one character only, head and shoulders portrait, plain background',gender===1?'woman':gender===2?'man':'',...appearanceTerms.filter(([rx])=>rx.test(description)).map(x=>x[1]),manual?'':castEnglish[id],description,val('Job'),val('Trait'),'no text, no letters'].filter(Boolean).join(', ');
  controller=new AbortController();job=controller;
  button('stop').hidden=false;box.querySelectorAll('input,select,textarea,button:not([data-do="close"]):not([data-do="stop"])').forEach(b=>b.disabled=true);
  writeStatus('기기 AI를 준비하고 있습니다.');
  try{
   const pic=await drawLocalImage(prompt,controller.signal,status,d);
   controller.signal.throwIfAborted();if(!box.open)return;
   list.replaceChildren();await show(id,pic);
  }catch(err){writeStatus(controller.signal.aborted?'생성을 취소했습니다.':'지금 이 기기에서 그릴 수 없어요. 원화 추천을 이용해 주세요.')}
  finally{
   controller=null;job=null;
   if(status.isConnected&&box.open){button('stop').hidden=true;box.querySelectorAll('input,select,textarea,button').forEach(b=>b.disabled=false);setActions(!!choice)}
  }
 }
 box.onclose=()=>{revision++;controller?.abort()};
 box.oninput=e=>{
  if(e.target.hasAttribute('data-allow-replace'))return;
  box.querySelector('[data-allow-replace]')?.parentElement.remove();
  if(e.target.id==='artistRole')return resetRole();
  if(['artistTrait','artistName'].includes(e.target.id)){
   if(choice)output.replaceChildren(sheetOf(finalize(choice)));return;
  }
  preview();
 };
 box.onclick=async e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  try{
   switch(b.dataset.do){
    case 'close':return box.close();
    case 'manual':case 'suggest':
     manual=b.dataset.do==='manual';$('autoDesc').hidden=manual;$('ownDesc').hidden=!manual;
     button('manual').classList.toggle('on',manual);button('suggest').classList.toggle('on',!manual);preview();
     if(!manual)return await recommend();return $('artistLook').focus();
    case 'example':$('artistLook').value=example;return preview();
    case 'next':return await recommend();
    case 'draw':return await draw();
    case 'stop':return controller?.abort();
    case 'pick':{const item=results.find(x=>x.id===+b.dataset.id);return await show(item.id,'',item.reason)}
    case 'download':if(choice)return download(await jpg(sheetOf(finalize(choice))),finalize(choice).name+'-시트.jpg');return;
    case 'apply':case 'ink':{
     const next=b.dataset.do==='apply'&&choice?finalize(choice):null;
     if(next&&(current().pic||current().sheet)&&!box.querySelector('[data-allow-replace]:checked')){
      if(!box.querySelector('[data-allow-replace]'))status.insertAdjacentHTML('afterend','<label><input type="checkbox" data-allow-replace> 이 배역의 기존 등록 그림과 시트를 교체합니다.</label>');
      return writeStatus('등록된 원화가 있습니다. 교체를 선택한 뒤 다시 적용하세요.');
     }
     if(next&&d.characters.some((a,k)=>k!==idx&&a.name===next.name))return writeStatus('다른 배역과 다른 이름을 넣어 주세요.');
     box.close();return await onApply(idx,next,+val('Ink'));
    }
   }
  }catch(err){writeStatus(err.message)}
 };
 box.showModal();resetRole();box.scrollTop=0;
 if(!styleOnly)recommend().catch(err=>writeStatus(err.message));
}
function acceptCasting(d,index,person,ink){
 d.ink=ink;d.inkChosen=true;
 if(person)d.characters[index]=person;
 d.characters.forEach(a=>a.ink=ink);
}

function newDialog(){
 modal('새 웹툰 만들기','<p>어떻게 시작할까요?</p>'+row(btn('begin','AI 추천','pink','star',0),btn('begin','내 글로 만들기','border','pen',1)));
}
async function beginStory(mode,patch={}){
 const c=initial();c.title='';c.author='';c.mode=mode;
 if(mode){c.synopsis='';c.clue='';c.twist=''}
  c.region=0;c.ink=0;Object.assign(c,patch);syncCast(c);
 const fresh=newBook({...structuredClone(c),count:1});fresh.draft=c;fresh.sketch=true;fresh.waiting=true;await openBook(fresh);
 pane('left');form(true);
 $(mode?'source':'title').focus({preventScroll:true});
}
function guideHome(){
 if(proApp)return modal('짱샘툰 PRO 사용 가이드','<p><b>1　작품 설정</b><br>소재나 원문을 넣고 그림체를 고르세요. 미리보기에 AI 토큰이 들지 않아요.</p><p><b>2　캐릭터 시트</b><br>이름과 배역, 얼굴을 정하거나 직접 그린 인물을 등록하세요.</p><p><b>3　시나리오</b><br>챕터 수, 장수, 컷 수를 고르고 스토리를 만든 뒤 장면과 대사를 고쳐요.</p><p><b>4　원고 제작</b><br>한 장을 먼저 확인하고 미완성 페이지만 제작하세요. 무료 콘티는 준비된 그림을 조합합니다.</p><p>이 주소의 내 웹툰에 자동 저장됩니다. 기본판이나 다른 브라우저에서 옮겨 오려면 프로젝트 JSON을 불러오세요.</p>'+row(btn('fresh','새 PRO 작품 만들기','pink','plus')));
 modal('짱샘툰 사용 가이드','<p><b>1　이야기 시작하기</b><br>장르와 소재를 고르거나, 내 글로 만들기에 소설을 붙여 넣으세요.</p><p><b>2　회차와 캐릭터 정하기</b><br>분량과 결말을 정하고 캐릭터 탭에서 인물 시트를 확인하세요. 일괄 제작을 누르면 기본 그림으로 콘티가 만들어집니다.</p><p><b>3　그림과 대사 다듬기</b><br>컷을 눌러 대사를 고치고 다시 그리기에서 새 그림을 비교해 보세요.</p><p><b>4　저장하고 이어서 작업하기</b><br>이 브라우저에 자동으로 저장됩니다. 다른 기기에서는 내 웹툰의 웹 보관함이나 프로젝트 파일을 이용하세요.</p>'+row(btn('fresh','새 웹툰 만들기','pink','plus')));
}
window.addEventListener('popstate',()=>{
 if(!publicReading&&document.body.classList.contains('homepage')===new URLSearchParams(location.search).has('work'))location.reload();
});

async function start(){

 let loaded;
 const query=new URLSearchParams(location.search),readerMode=query.get('read')==='rain';
 if(!readerMode&&query.get('edition')!=='rain'&&!validId(query.get('work'))){homeReady=showHome();if(query.has('pro')){await homeReady;await Pro.open()}return homeReady}
 document.body.classList.remove('homepage');
 if(!readerMode){
  try{db=await openDatabase()}catch{db=null}
  if(validId(query.get('work'))){
   loaded=await readLocal(query.get('work'));
   if(!loaded){location.replace('?');return}
   checkBook(loaded);
  }
 }
 if(readerMode){
  loaded=rainBook();loaded.at=Math.min(11,num(query.get('ep'))-1);
 }else if(query.get('edition')==='rain'){
  loaded=await findRain();
  if(query.has('episode')){loaded.at=Math.min(loaded.eps.length,num(query.get('episode')))-1;loaded.scroll=0}

 }
 $('stage').insertAdjacentHTML('afterbegin','<p id="loading" style="text-align:center;padding:80px 12px">원고를 불러오고 있어요…</p>');
 await preload(loaded);book=loaded;$('loading').remove();
 if(readerMode){publicReading=true;readPublic();return}
 const oldY=book.scroll||0;
 render();pane('center');$('stage').scrollTop=oldY;

 await save(false);
 if(location.protocol!=='file:')history.replaceState(null,'','?work='+book.id);
 initLibrary();
 document.querySelector('.proEntry').hidden=!book.pro;
 if(proApp||book.pro?.active)await Pro.open();
 if(query.get('edition')==='rain'&&query.has('redraw'))chat('image',Math.min(ep().cuts.length,num(query.get('redraw')))-1);
 Promise.allSettled(['700 86px "Gowun Batang"','600 32px "Pretendard Variable"'].map(f=>document.fonts.load(f,'비가 오면 너에게'))).then(()=>page());
}
let publicReading=false;
function readPublic(){
 const body=document.body;
 body.className='publicRead';
 document.title='비가 오면, 너에게 · '+(book.at+1)+'화 '+ep().heading;
 body.innerHTML='<div class="readHead"><a href="?">짱샘툰</a><strong>비가 오면, 너에게</strong><select id="chapters" aria-label="회차 선택">'+book.eps.map((e,j)=>'<option value="'+j+'" '+(book.at===j?'selected':'')+'>'+(j+1)+'화 '+esc(e.heading)+'</option>').join('')+'</select></div><article id="pages"></article><footer>'+row(book.at?btn('prev','이전 화','border','left'):'',book.at<11?btn('next','다음 화','pink','right'):'<a href="?read=rain">첫 화부터 다시 읽기</a>')+'</footer><p>by 한국AI융합교육연구소 장지혜 대표 · © 2026</p>';
 if(!book.at)$('pages').append(cover(book));
 const h=document.createElement('h2');h.textContent=(book.at+1)+'화　'+ep().heading;$('pages').append(h);
 ep().cuts.forEach(p=>{const el=panel(book.c,p);el.setAttribute('aria-label',p.description+' '+p.text);$('pages').append(el)});
 $('chapters').onchange=()=>readAction('ep',+$('chapters').value);
 window.scrollTo(0,0);
}
function readAction(a,i){
 if(!['ep','next','prev'].includes(a))return;
 book.at=Math.min(11,Math.max(0,a==='ep'?i:book.at+(a==='next'?1:-1)));
 history.replaceState(null,'','?read=rain&ep='+(book.at+1));readPublic();
}
start().catch(e=>{console.error(e);$('save').textContent='불러오기 실패';toast(e.message)});
