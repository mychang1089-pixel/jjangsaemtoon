'use strict';
const genres=['로맨스','판타지','일상·힐링','학원·청춘','미스터리','액션','코미디','SF·모험'];
const worlds=['봄날의 서울','마법 왕국','바닷가 마을','우주 정거장','네온 시티','비밀의 숲'];
const themes=['첫사랑','시간 여행','비밀 계약','사라진 기억','운명의 재회','숨겨진 능력','가족의 비밀','라이벌'];
const ends=['해피엔딩','열린 결말','새드엔딩','반전 결말'];
const styles=['한국 웹툰','파스텔 로맨스','반짝 애니','감성 수채화','흑백 만화','레트로 도트','시네마틱','동화책','깔끔한 만화'];
const shots=['벚꽃 거리','카페','옥상','왕궁','숲','도서관','바닷가 역','우주선','골목'];
const places=[[0,1,2,5],[3,4,5],[6,1,2],[7,8,5],[8,2,7],[4,5,3]];
const hooks=[
 ['비가 오면, 너에게','비가 오는 날에만 만날 수 있는 첫사랑. 두 사람은 하나의 우산 아래에서 잊었던 약속을 떠올린다.','우산 손잡이에 새겨진 두 이니셜','내가 빌렸다고 믿은 우산은 내가 먼저 건넨 것이었다.'],
 ['내일의 우체통','어제 보낸 편지에 십 년 뒤의 내가 답장을 썼다.','아직 발행되지 않은 우표','편지의 수신인과 발신인이 뒤바뀌어 있었다.'],
 ['자정의 서명','해가 지면 이름을 맞바꿔야 하는 계약을 맺었다.','계약서의 빈 세 번째 서명란','계약을 해지하면 한 사람의 이름이 세상에서 지워진다.'],
 ['기억 보관소','사진 속에는 매번 내가 모르는 하루가 남아 있다.','내 필체로 적힌 낯선 주소','기억을 지워 달라고 부탁한 사람은 바로 나였다.'],
 ['두 번째 안녕','다시는 못 볼 줄 알았던 사람이 약속 장소에서 기다린다.','멈춘 시계 두 개','둘 다 같은 날 같은 곳에서 서로를 기다렸다.'],
 ['마음의 음소거','거짓말이 들릴 때마다 세상의 소리가 사라진다.','정적 속에서 들리는 휘파람','침묵은 상대가 아니라 내 거짓말 때문에 시작됐다.'],
 ['한 사람 더','할머니의 유품에서 우리 집 열쇠가 하나 더 나왔다.','문이 없는 방의 열쇠','집의 설계도에서 지운 작은 방에 가족의 기록이 있었다.'],
 ['너의 등번호','마지막 한 자리를 두고 다투던 두 사람이 한 팀이 된다.','서로 바뀐 등번호','우리가 이겨야 할 상대는 작년의 우리였다.']
];
const feelings=['설렘','경이','위로','두근거림','의심','긴장','당황','호기심'];
const reactions=['이렇게 가까워도 괜찮을까?','이 마법, 네가 걸었어?','잠깐 쉬어 가도 돼.','졸업하기 전에 꼭 말하고 싶었어.','누군가 증거를 바꿨어.','뛰어! 시간이 없어.','잠깐, 혹시 나만 몰랐어?','이 신호는 지구에서 왔어.'];
const resolutions=['이번엔 우리, 같이 가자.','문이 다시 열렸다. 그 너머에는…','끝내 한 사람의 발자국만 남았다.','그때, 첫 장면이 거꾸로 흘러가기 시작했다.'];
const events=[
 ['뒤집힌 사진','사진 뒤에 적힌 날짜가 이상했다.','이거, 내일 날짜잖아.'],
 ['마지막 빈자리','약속한 시간에 빈 의자만 남았다.','방금 전까지 여기 있었는데.'],
 ['숨겨 둔 쪽지','접힌 종이를 펼치자 낯익은 글씨가 보였다.','이 글씨, 네가 썼지?'],
 ['지워진 이름','명단의 마지막 줄이 새까맣게 지워져 있었다.','빛에 비춰 봐. 아직 읽혀.'],
 ['반쪽짜리 지도','두 장을 겹치자 새로운 길이 나타났다.','그러니까 둘이 같이 와야 했구나.'],
 ['사라진 열쇠','잠긴 문 앞에 작은 흠집이 남아 있었다.','누군가 우리보다 먼저 왔어.'],
 ['거짓말의 무게','처음 들었던 이야기와 순서가 달랐다.','한 번만 더, 솔직하게 말해 줘.'],
 ['돌아온 편지','보낸 적 없는 편지가 반송됐다.','봉투를 열어 봐. 네 이름이야.'],
 ['잊고 있던 노래','끊어진 멜로디의 뒷부분을 누군가 이어 불렀다.','이 노래를 어떻게 알아?'],
 ['거울 속 단서','거울에 비친 글자는 또렷했다.','처음부터 반대로 읽어야 했어.'],
 ['갈림길','여기서부터는 한 사람만 갈 수 있었다.','먼저 가. 꼭 따라갈게.'],
 ['늦은 대답','기다리던 답이 도착했을 땐 이미 너무 늦었다.','아직 끝나지 않았어.']
];
const transitions=['그 순간, 문밖에서 내 이름을 불렀다.','그런데 넌 왜 웃고 있는 거야?','그날 밤, 같은 신호가 또 왔다.','기다려. 하나가 더 있어.','이번에는 내가 찾으러 갈게.','뒤를 돌아보지 마.','이제는 전부 말해 줄 수 있어?','그럼 어제 만난 건 누구지?','딱 한 번만 나를 믿어 줘.','다음 약속은 오늘 자정이야.','아무에게도 말하지 않겠다고 약속해.'];
const recurring=['그 우산','답장','계약서','사진','멈춘 시계','휘파람','열쇠','등번호'];
const discoveries=['처음 본 곳을 기억해?','때문에 여기까지 왔어.','말이야, 우리 말고도 아는 사람이 있어.','이야기는 아무에게도 하지 않았어.','때문에 자꾸 같은 꿈을 꿔.','말인데, 네가 먼저 알아봤지?','하나로 모든 게 달라질 줄은 몰랐어.','말고 한 가지 더 떠오른 게 있어.'];
const periods=['새벽','점심 무렵','해 질 녘','깊은 밤','밤 열두 시','다음 날 아침','사흘 뒤','일주일 뒤','달이 뜰 무렵','그날 오후','비가 갠 뒤','첫눈이 오던 날','문을 닫을 무렵'];
const initial=()=>({
 title:hooks[0][0],author:'봄이',genre:0,theme:0,world:0,end:0,style:0,layout:0,bubble:0,cover:true,
 mode:0,source:'',synopsis:hooks[0][1],clue:hooks[0][2],twist:hooks[0][3],emotion:'설렘 → 의심 → 그리움 → 확신',ending:resolutions[0],
 count:12,cuts:4,characters:[{name:'윤하',look:'갈색 눈과 긴 밤색 웨이브, 흰 셔츠와 크림 니트 카디건, 청바지, 갈색 로퍼, 필름 카메라',personality:'호기심이 많고 솔직하다',face:0},{name:'이준',look:'가르마를 탄 검은 머리와 어두운 눈, 남색 롱코트와 흰 셔츠, 차콜 바지, 검은 구두',personality:'말수가 적고 다정하다',face:1},{name:'하린',look:'초록 눈과 분홍 단발, 청록 후드, 베이지 통바지와 흰 운동화, 둥근 돋보기',personality:'눈치가 빠르고 쾌활하다',face:2}]
});
function splitText(text){
 const blocks=text.trim().match(/[^.!?。！？\n]+[.!?。！？]*[”’"]?|[.!?。！？]+/gu)||[];
 const parts=[];
 for(let s of blocks){
   s=s.trim();
   while(s.length>64){
     const pos=s.lastIndexOf(' ',64);
     const size=pos>36?pos:64;
     parts.push(s.slice(0,size));s=s.slice(size).trimStart();
   }
   if(s)parts.push(s);
 }
 return parts;
}
function sceneFor(text,fallback){
 const key=[/벚꽃|우산|횡단보도/,/커피|카페|찻집/,/옥상|노을/,/왕궁|궁전|왕국/,/숲|나무|요정/,/도서관|책장/,/바다|기차|정거장|해변/,/우주|행성|은하/,/뒷골목|네온/].findIndex(r=>r.test(text));
 return key<0?fallback:key;
}
function chapter(c,i,source=[]){
 if(c.castVersion)return stageChapter(c,i,source);
 const last=i===c.count-1, first=i===0, reveal=i===Math.floor((c.count-1)*.75);
 const lane=places[c.world], [title,beat,reply]=events[(i+2*c.genre+c.theme)%events.length];
 const arc=c.emotion.split(/→|,|>|\n/).map(v=>v.trim()).filter(Boolean);
 const mood=arc[Math.round(i/Math.max(1,c.count-1)*(arc.length-1))]||feelings[c.genre];
 const rain=!c.mode&&!c.theme&&!c.world&&!c.genre&&first&&c.synopsis===hooks[0][1];
 let heading=first?(rain?'우산 아래 첫 만남':'낯선 시작'):last?'우리의 마지막 장':reveal?'뒤집힌 진실':title;
 if(i>=events.length&&!last&&!reveal)heading+=' · '+(1+Math.floor(i/events.length));
 const foreshadow=first?c.clue:reveal&&c.clue?'다시 떠오른 단서 — '+c.clue:beat;
 const twist=reveal?c.twist:'';
 const hook=last?c.ending:rain?'그 우산… 아직도 가지고 있었네.':transitions[(i*3+c.theme+c.genre)%transitions.length];
 const start=first?c.synopsis:periods[(i+c.world)%periods.length]+', '+shots[lane[i%lane.length]]+'. '+beat;
 const thread=recurring[c.theme]+' '+discoveries[(i+c.genre)%discoveries.length];
 const draft=[
   {text:start,who:-1},
   {text:first?(rain?'비, 그칠 것 같지 않은데.':reactions[c.genre]):reply,who:1},
   {text:first?foreshadow:i%5?thread:reactions[c.genre],who:0},
   {text:'',who:3}
 ];
 if(rain) {
   draft[0].text='내가 너를 다시 만난 날에도, 비가 내렸다.';
   draft[1].text='같이 쓰실래요?';
   draft[2].text='잠깐만요. 이 이니셜은…';
 }
 while(draft.length<c.cuts) {
   const n=draft.length;
   draft.splice(-1,0,{text:events[(i+n+c.theme)%12][n%2+1],who:n%3});
 }
 if(twist)draft.splice(-1,0,{text:twist,who:0});
 if(first&&!rain&&!c.mode){
   const parts=splitText(start);
   draft.splice(0,1,...parts.map(text=>({text,who:-1})));
 }
 let lines=source.length?source.map((s,j)=>{
   const who=c.characters.findIndex(p=>p.name&&s.startsWith(p.name));
   return {text:s,who:who>=0?who:/^[“"'‘]/.test(s)?j%2:-1};
 }):draft;
 if(c.mode&&!source.length){
   lines[0].text=start;
   lines[2].text=reactions[c.genre];
 }
 if(source.length){
   heading=source[0].slice(0,16);
   while(lines.length<c.cuts-1)lines.push({text:'',who:lines.length%2});
 }
 const cuts=lines.map(({text,who},j)=>{
   const bg=sceneFor(text,lane[(i+Math.floor(j/4))%lane.length]);
   return {text,who,bg:c.mode?sceneFor(text,bg):bg,pose:/슬픔|의심|절망|그리움|위기/.test(mood)?2:/기쁨|확신|행복/.test(mood)?1:0,
     scene:rain&&j<3?[1,2,3][j]:-1,variant:rain?0:(i*5+j*3)%12,description:''};
 });
 if(source.length){
   if(first&&c.clue)cuts.push({text:c.clue,who:-1,bg:lane[0],scene:-1,pose:0,variant:(i*7+3)%12,description:''});
   if(twist)cuts.push({text:twist,who:0,bg:lane[0],scene:-1,pose:2,variant:0,description:''});
   cuts.push({text:'',who:3,bg:lane[i%lane.length],scene:-1,pose:0,variant:(i*7+3)%12,description:''});
 }
 cuts.at(-1).text=hook;
 return {heading,mood,foreshadow,twist,hook,cuts,done:false};
}
function compose(c){
 const src=c.mode?splitText(c.source):[];
 const bins=Array.from({length:c.count},()=>[]);
 src.forEach((line,j)=>bins[src.length<c.count?Math.round(j*(c.count-1)/Math.max(1,src.length-1)):Math.floor(j*c.count/src.length)].push(line));
 return bins.map((lines,i)=>chapter(c,i,lines));
}
function newBook(c=initial()){
 if(!c.castVersion&&Object.entries(rainMeta).every(([key,v])=>c[key]===v)&&c.characters.every((p,i)=>!p.pic&&p.face===i))return rainBook(c);
 syncCast(c);c.seed=storyHash([storyKey(c),c.title,c.take||0].join("/"));
 return {version:2,c,draft:structuredClone(c),eps:compose(c),at:0,coverArt:'',scroll:0};
}
