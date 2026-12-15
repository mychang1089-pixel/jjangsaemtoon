'use strict';
function canvas(w=800,h=800){
 const el=document.createElement('canvas');el.width=w;el.height=h;return el;
}
const assets=new Map();
function loadPic(url){
 if(!assets.has(url)){
  const img=new Image();img.src=url;
  assets.set(url,img);
 }
 return assets.get(url);
}
async function preload(book){
 const pics=[...Pro.images(book.pro),book.c.styleRef,book.draft.styleRef,...artList(book.c),...artList(book.draft),...book.draft.characters.flatMap(x=>[x.pic,x.sheet]),...artwork,...rainAssets.slice(12),...(book.eps.some(e=>e.cuts.some(isFrame))?rainAssets.slice(0,12):[]),book.coverArt,...book.c.characters.flatMap(x=>[x.pic,x.sheet]),...book.eps.flatMap(e=>e.cuts.map(x=>x.pic))].filter(Boolean);
 for(const url of assets.keys())if(!pics.includes(url))assets.delete(url);
 await Promise.all([...new Set(pics)].map(url=>loadPic(url).decode()));
}
function tile(ctx,sheet,id,x,y,w,h,z=1){
 const img=typeof sheet==='number'?loadPic(artwork[sheet]):loadPic(sheet);
 const n=typeof sheet==='number'?sheet===0?2:3:1;
 const sw=img.naturalWidth/n,sh=img.naturalHeight/n;
 const scale=Math.max(w/(sw-4),h/(sh-4))*z;
 ctx.drawImage(img,(id%n+.5)*sw-w/scale/2,(Math.floor(id/n)+.5)*sh-h/scale/2,w/scale,h/scale,x,y,w,h);
}
function faceCell(p,pose=0){
 const id=p.actor;
 if(id==null||id>=24&&id<27)return null;
 const base=inkBase[p.ink||0];
 if(base)return id<24?[24+(base-1)*3+Math.floor(id/9),id%9]:[38+base,id-27];
 return [id<24?Math.floor(id/3):33+Math.floor((id-27)/3),id%3*3+pose];
}
function artList(c){
 if(!c?.castVersion)return [];
 return [c.setting<8?8+c.setting:36+c.setting-8,c.setting<8&&!c.ink?16+c.setting:null,...c.characters.map(p=>faceCell(p)?.[0])].map(n=>castAssets[n]).filter(Boolean);
}
function atlas(ctx,index,cell,x,y,w,h,zoom=1,fx=.5,fy=.5){
 const image=loadPic(castAssets[index]);
 if(!image.naturalWidth)return;
 const sw=image.naturalWidth/3,sh=image.naturalHeight/3;
 const scale=Math.max(w/(sw-10),h/(sh-10))*zoom;
 const sx=cell%3*sw+5+(sw-10-w/scale)*fx,sy=Math.floor(cell/3)*sh+5+(sh-10-h/scale)*fy;
 ctx.drawImage(image,sx,sy,w/scale,h/scale,x,y,w,h);
}
function personArt(ctx,p,pose,x,y,size){
 if(p.pic)return tile(ctx,p.pic,0,x,y,size,size);
 const cell=faceCell(p,pose);
 if(cell){
  const fx=inkEffect[p.ink];
  if(fx){ctx.save();ctx.filter=(ctx.filter&&ctx.filter!=='none'?ctx.filter+' ':'')+fx}
  atlas(ctx,...cell,x,y,size,size);
  if(fx)ctx.restore();
  return;
 }
 tile(ctx,1,p.face*3+pose,x,y,size,size);
}
function stageArt(ctx,c,p,w,h){
 const t=c.setting,v=p.variant||0,ids=lineupOf(p);
 const action=p.action;
 const matched=t<8&&!c.ink&&action>=0&&action<=8&&c.characters.slice(0,3).every((actor,i)=>actor.actor===3*t+i&&!actor.pic);
 if(matched){
  atlas(ctx,16+t,action,0,0,w,h,p.cover?1:1.02,.5,[.3,.42,.12,.22,.06,.14,.28,.42,.4][action]??.3);return;
 }
 const size=1+(v%31)/100,fx=.13+(v%73)/100,fy=.17+(v%61)/100;
 ctx.save();
 if(c.ink===1)ctx.globalAlpha=.74;
 if(c.ink===2)ctx.globalAlpha=.67;
 if(p.ambient)tile(ctx,2,places[c.world][0],0,0,w,h,size);
 else atlas(ctx,t<8?8+t:36+t-8,p.bg,0,0,w,h,p.cover?1:size,fx,fy);
 ctx.restore();
 if(!ids.length)return;
 const m=Math.min(w,h*1.14);
 const scaled=ids.length>1;
 const spots=ids.length===1?[.25+(v%49)/100]:ids.length===2?[.24,.76]:Array.from({length:ids.length},(_,i)=>.14+.72*i/(ids.length-1));
 if(v%2)spots.reverse();
 const order=ids.map((id,k)=>({id,k})).reverse();
 for(const {id,k} of order){
  const actor=c.characters[id],side=spots[k],pose=k?(p.pose+k)%3:p.pose;
  const factor=p.cover?(k?.78:.86):scaled?(ids.length>2?.57:.74)+(k?-.09:.08)+(v%9)/100:.9+(v%27)/100;
  const z=m*factor;
  const flip=inkBase[actor.ink||0]||actor.pic?side>.5:(pose===0)===(side>.5);
  ctx.save();
  ctx.translate(w*side,h-z*(scaled?.945:.96));
  if(flip)ctx.scale(-1,1);
  personArt(ctx,actor,pose,-z/2,0,z);
  ctx.restore();
 }
}
function personaSheet(p){
 const multi=!inkBase[p.ink||0]&&!p.pic,w=1200,h=multi?422:560;
 const el=canvas(w,h+162),ctx=el.getContext('2d');
 ctx.fillStyle='#fff8f3';ctx.fillRect(0,0,w,h);
 if(multi)for(let i=0;i<3;i++)personArt(ctx,p,i,400*i,h-400,400);
 else{
  personArt(ctx,p,0,0,0,h);
  ctx.fillStyle='#492d39';ctx.font='bold 54px sans-serif';ctx.fillText(p.name,610,150,560);
  ctx.font='30px sans-serif';ctx.fillText((p.role||'')+'  /  '+inks[p.ink||0],610,218,550);
  wrap(ctx,p.look,520).slice(0,6).forEach((s,j)=>ctx.fillText(s,610,300+43*j,550));
 }
 ctx.fillStyle='#fff0f4';ctx.fillRect(0,h,w,162);ctx.fillStyle='#382435';ctx.font='bold 34px sans-serif';
 ctx.fillText([p.name,p.role,inks[p.ink||0]].join('   ·   '),36,h+48,w-72);
 ctx.font='26px sans-serif';ctx.fillText(p.look,36,h+94,w-72);ctx.fillText(p.personality,36,h+134,w-72);
 return el;
}
function cast(ctx,p,pose,x,y,size){
 if(p.actor!=null)return personArt(ctx,p,pose,x,y,size);
 if(p.pic)tile(ctx,p.pic,0,x,y,size,size);
 else tile(ctx,1,p.face*3+pose,x,y,size,size);
}
const filters=['none','brightness(1.08) saturate(.78) sepia(.09)','contrast(1.15) saturate(1.4)','contrast(.88) saturate(1.32) brightness(1.08)','grayscale(1) contrast(1.42)','saturate(1.5) contrast(1.22)','contrast(1.25) brightness(.85) saturate(.85)','sepia(.36) saturate(1.24)','contrast(1.22) saturate(.65)'];
const referenceTables=new WeakMap();
function referencePalette(src){
 const img=loadPic(src);
 if(referenceTables.has(img))return referenceTables.get(img);
 const ctx=canvas(96,96).getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='#fff';ctx.fillRect(0,0,96,96);ctx.drawImage(img,0,0,96,96);
 const {data}=ctx.getImageData(0,0,96,96),colors=[];
 let edges=0;
 for(let i=0;i<data.length;i+=4){
   const r=data[i],g=data[i+1],b=data[i+2],y=(r*3+g*6+b)/10;
   colors.push([r,g,b,y]);
   if(i>0&&Math.abs(y-colors.at(-2)[3])>45)edges++;
 }
 colors.sort((a,b)=>a[3]-b[3]);
 const palette=Array.from({length:9},(_,k)=>{
  const bin=colors.slice(1024*k,1024*k+1024);
  return [0,1,2].map(channel=>Math.round(bin.reduce((s,x)=>s+x[channel],0)/1024));
 });
 const table=Array.from({length:256},(_,y)=>{
   const v=y*8/255,k=Math.min(7,Math.floor(v));
   return palette[k].map((q,j)=>q+(palette[k+1][j]-q)*(v-k));
 });
 const profile={palette,table,edge:Math.min(1,edges/1100)};
 referenceTables.set(img,profile);return profile;
}
function gradeReference(ctx,c,w,h){
 const mix=(c.refPower??60)/100;
 if(!mix||!loadPic(c.styleRef).naturalWidth)return;
 const {table,edge}=referencePalette(c.styleRef),matrix=ctx.getTransform();
 const left=Math.round(matrix.e),top=Math.round(matrix.f);
 const frame=ctx.getImageData(left,top,w,h),d=frame.data;
 for(let i=0;i<d.length;i+=4){
  const y=(3*d[i]+6*d[i+1]+d[i+2])/10|0,rgb=table[y];
  const line=i+4<d.length?Math.max(0,d[i+5]-d[i+1]-22)*edge*.32:0;
  for(let j=0;j<3;j++)d[i+j]+=mix*(rgb[j]-d[i+j]-line);
 }
 ctx.putImageData(frame,left,top);
}
function refBoard(c){
 const sheet=canvas(1600,1800),ctx=sheet.getContext('2d'),img=loadPic(c.styleRef);
 ctx.fillStyle='white';ctx.fillRect(0,0,1600,1800);
 const scale=Math.min(1560/img.naturalWidth,720/img.naturalHeight);
 const width=img.naturalWidth*scale;
 ctx.drawImage(img,(1600-width)/2,60,width,img.naturalHeight*scale);
 ctx.fillStyle='#35293e';ctx.font='bold 30px sans-serif';
 ctx.fillText('01    그림체 참고  /  STYLE REFERENCE',36,42);
 ctx.fillText('02    등장인물  /  CHARACTER DESIGN',36,843);
 c.characters.forEach((p,i)=>{
  const el=sheetOf(p),s=Math.min(754/el.width,290/el.height);
  ctx.drawImage(el,32+i%2*780,865+Math.floor(i/2)*307,el.width*s,el.height*s);
 });
 return sheet;
}
function visual(ctx,c,cut,w,h){
 const v=cut.variant||0;
 const fixed=c.characters.slice(0,2).every((p,i)=>!p.pic&&p.face===i);
 ctx.save();
 ctx.filter=c.ink===3?'grayscale(1) contrast(1.33)':filters[c.style];
 if(c.castVersion){ctx.fillStyle='#fff8f5';ctx.fillRect(0,0,w,h)}
 if(cut.pic)tile(ctx,cut.pic,0,0,0,w,h);
 else if(cut.frame===42)tile(ctx,rainAssets[16],0,0,0,w,h,[1,1.06,1.14,1.22][v%4]);
 else if(isFrame(cut)){
   const img=loadPic(rainAssets[Math.floor(cut.frame/6)]),cell=cut.frame%6;
   const size=img.naturalWidth/2,unit=(size-10)/Math.max(w,h)/[1,1.14,1.29,1.08][v%4];
   const ox=(cell%2)*size+(size-unit*w)*[.5,.3,.72,.5][v%4];
   const oy=Math.floor(cell/2)*size+(size-unit*h)*(cut.frame===37 ? .08 : cut.frame===38 ? .11 : [.5,.38,.44,.65][v%4]);
   ctx.drawImage(img,ox,oy,w*unit,h*unit,0,0,w,h);
 }
 else if(c.castVersion)stageArt(ctx,c,cut,w,h);
 else if(cut.scene>=0&&fixed&&!v)tile(ctx,0,cut.scene,0,0,w,h);
 else {
   tile(ctx,2,cut.bg,0,0,w,h,1+[0,.25,.08,.45][v%4]);
   const duo=cut.who===3, size=duo?w*(.68+.06*(v%3)):w*(.84+.12*(v%3));
   if(duo){
     cast(ctx,c.characters[0],cut.pose,w*.31-size/2,h-size*.94,size);
     cast(ctx,c.characters[1],cut.pose,w*.72-size/2,h-size*.91,size);
   }else if(cut.who!==-1){
     cast(ctx,c.characters[cut.who],cut.pose,w*([.5,.65,.35,.54][v%4])-size/2,h-size*.91,size);
   }
 }
 ctx.restore();
 if(c.style===5){
   const sm=canvas(108,Math.floor(108*h/w));sm.getContext('2d').drawImage(ctx.canvas,0,0,sm.width,sm.height);
   ctx.imageSmoothingEnabled=false;ctx.drawImage(sm,0,0,w,h);ctx.imageSmoothingEnabled=true;
 }
 if(c.style===4||c.style===3){
   ctx.fillStyle=c.style===4?'#0002':'#fff4';
   for(let y=0;y<h;y+=6)for(let x=y%12;x<w;x+=7)ctx.fillRect(x,y,2,2);
 }
 if(c.style===6){
   ctx.fillStyle='#15101f';ctx.fillRect(0,0,w,h*.06);ctx.fillRect(0,h*.94,w,h*.06);
 }
 if(c.styleRef&&!cut.pic)gradeReference(ctx,c,w,h);
}
function wrap(ctx,text,width){
 const lines=[];
 for(const s of text.split('\n')){
  let l='';
  for(const char of s){
   if(l&&ctx.measureText(l+char).width>width){lines.push(l);l=''}
   l+=char;
  }
  lines.push(l);
 }
 return lines;
}
const framings=['full','wide','insert','detail'],letters=['before','after','left','right'];
function drawnPanel(c,cut){
 const [w,h]=[[800,800],[800,534],[624,624],[672,414]][Math.max(0,framings.indexOf(cut.framing))];
 const letter=cut.letter;
 const below=letter==='after',right=letter==='right',sound=cut.sfx,cap=cut.who<0&&!sound;
 const font=sound?'italic 800 47px serif':cap?'600 33px "Gowun Batang",Batang,serif':'600 34px "Pretendard Variable","Malgun Gothic",sans-serif';
 const measure=canvas(1,1).getContext('2d');measure.font=font;
 const lines=cut.text.trim()?wrap(measure,cut.text,cap?706:570):[];
 const pad=lines.length?lines.length*50+(cap?68:58):0;
 const gap=Math.min(220,Math.max(0,Number(cut.gap)||0));
 const out=canvas(800,h+pad+gap+24),ctx=out.getContext('2d');
 ctx.fillStyle='white';ctx.fillRect(0,0,800,out.height);
 const top=below?12:pad+12;
 ctx.save();ctx.translate((800-w)/2,top);visual(ctx,c,cut,w,h);ctx.restore();
 if(!lines.length)return out;
 const bw=Math.min(752,Math.max(166,...lines.map(l=>measure.measureText(l).width+112)));
 const bh=pad+12,x=cap?400:right?760-bw/2:letter==='left'?40+bw/2:400;
 const cy=below?top+h+pad/2-6:pad/2+17;
 const dark=c.bubble===2&&!cap&&!sound;
 if(!cap&&!sound){
   ctx.save();ctx.translate(x,cy);if(below)ctx.scale(1,-1);
   ctx.lineWidth=2.6;ctx.strokeStyle='#302638';ctx.fillStyle=dark?'#302638':'white';
   ctx.beginPath();ctx.roundRect(-bw/2,-bh/2,bw,bh,c.bubble===1?6:Math.min(bh/2,84));ctx.fill();ctx.stroke();
   if(c.bubble!==1){
    ctx.beginPath();ctx.moveTo(-14,bh/2-2);ctx.lineTo(right?-30:30,bh/2+28);ctx.lineTo(14,bh/2-2);ctx.stroke();ctx.fill();
   }
   ctx.restore();
 }
 ctx.font=font;ctx.fillStyle=dark?'white':sound?'#674866':'#241f31';ctx.textBaseline='middle';ctx.textAlign='center';
 lines.forEach((l,i)=>ctx.fillText(l,x,cy+(i-(lines.length-1)/2)*50,738));
 return out;
}
function panel(c,cut,thumb=false){
 if((isFrame(cut)||c.castVersion)&&!thumb)return drawnPanel(c,cut);
 const el=canvas(800,740),ctx=el.getContext('2d');
 visual(ctx,c,cut,800,740);
 if(thumb||!cut.text.trim())return el;
 const box=c.bubble===1||cut.who===-1;
 let size=32,lines;
 do{
   ctx.font='600 '+size+'px "Pretendard Variable","Malgun Gothic",sans-serif';
   lines=wrap(ctx,cut.text,box?644:570);
   if(lines.length*size<180||size===15)break;
   size--;
 }while(true);
 const width=Math.max(...lines.map(s=>ctx.measureText(s).width))+90;
 const height=lines.length*size*1.42+50;
 const x=cut.who===1?748-width:52,y=58;
 ctx.beginPath();ctx.roundRect(x,y,width,height,box?6:height*.45);
 ctx.strokeStyle='#302439';ctx.lineWidth=3;ctx.fillStyle=c.bubble===2?'#352d40':'#fffefa';ctx.fill();ctx.stroke();
 if(!box){
  const tx=x+width*.50;
  ctx.beginPath();ctx.moveTo(tx-14,y+height-4);ctx.lineTo(tx+18,y+height+23);ctx.lineTo(tx+10,y+height-4);ctx.fill();ctx.stroke();
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c.bubble===2?'white':'#282130';
 lines.forEach((s,i)=>ctx.fillText(s,x+width/2,y+25+(i+.5)*size*1.42));
 return el;
}
function cover(b){
 const c=b.c,el=canvas(),ctx=el.getContext('2d');
 visual(ctx,c,{pic:b.coverArt||(b.edition==='rain-1'?rainAssets[15]:''),scene:!c.world&&!c.theme&&!c.genre&&!c.mode?0:-1,who:3,bg:c.castVersion?0:places[c.world][0],pose:0,action:c.mode||c.synopsis!==ideaOf(c)[1]?-1:0,cover:true,variant:c.seed||0},800,800);
 const fade=ctx.createLinearGradient(0,414,0,810);
 fade.addColorStop(0,'#20132f00');fade.addColorStop(1,'#261331dd');ctx.fillStyle=fade;ctx.fillRect(0,414,800,386);
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.shadowColor='#58214599';ctx.shadowBlur=12;ctx.shadowOffsetY=4;
 let size=86,lines;
 const title=c.title||'제목 없는 작품';
 do{
  ctx.font='700 '+size+'px "Gowun Batang","Batang",serif';
  lines=wrap(ctx,title,710);
  if(lines.length*size<194||size<=30)break;
  size-=2;
 }while(true);
 lines.forEach((s,j)=>ctx.fillText(s,400,665-(lines.length-1-j)*size*1.15,730));
 ctx.font='500 24px "Pretendard Variable","Malgun Gothic",sans-serif';
 ctx.fillText('✦   '+(c.author?'글 · 그림    '+c.author:genres[c.genre])+'   ✦',400,737,680);
 return el;
}
function sheetOf(p){
 if(p.actor!=null&&!p.sheet)return personaSheet(p);
 const img=loadPic(p.sheet||p.pic||rainAssets[12+p.face]);
 const w=1536,h=Math.min(2100,Math.round(w*img.naturalHeight/img.naturalWidth));
 const el=canvas(w,h+178),ctx=el.getContext('2d');
 ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
 const ratio=Math.min(w/img.naturalWidth,h/img.naturalHeight);
 const width=img.naturalWidth*ratio;
 ctx.drawImage(img,(w-width)/2,0,width,h);
 ctx.fillStyle='#fff1f5';ctx.fillRect(0,h,w,178);
 ctx.fillStyle='#34273a';ctx.font='bold 37px sans-serif';ctx.fillText(p.name,44,h+61,w-88);
 ctx.font='27px sans-serif';ctx.fillText(p.look,44,h+107,w-88);ctx.fillText(p.personality,44,h+147,w-88);
 return el;
}
function joined(b,index){
 const two=b.c.layout,items=b.eps[index].cuts,col=two?2:1;
 const show=b.c.cover&&index===0;
 const w=two?1580:800,scale=two?780/800:1;
 const rows=[];let h=show?w+40:0;
 for(let i=0;i<items.length;i+=col){
  const row=items.slice(i,i+col).map(p=>panel(b.c,p));
  rows.push({row,y:h});h+=Math.ceil(Math.max(...row.map(p=>p.height))*scale)+32;
  if(h>30000)throw Error('긴 원고입니다. 컷별 ZIP으로 내려받거나 회차를 나눠 주세요.');
 }
 const el=canvas(w,h),ctx=el.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
 if(show)ctx.drawImage(cover(b),0,0,w,w);
 rows.forEach(({row,y})=>row.forEach((p,k)=>ctx.drawImage(p,k*800,y,p.width*scale,p.height*scale)));
 return el;
}
function download(file,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name.replace(/[\\/:*?"<>|]/g,'_');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function jpg(el){
 return new Promise((resolve,reject)=>el.toBlob(b=>b?resolve(b):reject(Error('이미지 변환 실패')),'image/jpeg',.94));
}
const crcTable=Array.from({length:256},(_,n)=>{
 for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n;
});
function binary(...values){
 const bytes=[];
 for(const [size,value] of values)for(let i=0;i<size;i++)bytes.push(value>>>(8*i)&255);
 return new Uint8Array(bytes);
}
// Store JPEG bytes without further compression in a standard UTF-8 ZIP.
async function pack(entries,status){
 const files=[],catalog=[];let offset=0,dir=0;
 for(let i=0;i<entries.length;i++){
   const [name,get]=entries[i];status(i+1,entries.length);
   const path=new TextEncoder().encode(name),data=new Uint8Array(await (await jpg(get())).arrayBuffer());
   let crc=-1;
   for(const v of data)crc=crcTable[(crc^v)&255]^(crc>>>8);
   const n=data.length;
   const fields=binary([2,20],[2,2048],[2,0],[2,0],[2,33],[4,~crc],[4,n],[4,n],[2,path.length],[2,0]);
   files.push(binary([4,0x04034b50]),fields,path,data);
   catalog.push(binary([4,0x02014b50],[2,20]),fields,binary([2,0],[2,0],[2,0],[4,0],[4,offset]),path);
   offset+=30+path.length+n;dir+=46+path.length;
   if(offset>850000000)throw Error('파일이 너무 큽니다. 회차별로 저장해 주세요.');
 }
 const count=entries.length;
 return new Blob([...files,...catalog,binary([4,0x06054b50],[4,0],[2,count],[2,count],[4,dir],[4,offset],[2,0])],{type:'application/zip'});
}
function socialCard(b,j,k,number,count){
 const el=canvas(1080,1350),ctx=el.getContext('2d'),e=b.eps[j];
 const p=e.cuts[k];
 const art=k<0?cover(b):panel(b.c,{...p,gap:0});
 ctx.fillStyle='#fff';ctx.fillRect(0,0,1080,1350);
 const scale=Math.min(1080/art.width,1130/art.height);
 ctx.drawImage(art,(1080-art.width*scale)/2,110+(1130-art.height*scale)/2,art.width*scale,art.height*scale);
 ctx.textBaseline='middle';ctx.fillStyle='#2c2942';
 ctx.font='bold 36px "Gowun Batang",Batang,serif';ctx.fillText(b.c.title||'짱샘툰',52,58,445);
 ctx.font='600 30px "Pretendard Variable","Malgun Gothic",sans-serif';ctx.textAlign='right';
 ctx.fillText(String(j+1).padStart(2,'0')+'화    '+e.heading,1028,58,500);
 ctx.textAlign='left';ctx.fillStyle='#ba4966';ctx.fillText('짱샘툰',52,1291);
 ctx.textAlign='right';ctx.fillStyle='#62576c';ctx.font='500 28px "Malgun Gothic",sans-serif';
 ctx.fillText(number+' / '+count+(number<count?'     →':j===b.eps.length-1?'     완결':'     다음 화에 계속'),1028,1291);
 return el;
}
async function socialExport(all){
 const entries=[];
 book.eps.forEach((e,j)=>{
  if(!all&&book.at!==j)return;
  const first=j===0&&book.c.cover?-1:0;
  for(let k=first;k<e.cuts.length;k++){
   const num=k-first+1;
   entries.push([String(j+1).padStart(3,'0')+'/'+String(num).padStart(2,'0')+'.jpg',()=>socialCard(book,j,k,num,e.cuts.length-first)]);
  }
 });
 if(entries.length>300)throw Error('이미지가 많아요. 회차별로 저장해 주세요.');
 await busy('인스타그램용 4:5 이미지 제작 중',async()=>{
  const result=await pack(entries,(n,m)=>$('notice').textContent=n+' / '+m);
  download(result,'jjangsaemtoon-instagram-'+(all?'all':book.at+1)+'.zip');
 });
}
