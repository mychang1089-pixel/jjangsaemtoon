'use strict';
const roles=['주인공','상대역','조력자','조연','배경 인물'];
const castEnglish=["young woman, long black high ponytail with red scrunchie, white shirt under butter yellow vest","young man, wavy auburn hair, sky blue denim jacket over a white T-shirt","young woman with long dark purple hair in twin braids, round spectacles, lilac blouse","woman, neat chin length dark navy bob, golden star hairclip, mustard yellow hooded rain jacket over cream tee, holding one airmail envelope with blue and red striped edging","young male postman, short honey brown swept hair, dark teal peaked postman cap and matching dark teal collared shirt, tan crossbody satchel strap","older woman, short curly silver hair, round red glasses, coral coat over white blouse","woman, long silver-white hair, black ribbon choker, ornate emerald green dress, gold embroidery","man, dark wine-red hair, long black high collar jacket with gold chain clasp","woman, vivid purple updo, white high collar silk cape, gold leaf brooch","woman, short striking red pixie hair, black turtleneck under beige detective trench coat","young man, long straight black hair tied low, narrow black glasses, lavender dress shirt","older man, wavy salt and pepper hair, neatly trimmed beard, dark green corduroy blazer","woman, copper orange loose curls to shoulders, white daisy hair pin, pale blue sailor blouse","man, short ash blond hair, navy and white striped shirt, red neckerchief","young woman, dark brown straight hair with wispy bangs under wide straw hat, sunflower yellow sundress","young woman, long bright cyan high ponytail, black headphones around neck, white and cobalt techwear bomber jacket","young man, undercut platinum blond hair, black hoodie with neon lime seams","young woman, short blunt violet bob, yellow visor on forehead, fuchsia jacket","woman, dark brown hair in a single long braid draped over shoulder, ivory lace blouse, rust red apron","young man, soft black curly hair, round glasses, forest green sweater over cream collared shirt","grandmother, gray hair in a neat bun, lavender traditional Korean hanbok with white collar","athletic woman, short dark auburn ponytail, red sports headband, red and ivory track jacket","athletic man, spiky black hair, blue sports zip-up jacket with white piping","mature female coach, short side swept brown hair, whistle necklace, black tracksuit with orange piping"];
const roleLooks=[
 '검은 포니테일과 빨간 머리끈, 노란 니트 조끼','적갈색 웨이브, 흰 티와 데님 재킷','보랏빛 양 갈래 땋은 머리, 안경과 라일락 블라우스',
 '남색 단발과 별 머리핀, 노란 우비와 항공 편지','갈색 머리, 청록색 제복과 모자, 우편 가방','은빛 곱슬머리, 빨간 안경과 코랄 코트',
 '은발과 검은 리본, 금실 장식 초록 드레스','와인색 머리, 금장 체인이 달린 검은 제복','보라색 올림머리, 금빛 브로치와 흰 망토',
 '짧은 빨간 머리, 검정 목티와 트렌치코트','낮게 묶은 검은 머리, 안경과 연보라 셔츠','회색 수염과 웨이브, 짙은 녹색 재킷',
 '오렌지색 곱슬머리와 데이지 핀, 하늘색 세일러 블라우스','잿빛 금발, 줄무늬 셔츠와 빨간 스카프','갈색 긴 생머리와 밀짚모자, 노란 원피스',
 '하늘색 포니테일, 헤드폰과 푸른 테크웨어','백금발과 형광 연두색 장식의 검은 후드','보라색 단발, 노란 고글과 자홍색 재킷',
 '한쪽으로 땋은 갈색 머리, 흰 블라우스와 벽돌색 앞치마','검은 곱슬머리, 동그란 안경과 초록 스웨터','흰머리를 곱게 올린 쪽머리, 연보라 한복',
 '짧은 갈색 포니테일, 붉은 헤어밴드와 트레이닝복','검은 스포츠 컷, 흰 줄이 있는 파란 운동복','짧은 갈색 머리, 목에 건 호루라기와 검정 운동복'
];
const traits='좋아할수록 장난이 많아진다|오래전 약속도 기억한다|친구의 표정부터 살핀다|답이 올 때까지 포기하지 않는다|배달 약속은 반드시 지킨다|어려운 말은 수수께끼로 돌려 말한다|이름보다 명예를 지킨다|의심이 많지만 한번 믿으면 끝까지 간다|왕국의 비밀을 지킨다|작은 흔적도 놓치지 않는다|확실한 사실만 말한다|과거를 쉽게 털어놓지 않는다|마음이 급하면 바다로 달려간다|기다림에 익숙하다|웃음 뒤에 속마음을 감춘다|침묵에 예민하고 용감하다|규칙을 깨는 데 능하다|실험을 좋아한다|낯선 사람에게도 밥을 차려 준다|가족 앞에서만 무장 해제된다|손편지로 마음을 전한다|승부 앞에 물러서지 않는다|무심해 보여도 동료를 챙긴다|칭찬에 인색하지만 공정하다'.split('|');
const namePool='봄 유찬 다정 서우 도겸 은옥 세리아 루안 이리스 재이 서진 태오 여름 해준 소라 루미 제로 비비 다솜 은호 순임 나래 지완 지영 가을 하늘 아라 태린 민재 설아 한결 다온 이안 시온 라온 윤슬 별하 온유 연우 다인 로운 해나 우진 여울 수현 지안 지유 지후 예린 가람 수호 민서'.split(' ');
const sets=[
 '벚꽃 언덕|우산 손잡이|학교 계단|빗속 정류장|커피 두 잔|노을 옥상|카페|벚나무 사진|강변',
 '언덕 우체국|미래의 편지|접수 창구|우편 분류실|나비 우표|시계탑|비 오는 골목|빨간 우체통|편지가 날리는 하늘',
 '왕성|계약서|무도회장|비밀 금고|밀랍 봉인|왕궁 발코니|왕실 도서관|사라지는 사슬|장미 정원',
 '기억 보관소|찢어진 사진|기록실|긴 복도|파란 대문 사진|암실|닫힌 상점가|필름|열린 문',
 '바닷가 역|시계 두 개|대합실|부두|찢긴 차표|시계 수리점|등대|움직이는 시계|첫 기차',
 '미래 도시|파란 호루라기|녹음실|네온 골목|음파|빌딩 옥상|지하철역|깨진 헤드폰|고요한 새벽',
 '한옥 마당|열쇠|부엌|숨은 문|설계도|다락방|돌담길|그림 상자|정원',
 '달리기 트랙|배턴|체육관|탈의실|운동화|학교 옥상|관중석|초시계|결승선'
].map(s=>s.split('|'));
const motifs=[/우산|첫사랑|벚꽃|고백/,/우체|우편|우표|집배|편지|시간 여행|미래의 나/,/계약|마법|왕국|공주|황제|왕궁|서명/,/기억|탐정|사진|사건|추리|범인|필름/,/재회|바다|기차|시계|열차|등대/,/초능력|우주|네온|로봇|휘파람|능력|헤드폰/,/할머니|가족|유품|열쇠|한옥|어머니/,/라이벌|달리기|결승|선수|배턴|운동장|경기/];
function storyHash(s){
 let h=2166136261;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 return h>>>0;
}
function inferTheme(text,def){
 let score=0;
 motifs.forEach((r,i)=>{const n=(text.match(new RegExp(r.source,'g'))||[]).length;if(n>score){score=n;def=i}});
 return def;
}
function storyKey(d){return [d.region||0,d.theme,d.genre,d.world,d.mode,d.mode?d.source:d.synopsis].join('|')}
const inks=['한국 웹툰','클래식 순정','SD 캐릭터','흑백 극화','로맨스 판타지','액션 누아르','감성 수채','팝 컬러'];
// Each preset maps to an existing illustrated atlas. The last four use additional color treatment.
const inkBase=[0,1,2,3,1,3,0,2];
const inkEffect=['','','','','contrast(1.15) saturate(1.45) sepia(.16) hue-rotate(-18deg)','sepia(1) hue-rotate(164deg) saturate(2.6) contrast(1.3) brightness(.93)','contrast(.85) saturate(.77) brightness(1.15) sepia(.15)','saturate(1.8) contrast(1.23) hue-rotate(-12deg)'];
const inkPrompt=['Korean webtoon manhwa, fine expressive line art, polished cel shading','vintage romantic shojo manga, sparkling eyes','chibi comic illustration, thick outline, tiny body','black and white ink manga, angular features, screentone','Korean romance fantasy manhwa, jeweled highlights, ornate fabric, luminous delicate eyes','dramatic Korean action webtoon, angular jaw, deep navy ink shadows, dynamic hatching','watercolor slice of life webtoon, soft graphite edges, pastel light','pop art cartoon, bold contour, punchy colorful blocks'];
const castGroups=[
 ['작품 추천',[]],['전체',[]],['로맨스 · 학원',[0,1,2,3,4,12,13,14,18,19,21,22]],['판타지 · 중세',[6,7,8,27,28,29]],['미스터리 · 시대극',[9,10,11,30,31,32]],['SF · 액션',[15,16,17,21,22,23,29]],['일상 · 가족',[18,19,20,5,11,12,13,14,33,34,35]],['중년 · 노년',[5,11,20,23,28]]
];
function candidatesFor(d,index,group,gender){
 const t=settingOf(d),first=castBase(t);
 const main=[first,first+1,first+2,...extras[t]];
 const all=roleLooks.map((_,i)=>i).filter(i=>i<24||i>=27);
 const related=castGroups[[2,2,3,4,6,5,6,5,3,4,6][t]][1];
 const pool=group===0?[...new Set([...main,...related,...(t===8?[30,31,32]:t===9?[6,7,8]:all)])]:group===1?all:castGroups[group][1];
 const men=[1,4,7,10,11,13,16,19,22,28,29,31,34];
 return pool.filter(id=>(!gender||men.includes(id)===(gender===2))&&!d.characters.some((x,k)=>k!==index&&!x.pic&&x.actor===id));
}
const eras=['소재에 맞게','중세 유럽','19세기 런던','현대 브라질'];
const eraIdeas=[
 ['백작가의 유언장','가면을 쓴 기사','영지의 후계자','사라진 왕관','성벽 아래의 맹세','마녀의 인장','수도원의 기록','결투의 아침'],
 ['가면무도회','안개 속의 마차','오페라의 비밀','자정 열차','강변의 약속','멈춘 회중시계','저택의 초상','마지막 공연'],
 ['리우의 여름','미래에서 온 음반','무대 뒤의 계약','잃어버린 멜로디','다시 만난 해변','소리를 보는 아이','아버지의 기타','두 개의 밴드']
];
const eraHooks=[
 ['선대 백작의 유언장이 열리던 밤, 새 백작은 영지를 상속받는 대신 반역죄로 고발됐다.','사슴 문장이 거꾸로 새겨진 인장','진짜 유언장은 수도원에 보관된 영지민의 탄원서였다.'],
 ['런던의 가면무도회에서 사라진 가수를 본 사람은 악보 필사자 한 명뿐이었다.','장갑 안에 숨긴 오페라 표','사라진 가수는 가면을 벗고 관객석에 앉아 있었다.'],
 ['리우의 여름 축제 전날, 돌아가신 아버지의 미발표곡이 해변에서 흘러나왔다.','음반 뒷면에 그린 조개','아버지의 마지막 곡은 두 밴드가 함께 연주해야 완성된다.']
];
const westernNames='엘레나 에드먼드 아델라 아샤 아서 베아트리스 루아나 마테오 클라라 이사벨 펠릭스 오스카 비올라 올리버 루시 가브리엘 라파엘 소피아 마틸다 레온 다니엘'.split(' ');
const jobs=[
 '학생 선배 단짝 카페주인 동창','편지주인 집배원 우체국장 손님 우편직원','공주 왕자 마법사 기사 귀족','탐정 기록관 관장 목격자 의뢰인','여행자 수리공 친구 승객 역무원','능력자 연구원 해커 시민 기술자','손녀 손자 할머니 이웃 아저씨','선수 라이벌 코치 관중 심판',
 '영애 백작 기사 공작 왕녀','필사자 신사 가수 귀부인 손님','뮤지션 기타리스트 보컬 관광객 관객'
].map(x=>x.split(' '));
const extras=[[18,19],[12,10],[29,27],[18,19],[0,4],[10,9],[5,11],[2,19],[7,6],[27,11],[14,13]];
const extraLooks=['금발을 땋아 올린 머리, 보석관과 푸른 중세 귀족 드레스','짙은 갈색 머리와 수염, 자주색 더블릿과 모피 망토','짧은 곱슬머리, 판금 갑옷과 붉은 망토','검은 올림머리, 진주 귀걸이와 녹색 빅토리아풍 드레스','적갈색 머리, 실크해트와 연미복','꽃 장식 모자와 라일락색 드레스','곱슬머리, 노란 귀걸이와 빨간 민소매','짙은 곱슬머리와 수염, 흰 리넨 셔츠','금발 올림머리, 연두색 선글라스와 초록 블라우스'];
castEnglish.push('','','',...["adult medieval European countess with long honey blonde hair braided crown with circlet, deep blue velvet medieval gown with gold brocade sleeves","adult European count, wavy dark chestnut hair and groomed short beard, burgundy doublet and fur trimmed cloak with heraldic clasp","adult Black woman knight, short tight dark curls, polished late medieval plate armor with red mantle","adult South Asian woman, dark hair pinned up, emerald high-necked Victorian dress, pearl earrings","adult English gentleman, ginger swept hair and sideburns, midnight frock coat, gold waistcoat, cravat and black top hat","adult British woman with fair skin and brown curls in a bun, enormous ornate floral hat, lilac Victorian dress","adult Black Brazilian woman, warm dark skin and voluminous curly coily natural afro hair, red tank top and big yellow earrings","adult Mexican man tan skin, dark curly hair with stubble beard, open white linen shirt over blue tank top","adult blonde woman with freckles, messy bun, lime sunglasses on head and green blouse"]);
roleLooks.push(...initial().characters.map(x=>x.look),...extraLooks);
traits.push(...initial().characters.map(x=>x.personality),'가문보다 진실을 따른다','영지민을 위해 작위도 버릴 수 있다','충성을 맹세하면 끝까지 지킨다','관찰력이 날카롭다','예절과 명예를 중시한다','무대에서 가장 솔직하다','낙천적이고 대담하다','말보다 노래가 편하다','낯선 곳에서도 금방 친해진다');
sets.push(...['영주의 성|유언장|대연회장|지하 감옥|사슴 인장|성벽|수도원|왕관|영지','템스강|가면 초대장|무도회장|가스등 골목|회중시계|기차역|오페라 극장|공연 표|런던의 새벽','리우 해변|파란 음반|녹음실|색색의 계단|마이크|노을 바다|축제 무대|기타|아침 해변'].map(x=>x.split('|')));
function settingOf(d){
 const text=d.mode?d.source:d.synopsis;
 if(d.region)return 7+d.region;
 if(/중세|백작|영애|공작가|영주|기사단/.test(text))return 8;
 if(/빅토리아|19세기|런던/.test(text))return 9;
 if(/브라질|리우데자네이루/.test(text))return 10;
 return !d.mode&&text===hooks[d.theme][1]?d.theme:inferTheme(text,[0,2,6,7,3,7,4,5][d.genre]);
}
function castBase(t){return t<8?3*t:27+(t-8)*3}
function sceneWorld(d){return d.setting>=8?eras[d.setting-7]:worlds[d.world]}
function ideaOf(d){
 if(!d.region)return hooks[d.theme];
 const e=d.region-1,theme=d.theme;
 const premise=theme===0?eraHooks[e][0]:[
 ['','가면을 쓴 기사가 내일의 처형 명단을 들고 성으로 돌아왔다.','영지를 물려받으려면 적대 가문과 비밀 서약을 맺어야 한다.','왕관을 지키던 기사는 지난밤의 기억을 잃었다.','전쟁터에서 헤어진 두 사람이 성벽 아래에서 다시 만났다.','영애는 인장을 만지면 거짓 맹세를 들을 수 있다.','수도원의 출생 기록에서 선대 백작의 이름이 사라졌다.','두 후계자가 백작위를 두고 결투를 신청했다.'],
 ['','안개 속 마차가 십 년 전 런던으로 나를 데려갔다.','오페라 주역을 얻는 대가로 목소리를 빌려주기로 했다.','자정 열차에서 내 이름만 기억나지 않는다.','템스강 다리 위에서 첫사랑을 다시 만났다.','회중시계를 멈추면 남의 속마음이 들린다.','저택의 초상화는 어머니와 같은 얼굴이었다.','두 가수가 마지막 공연의 주역을 두고 겨룬다.'],
 ['','축제에서 십 년 뒤의 내 노래가 흘러나왔다.','무대에 서려면 친구의 이름으로 노래해야 한다.','유일하게 기억나는 멜로디를 찾아 해변에 왔다.','떠났던 연인이 여름 축제에 돌아왔다.','음악이 시작되면 소리가 색으로 보인다.','아버지의 기타 속에서 낯선 가족사진이 나왔다.','결승 무대의 두 밴드가 한 곡을 골랐다.']
 ][e][theme];
 return [eraIdeas[e][theme],premise,...eraHooks[e].slice(1)];
}
function applyIdea(d){
 const auto=!d.title||hooks.some(x=>x[0]===d.title)||eraIdeas.flat().includes(d.title);
 const idea=ideaOf(d);
 if(auto)d.title=idea[0];
 if(!d.mode)[,d.synopsis,d.clue,d.twist]=idea;
}
function draftNames(d,t){
 const text=d.mode?d.source:d.synopsis,names=[];
 const rx=new RegExp('('+jobs[t].join('|')+')\\s+([가-힣A-Za-z]{2,12})(?=[\\s:：,.”!?]|$)','g');
 for(const [,role,raw] of text.matchAll(rx)){
   const name=raw.replace(/(에게|은|는|이|가|와|과|을|를|의)$/,'');
   if(name.length>1&&!/혼자|앞에|뒤에|몰래|함께|유언장|돌아|있었|조용|말했|갑자기/.test(name))names[jobs[t].indexOf(role)]=name;
 }
 for(const [,n] of text.matchAll(/(?:^|\n)\s*([가-힣A-Za-z]{1,20})\s*[:：]/g)){
  if(names.includes(n)||jobs[t].includes(n)||['내레이션','해설','장면','지문','작가'].includes(n))continue;
  const i=[0,1,2,3,4].find(k=>!names[k]);if(i!==undefined)names[i]=n;
 }
 return names;
}
function actorsIn(c,text){
 const ids=[];
 for(const [i,p] of c.characters.entries()){
  const words=[p.name,p.role,p.scriptName].filter(Boolean);
  const pos=Math.min(...words.map(n=>{const k=text.indexOf(n);return k<0?Infinity:k}));
  if(pos!==Infinity)ids.push([i,pos]);
 }
 return ids.sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
}
function chooseName(except,start,setting=0){
 const pool=setting>=8?westernNames:namePool;
 start??=Math.floor(Math.random()*pool.length);
 for(let j=0;j<pool.length;j++){
  const name=pool[(start+j)%pool.length];if(!except.includes(name))return name;
 }
}
function outfit(id){
 return {actor:id,name:id>=27?westernNames[id-27]:namePool[id],look:roleLooks[id],personality:traits[id],face:id%3};
}
function nextActor(id,except,t){
 const pool=t===8?[27,28,29,6,7,8]:t===9?[30,31,32,11,27,28,8]:t===10?[33,34,35,12,13,14,0,1]:roleLooks.map((_,i)=>i).filter(i=>i<24&&i%3===id%3);
 const choices=pool.filter(i=>i!==id&&!except.includes(i));
 return choices[Math.floor(Math.random()*choices.length)]??id;
}
function assignCast(d,shuffle=false){
 const source=d.mode?d.source:d.synopsis,custom=d.mode||source!==ideaOf(d)[1];
 const hash=storyHash(source),t=settingOf(d);
 const names=draftNames(d,t),old=d.characters,base=initial().characters;
 const keep=old.map((p,i)=>p.locked||(!d.castVersion&&(p.pic||p.sheet||p.look!==base[i]?.look||p.face!==i)));
 const ids=old.map(p=>p.actor??(24+p.face)),used=ids.filter((_,i)=>keep[i]&&!shuffle);
 const retained=old.map((p,i)=>p.manualName||!d.castVersion&&p.name!==base[i]?.name?p.name:'');
 const busy=retained.filter(Boolean);
 const lineup=[castBase(t),castBase(t)+1,castBase(t)+2,...extras[t]];
 if(custom&&t<8&&!motifs[t].test(source)){
  for(let i=0;i<3;i++)lineup[i]=((t+1+(hash>>>(i*6))%7)%8)*3+i;
 }
 d.characters=lineup.map((id,i)=>{
   const fixed=keep[i]&&!shuffle;
   if(shuffle||used.includes(id))id=nextActor(ids[i]??id,used.concat(shuffle?[]:lineup.slice(i+1)),t);
   const person=fixed?{...old[i],actor:ids[i],locked:true}:outfit(id);
   person.role=fixed&&old[i].role?old[i].role:jobs[t][i];person.ink=d.ink||0;person.scriptName=names[i]||'';
   if(used.includes(person.actor)&&!fixed)Object.assign(person,outfit(nextActor(person.actor,used,t)));
   used.push(person.actor);
   if(retained[i]){person.name=retained[i];person.manualName=true}
   else{
    const start=t>=8?(i<3?(t-8)*3+i:[10,9][i-3]+(t-8)*3):custom?hash%51+i:i<3?t*3+i:24+(t*2+i-3)%24;
    person.name=names[i]&&!busy.includes(names[i])?names[i]:chooseName(busy.concat(names),shuffle?undefined:start,t);
    busy.push(person.name);
   }
   if(!fixed&&(shuffle||custom)){const dl=dynamicLook(d,i,(hash>>>(i*4))+(shuffle?Date.now()%10000:1));person.look=dl.look;person.aiLook=dl.aiLook;}
   return person;
 });
 if(t>=8&&!custom&&!shuffle&&!old.some(p=>p.locked||p.manualName)){
  const lead=[0,2,1,0,2,0,1,2][d.theme];
  if(lead)[d.characters[lead],d.characters[0]]=[d.characters[0],d.characters[lead]];
 }
 d.castVersion=1;d.setting=t;d.castKey=storyHash(storyKey(d));
}
function syncCast(d){
 if(!d.castVersion||d.castKey!==storyHash(storyKey(d)))assignCast(d);
}
function sceneLabels(c){return c.castVersion?sets[c.setting]:shots}
function spokenBy(c,text){return c.characters.findIndex(p=>text.startsWith(p.name)||p.role&&text.startsWith(p.role)||p.scriptName&&text.startsWith(p.scriptName))}
function lineupOf(p){return p.people??(p.who===3?[0,1]:p.who<0?[]:[p.who>3?p.who-1:p.who])}
function labelsOf(c,p){return lineupOf(p).map(i=>c.characters[i]?.name).join(' · ')||'풍경'}
const postArc=`열 해 늦은 답장|어제 보낸 편지에 십 년 뒤의 내가 답장을 썼다.|내 글씨야. 끝에 삐친 받침까지.|그 우표는 아직 발행되지 않았어요.
나비의 날개|봉투 위 보라색 나비가 한 번 날갯짓했다.|날개 아래를 보세요. 날짜가 있어요.|내일 오후 네 시에 여길 떠나라니.
네 시 정각|나는 네 시까지 창구 앞을 지켰다.|종이 울릴 때까지 여기 있어도 돼요?|네 번째 종소리와 함께 집배원이 사라졌다.
빈 가방|분류실 의자에는 빈 가방만 남았다.|원래 여기서 일하는 사람은 나 하나야.|그럼 내게 편지를 준 사람은 누구죠?
배달 기록|십 년 치 장부를 뒤져 낯익은 서명을 찾았다.|이 서명은 올해가 아니라 십 년 뒤 칸에 있어.|빨간 우체통 안에서 누가 문을 두드렸다.
두 번의 노크|두 번 두드리자 우체통 너머에서 대답이 왔다.|내 목소리 들려요? 여기선 십 년이 지났어요.|그쪽에도 이 언덕이 있어요?
사라진 언덕|수화기처럼 차가운 우체통에 귀를 댔다.|여기는 내일 철거될 마지막 우체국이에요.|그럼 우리가 쓸 수 있는 시간은 오늘뿐이야.
반송 실험|나는 빈 봉투에 물음표 하나를 그렸다.|그쪽에 도착하면 동그라미를 그려 보내요.|돌아온 봉투엔 검은 줄이 그어져 있었다.
지워진 주소|검은 줄 아래 남은 건 주소 끝의 숫자 하나.|이건 번지가 아냐. 분류함 번호지.|7번 함에는 내 어린 시절 편지가 있었다.
보내지 못한 말|열 살의 나는 미래의 나에게 묻고 있었다.|아직도 그림을 그려? 아니면 그만뒀어?|편지 속에는 내가 그린 보라색 나비가 있었다.
우표의 원화|날개 한쪽에 번진 물감까지 똑같았다.|내 그림이 왜 미래의 우표가 된 거지?|그 그림, 내가 공모전에 보냈어.
늦은 응원|나는 오래전 접었던 꿈을 떠올렸다.|네가 버린 종이를 주운 게 내 첫 배달이었지.|그럼 첫 편지는 누가 보낸 거예요?
소인의 방향|도장은 봉투가 아니라 편지지 안쪽에 찍혀 있었다.|이거 반송된 거예요. 답장이 아니라.|접힌 모서리에 다른 이름이 보였다.
두 번째 봉투|빗물에 풀린 풀이 두 겹의 종이를 갈랐다.|안에 봉투가 하나 더 있었어.|받는 사람 칸에는 집배원의 이름이 있었다.
마지막 근무|시계탑의 긴 바늘이 뒤로 한 칸 움직였다.|내가 마지막 배달을 끝내면 여긴 닫혀요.|그래서 내 편지를 숨겼어요?
약속을 어긴 이유|우체통은 한참 동안 조용했다.|당신이 떠나야 내가 돌아올 수 있대요.|그 말을 쓴 사람은 미래의 나였다.
뒤집힌 봉투|나는 봉투를 안팎으로 뒤집었다.|우리가 주소를 잘못 읽고 있었어요.|보낸 사람 위에 받는 사람 딱지가 붙어 있었다.
진짜 수신인|편지의 수신인과 발신인이 뒤바뀌어 있었다.|떠나야 할 사람은 당신이 아니라 나였어요.|우체통 안에서 마지막 종이 울리기 시작했다.
한 장의 여백|나는 빈 편지지를 꺼냈다.|이제부터 쓰는 건 예언이 아니야.|미래의 나에게 처음으로 부탁을 적었다.
대신 전해 줘|내 부탁은 딱 한 줄이었다.|우체국이 사라져도 이 우체통은 남겨 줘.|나비가 봉투에서 떨어져 날아올랐다.
네 번째 종|네 번째 종이 울리기 직전 나는 언덕을 달렸다.|이번엔 내가 배달할게요!|빗속에 청록색 모자가 보였다.
돌아온 목소리|우체통 건너편에서 손 하나가 불쑥 나왔다.|늦어서 미안해요. 길을 좀 돌아왔어요.|그 손에 열 살의 내가 보낸 그림이 들려 있었다.
첫 발행일|십 년 뒤, 언덕에 작은 전시장이 문을 열었다.|오늘이 당신 나비 우표가 처음 나오는 날이에요.|입구에는 낡은 빨간 우체통이 서 있었다.
오늘의 우체통|우체통을 열자 열 살의 내가 쓴 질문이 있었다.|응. 나는 아직도 그림을 그려.|이번엔 답장을 미루지 않았다.`.split('\n').map(x=>x.split('|'));
const propLines=[
 ['이 우산, 어디서 났어?','비가 멎으면 돌려주려고 했어.','손잡이에 왜 네 이름이 있어?','그날 먼저 손을 내민 건 너였어.'],
 ['이 편지, 정말 내게 온 거예요?','우표를 자세히 보세요.','잉크가 마르기도 전에 답장이 왔어.','나비가 움직이면 배달이 시작돼요.'],
 ['내 이름을 쓰면 넌 누가 되지?','자정이 지나면 알게 될 거야.','밀랍 아래 또 다른 서명이 있어.','이 왕국엔 이름이 없는 왕이 있어.'],
 ['사진 속 대문을 본 적 있어요?','빛에 비춰야 보여요.','그날을 기억하는 사람이 한 명 더 있어.','필름엔 지울 수 없는 게 남아요.'],
 ['시계를 왜 두 개나 가지고 있어?','기차를 한 대만 더 기다리자.','이 표는 반대편 승강장 거야.','우린 같은 파도 소리를 듣고 있었어.'],
 ['방금 그 소리, 너도 들었어?','입을 다물어도 파형이 움직여.','거짓말하면 세상이 조용해져.','정적을 녹음해 봤어. 들어 볼래?'],
 ['이 열쇠에 맞는 문이 없어.','할머니가 남긴 그림을 펼쳐 봐.','설계도와 방 개수가 달라.','벽 뒤에서 바람이 불어와.'],
 ['이 배턴은 절대 놓치지 마.','결승선까지만 날 믿어.','등번호가 왜 내 것과 바뀌었지?','작년 기록을 같이 깨 보자.']
];
const propTest=[/우산|이니셜/,/편지|봉투|답장/,/서명|계약서/,/사진/,/시계/,/호루라기|휘파람/,/열쇠/,/배턴/];
const clueTest=[/커피/,/우표|나비/,/밀랍|봉인/,/대문|주소/,/차표|승강장/,/파형|음파/,/설계도/,/운동화/];
const keyTest=[/벚나무/,/우체통/,/사슬/,/필름/,/초침/,/헤드폰/,/상자|그림/,/초시계/];
propLines.push(
 ['백작님, 이 유언장을 보셨습니까?','영지를 넘기라는 명령에는 응하지 않겠소.','기사단이 성문을 봉쇄했습니다.','인장을 훔친 자는 이 성 안에 있어.'],
 ['가면 뒤의 얼굴을 보셨어요?','마지막 기차를 놓칠 순 없어요.','극장에 빈자리가 하나 있어요.','초대장에 내 이름이 왜 있죠?'],
 ['이 음반을 어디서 구했어요?','마이크를 하나 더 준비해 줘.','이 멜로디를 기억해?','해변에서 다시 맞춰 보자.']
);
propTest.push(/유언장|서약/,/가면|초대장/,/음반/);
clueTest.push(/인장|반지/,/회중시계|장갑/,/마이크/);
keyTest.push(/왕관/,/표|장미/,/기타/);
function sceneIndex(t,text,fallback){
 const prop=[propTest,clueTest,keyTest].findLastIndex(a=>a[t].test(text));
 if(prop>=0)return prop*3+1;
 const i=sets[t].findIndex(place=>place.split(' ').some(x=>x.length>1&&text.includes(x)));
 return i<0?fallback:i;
}
function stageChapter(c,i,source){
 const t=c.setting,first=i===0,last=i===c.count-1,reveal=i===Math.floor((c.count-1)*.75);
 const progress=i/Math.max(1,c.count-1),arc=c.emotion.split(/→|,|>|\n/).map(v=>v.trim()).filter(Boolean);
 const mood=arc[Math.round(progress*(arc.length-1))]||feelings[c.genre];
 const custom=c.mode||c.synopsis!==ideaOf(c)[1],post=!custom&&t===1&&c.count<=24;
 const beat=post?postArc[Math.round(progress*23)]:null;
 const sequence=propLines[t],placesHere=[0,2,3,5,6,8],detail=[1,4,7];
 const seed=c.seed??storyHash(storyKey(c)),loc=placesHere[(i+seed%6)%6];
 const title=sets[t][i%2?loc:detail[i%3]];
 const heading=source[0]?.slice(0,16)||beat?.[0]||(first?sets[t][0]:last?'마지막 선택':reveal?'뒤집힌 진실':title+' · '+periods[i%13]);
 const foreshadow=first?c.clue:beat?.[1]||periods[i%13]+', '+title+'.';
 const twist=reveal?c.twist:'';
 const hook=last?((c.ending===resolutions[0]&&post&&c.count>1)?beat[3]:c.ending):beat?.[3]||(!custom&&i%2===0?sequence[(i+2)%4]:transitions[(i*3+t+c.genre)%transitions.length]);
 let lines=[];
 if(source.length){
  lines=source.map((text,j)=>{
   const ix=spokenBy(c,text);
   return {text,who:ix>=0?ix>=3?ix+1:ix:/^[“"'‘]/.test(text)?j%2:-1};
  });
 }else if(custom){
  lines=(first&&!c.mode?splitText(c.synopsis):[foreshadow]).map(text=>({text,who:-1}));
  lines.push({text:reactions[c.genre],who:0});
 }else{
  const start=first?c.synopsis:beat?.[1]||foreshadow;
  lines=[{text:start,who:-1},{text:beat?.[2]||sequence[i%4],who:post?[0,1,0,2,2,1,1,0,2,0,0,2,1,0,1,1,0,1,0,0,0,1,1,0][postArc.indexOf(beat)]:i%3}];
  lines.push({text:first?c.clue:twist&&twist!==start?twist:'',who:-1});
 }
 if(custom&&first&&c.clue)lines.push({text:c.clue,who:-1});
 if(custom&&twist)lines.push({text:twist,who:-1});
 while(lines.length<c.cuts-1){
  const j=lines.length;
  lines.push({text:'',who:[0,1,-1,2,3][(j+i)%5]});
 }
 lines.push({text:hook,who:last||post&&i%2? -1:post&&first?1:3});
 const cuts=lines.map(({text,who},j)=>{
  const key=storyHash([seed,i,j,text].join('/')),variant=key%99991;
  const end=j===lines.length-1;
  let bg=sceneIndex(t,text,j===0?first?0:loc:j===2?detail[(i+1)%3]:placesHere[(i+j+seed)%6]);
  if(!custom&&first&&j===0)bg=0;
  if(!custom&&first&&j===2)bg=sceneIndex(t,c.clue,1);
  if(!custom&&i&&j===2&&!text)bg=detail[i%3];
  const pose=/[?!？！]|의심|위기|불안|왜|사라/.test(text)?2:/기쁨|웃|행복|고마/.test(text)||last&&c.end===0?1:key%4===1?1:0;
  const object=detail.includes(bg);
  let action=-1;
  if(!custom&&t<8&&c.count>1){
   const slot=[0,.1,.22,.35,.52,.66,.8,1].map(x=>Math.round(x*(c.count-1))).indexOf(i);
   if(j===(slot===0?0:slot===7?lines.length-1:1)&&slot>=0){
    action=slot+1;
    if(action===8&&c.end!==0)action=-1;
    if(action>0&&slot!==0&&slot!==7)who=[-1,-1,1,3,2,0,1,0,3][action];
   }
  }
  const ambient=t<8&&!object&&action<0&&c.world>0&&(j===0||key%4===0);
  let people=actorsIn(c,text);
  if(people.length===0)people=lineupOf({who});
  if(!custom&&!object&&j===0&&action<0&&!people.length)people=[3,4];
  if(!custom&&first&&j===1&&t===8)people=[0,1,2];
  if(action===1)people=[0];
  if(!custom&&j===1&&people.length===1&&i%3===1&&action<0&&!people.includes(3+i%2))people.push(3+i%2);
  if(custom&&text&&people.length===0&&/두 사람|둘이|마주|함께/.test(text))people=[0,1];
  if(custom&&text&&people.length===0&&/군중|사람들|관중|행인/.test(text))people=[3,4];
  if(custom&&source.length&&j<source.length&&people.length===0&&/나는|내가|나를|그녀|주인공/.test(text))people=[0];
  if(custom&&source.length&&j<source.length&&people.length===0&&/그는|그가/.test(text))people=[1];
  if(!custom&&j===0&&action<0&&i%3===2&&people.length<2&&!object)people.push(3,4);
  return {text,who,bg,pose,variant,scene:-1,action,ambient,people:[...new Set(people)],description:'',
   framing:object&&who<0?'insert':who<0||key%3===0?'wide':'full',letter:who===1?'right':end?'after':who===0?'left':'before',gap:end?60:14};
 });
 return {heading,mood,foreshadow,twist,hook,cuts,thumb:i%cuts.length,done:false};
}
const appearanceTerms=[
 [/은발|은빛 머리|흰머리|백발/,'silver hair',[5,6,20]], [/금발|금빛 머리|노란 머리/,'blonde hair',[13,16,27,35]], [/빨간 머리|적발|붉은 머리/,'red hair',[1,9,12,31]], [/검은 머리|흑발|검정 머리/,'black hair',[0,10,14,19,22,30]], [/푸른 머리|파란 머리|하늘색 머리/,'blue hair',[3,15]], [/단발|짧은 머리/,'short bob haircut',[3,9,17,21,23]], [/긴 머리|장발|긴 생머리/,'long hair',[6,14,15,18]], [/곱슬|웨이브/,'curly hair',[1,5,11,12,19,29,33,34]], [/안경/,'glasses',[2,5,10,19,35]], [/수염/,'bearded',[11,28,34]], [/주근깨/,'freckles',[]], [/푸른 눈|파란 눈|벽안/,'blue eyes',[]], [/초록 눈|녹색 눈/,'green eyes',[]], [/금안|황금빛 눈/,'amber eyes',[]], [/둥근 얼굴|동그란 얼굴/,'round face',[]], [/날카로|날카로운 눈매/,'sharp cheekbones and piercing eyes',[]], [/엘프|요정/,'pointed elf ears',[6,7,8]], [/고양이 귀/,'cat ears',[]], [/왕녀|영애|공주|여왕|드레스/,'noblewoman wearing embroidered gown',[6,8,27,30,32]], [/백작|공작|황제|왕자/,'aristocrat in royal court attire',[7,28,31]], [/기사|갑옷/,'medieval knight in plate armor',[29]], [/마법|마녀/,'fantasy sorcerer',[6,7,8]], [/한복|조선/,'traditional Korean hanbok',[20]], [/학생|학교|교복/,'school uniform',[0,1,2]], [/집배원|우체국|편지/,'postal worker',[3,4,5]], [/탐정|형사|사건/,'detective in a trench coat',[9,10,11]], [/운동선수|육상|축구/,'athletic tracksuit',[21,22,23]], [/우주|사이버|미래 도시/,'futuristic techwear',[15,16,17]], [/할머니|노년|노인|할아버지/,'elderly',[5,11,20]], [/중년|40대|50대/,'middle aged',[11,23,28]], [/20대|청년/,'young adult',[]], [/다정|밝은|명랑/,'gentle smile',[]], [/차가운|냉정/,'cold stare',[]], [/빨간 망토|붉은 망토/,'crimson cloak',[29]], [/파란 드레스|푸른 드레스/,'blue dress',[27]], [/검은 코트/,'black coat',[7]], [/분홍 머리|분홍색 머리/,'pink hair',[]]
];
function portraitMatches(d,index,group,gender,description){
 const actor=d.characters[index];
 const source=(d.mode?d.source:d.synopsis)||'';
 const lines=source.split(/[.!?。\n]/).filter(x=>[actor.name,actor.scriptName,actor.role].some(y=>y&&x.includes(y)));
 const focus=description||lines.join(' ').slice(0,420)||(index===0?source.split(/[.!?。\n]/)[0]:'')||actor.role;
 const sex=gender||(/여성|여주인공|여자|소녀|할머니|공주|영애|여왕|왕녀|마녀/.test(focus)?1:/남성|남주인공|남자|소년|할아버지|왕자|황제/.test(focus)?2:0);
 const role=actor.role||roles[index];
 const pool=candidatesFor(d,index,description&&group===0?1:group,sex);
 const ids=pool.length||group||gender?pool:candidatesFor(d,index,1,sex);
 const rows=ids.map((id,i)=>{
  const tags=appearanceTerms.filter(([rx,,list])=>list.includes(id)&&rx.test(focus));
  const roleHits=appearanceTerms.filter(([rx,,list])=>list.includes(id)&&rx.test(role)).length;
  const hair=appearanceTerms.slice(0,5).some(([rx,,list])=>rx.test(focus)&&list.includes(id));
  const score=tags.length*12+(hair?24:0)+roleHits*4+(!group&&id===actor.actor?3:0)+1/(1+i);
  return {id,score,reason:tags.map(([rx])=>focus.match(rx)[0]).slice(0,3).join(' · ')};
 });
 return rows.sort((a,b)=>b.score-a.score);
}


function dynamicLook(d, index, seed){
 const men=[1,4,7,10,11,13,16,19,22,28,29,31,34];
 const actorId=d.characters?.[index]?.actor;
 const isMan=actorId!=null?men.includes(actorId):((index+seed)%2===1);
 const t=typeof settingOf==='function'?settingOf(d):0;
 const h=(storyHash((d.mode?d.source:d.synopsis)||'')^(seed*2654435761)^(index*97531))>>>0;
 const hairKo=isMan
  ?['단정한 숏컷','내린 앞머리 댄디컷','자연스러운 웨이브펌','살짝 넘긴 가르마펌','투블럭 울프컷','곱슬기 있는 짧은 머리']
  :['어깨에 닿는 레이어드 컷','긴 생머리','자연스러운 웨이브 펌','높게 묶은 포니테일','턱선 길이 단발','반묶음 머리','양갈래 땋은 머리'];
 const hairEn=isMan
  ?['neat short hair','soft parted bangs','wavy textured hair','swept-back hair','modern layered cut','short curly hair']
  :['shoulder-length layered hair','long straight hair','soft wavy hair','high ponytail','chin-length bob','half-up hair','braided hair'];
 const colorKo=['짙은 흑발','초코 브라운','애쉬 그레이','와인 브라운','밀크티 베이지','네이비 블랙','구릿빛 갈색','은빛 백발'];
 const colorEn=['jet black','dark chocolate brown','ash gray','burgundy brown','warm honey blonde','midnight navy','copper brown','silver-white'];
 const exprKo=['맑고 다정한 눈빛','장난기 어린 미소','차분하고 지적인 인상','씩씩하고 당찬 표정','신비롭고 깊은 눈매','따뜻하고 부드러운 인상'];
 const exprEn=['bright gentle eyes','playful warm smile','calm intelligent gaze','confident bright expression','mysterious deep eyes','soft warm expression'];
 const outfitSets=[
  [['크림색 니트 가디건과 흰 셔츠','청재킷과 흰 티셔츠','베이지 트렌치코트와 터틀넥','네이비 교복 블레이저','연하늘 린넨 셔츠와 슬랙스','검정 후드집업과 데님'],['cream knit cardigan over white shirt','sky-blue denim jacket over white tee','beige trench coat over turtleneck','neat navy school blazer','light blue linen shirt','casual hoodie and denim']],
  [['자수가 놓인 에메랄드 로브','금빛 장식의 네이비 제복','은빛 망토와 흰 튜닉','가죽 흉갑과 붉은 망토','별무늬 마법사 코트'],['embroidered emerald fantasy robe','navy royal uniform with gold trim','silver cloak over white tunic','leather armor with crimson cape','starry sorcerer coat']],
  [['네온 포인트 테크웨어 재킷','화이트 우주복 스타일 점퍼','사이버 고글과 블랙 코트','메탈릭 실버 베스트'],['neon-trimmed techwear jacket','sleek white sci-fi jacket','black cyber coat','metallic silver vest']],
  [['어두운 차콜 코트와 머플러','체크무늬 빈티지 재킷','검정 가죽 재킷과 셔츠','회색 가디건과 넥타이'],['dark charcoal detective coat','vintage plaid jacket','black leather jacket','gray cardigan with tie']],
  [['전통 한복 두루마기','파스텔 생활한복 저고리','서양식 클래식 정장','단아한 비단 도포'],['traditional Korean hanbok durumagi','pastel modern hanbok','classic 19th-century formal suit','elegant silk robe']]
 ];
 const oIdx=(t===2||t===8)?1:(t===5||t===7)?2:(t===3||t===9)?3:(t===10)?4:0;
 const accKo=['둥근 안경','은빛 헤어핀','목에 건 헤드폰','체크 머플러','작은 가죽 크로스백','손목시계','빈티지 펜던트','담백한 노타이 스타일'];
 const accEn=['round glasses','silver hairpin','headphones around neck','knit scarf','leather crossbody bag','classic wristwatch','delicate pendant','clean minimalist look'];
 const hi=(h>>>3)%hairKo.length, ci=(h>>>7)%colorKo.length, ei=(h>>>11)%exprKo.length;
 const oi=(h>>>15)%outfitSets[oIdx][0].length, ai=(h>>>19)%accKo.length;
 const ageKo=index===4?'중후한 ':((h>>>22)%5===0?'성숙한 ':'');
 const ageEn=index===4?'middle-aged ':(isMan?'young Korean man':'young Korean woman');
 return {
  look: ageKo+colorKo[ci]+' '+hairKo[hi]+', '+outfitSets[oIdx][0][oi]+', '+accKo[ai]+', '+exprKo[ei],
  aiLook: ageEn+', '+colorEn[ci]+' '+hairEn[hi]+', '+outfitSets[oIdx][1][oi]+', '+accEn[ai]+', '+exprEn[ei]
 };
}
