/* ---------- 항목 1 구성 확인, 항목 2 내 구성 설명. 장면마다 t: 장면 안 시각, b: 답변이 시작하는 시각들 ---------- */
const PUBLIC='http://'+DATA.ip,BODY={};

/* 1-1: 만든 순서대로 카드가 쌓이고 오른쪽 구성도가 채워진다 (list-stack-press) */
const PARTS=[['VPC','create-vpc','10.0.0.0/16'],['Public Subnet','create-subnet','10.0.1.0/24, 퍼블릭 IP 자동'],['Internet Gateway','attach-internet-gateway','VPC에 연결'],['Route Table','create-route','0.0.0.0/0 → igw']];
BODY['1-1']=(t,b)=>{const landed=b.map(x=>x+.75),press=landed.reduce((s,a,i)=>s+(i?10*pulse(t,a,a+4*F,a+10*F):0),0);
 PARTS.forEach(([name,verb,value],i)=>{const q=clamp((t-b[i])/.75);if(q<=0)return;const z=1-out(q),y=300+i*168+z*640+(t>landed[i]+.01&&i<turn(t,b)?press:0);
  ctx.save();ctx.translate(660,y);ctx.rotate((i%2?1:-1)*2.2*z*Math.PI/180);card(-560,-72,1120,144,20,C.white,turn(t,b)===i?C.main:C.line,z);text(String(i+1),-520,0,56,C.main,{mono:1,w:600});text(name,-450,-24,44,C.ink,{w:700});text('aws ec2 '+verb,-450,32,28,C.mute,{mono:1});label(value,524,0,32,C.main,430,{a:'right',w:600});check(-514,0,0,0);ctx.restore()});
 const on=i=>appear(t,b[i]+.5,.6),hot=i=>turn(t,b)===i?C.main:C.line;
 fade(on(0),()=>{box(1310,340,510,560,24,C.white,hot(0),4,[14,10]);text('VPC',1336,376,28,C.mute,{w:600})});
 fade(on(1),()=>{box(1350,560,430,300,20,C.tint,hot(1),4);text('Public Subnet',1376,598,28,C.mute,{w:600});box(1450,680,230,110,16,C.white,C.line,2.5);text('EC2 자리',1565,736,30,C.mute,{a:'center',w:600})});
 fade(on(2),()=>{box(1465,290,200,96,16,C.main);text('IGW',1565,339,38,C.white,{a:'center',w:700})});
 const go=seg(t,b[3]+.6,b[3]+1.5);if(go>0){line(1565,680,1565,lerp(680,412,go),C.main,7);if(go>=1)arrow(1565,430,1565,394,C.main,7,20);fade(appear(t,b[3]+1.4),()=>pill('0.0.0.0/0',1565,480,28,C.main,C.white,{mono:1}))}};

/* 1-2: 유리 입력창에 접속 명령을 친다 (glass-pill-dictation-typing) */
const LOGIN='ssh -i b3-1-key.pem ubuntu@'+DATA.ip,INSIDE=[['systemctl status nginx','active','실행 상태'],['curl -I http://localhost','200','웹 응답'],['curl -I https://example.com','200','바깥 인터넷']];
BODY['1-2']=(t,b)=>{drawPill(t-b[0]+PILL_POP,960,310,LOGIN);
 rising(t,b[1],()=>{card(100,430,600,480,24);text('첫 부팅에 한 번',140,484,34,C.main,{w:700});['Nginx 설치','첫 화면과 /health 만들기','설정 검사','부팅 때 자동 시작','새 설정으로 시작'].forEach((s,i)=>{const a=b[1]+.5+i*.38;fade(appear(t,a),()=>{box(140,536+i*70,44,44,22,C.main);check(162,558+i*70,10,seg(t,a+.1,a+.35));text(s,206,559+i*70,33,C.ink)})})});
 INSIDE.forEach(([cmd,ok,what],i)=>rising(t,b[2]+i*1.1,()=>{const y=430+i*164;card(740,y,1080,152,20);text(what,780,y+46,30,C.mute,{w:600});text(cmd,780,y+100,36,C.ink,{mono:1,w:600});fade(appear(t,b[2]+i*1.1+.5),()=>text(ok,1776,y+76,ok.length>3?50:62,C.main,{mono:1,w:600,a:'right'}))}));
 const p=appear(t,b[3]);if(p>0)INSIDE.forEach((_,i)=>fade(p,()=>{box(740,430+i*164,1080,152,20,null,C.amber,4,[16,12]);pill('예상',1530,506+i*164,28,C.amberT,C.amber)}))};

/* 1-3: 포트 줄에서 두 칸만 열린다 */
const TICKS=86,SSH_TICK=24,WEB_TICK=56,tickX=i=>114+i*20;
BODY['1-3']=(t,b)=>{const y=540,sweep=seg(t,b[3]+.2,b[3]+1.6,x=>x)*TICKS;
 for(let i=0;i<TICKS;i++){const p=appear(t,b[0]-.2+i*.012,.3),open=(i===WEB_TICK&&t>b[1])||(i===SSH_TICK&&t>b[2]),shut=i<sweep&&!open;fade(p,()=>box(tickX(i),y-(open?66:46),open?14:12,open?132:92,6,open?C.main:shut?C.mute:C.line))}
 fade(appear(t,b[0]),()=>{text('0',114,640,30,C.mute,{mono:1});text('65535',1826,640,30,C.mute,{mono:1,a:'right'});text('포트 번호 (칸 간격은 실제 비율이 아님)',960,700,28,C.mute,{a:'center'})});
 const rule=(i,at,port,src,who)=>rising(t,at,()=>{const x=tickX(i)+7;card(x-260,250,520,176,22,C.white,C.main);text(port,x-224,338,70,C.main,{mono:1,w:600});text(src,x+224,306,34,C.ink,{mono:1,a:'right'});text(who,x+224,366,32,C.mute,{a:'right'});line(x,428,x,470,C.main,4)});
 rule(SSH_TICK,b[2],'22','내 IP/32','나만');rule(WEB_TICK,b[1],'80','0.0.0.0/0','누구나');
 fade(appear(t,b[3]+.4),()=>{card(100,760,1720,140,22);text('인바운드 규칙',140,830,38,C.ink,{w:700});text('2줄',470,830,56,C.main,{w:700});text('전체 포트를 여는 규칙',980,830,38,C.ink,{w:700});text('없음',1780,830,56,C.main,{w:700,a:'right'})})};

/* 1-4: 책상 위 두 카드 가운데 B를 들어 올린다 (element-body-moves) */
BODY['1-4']=(t,b)=>{view({px:960,py:400,sx:960,sy:395,rx:lerp(24,16,seg(t,b[0],b[2])),d:2200},()=>{
  shadow(outline(130,240,1660,300,30),26,.1);box(130,240,1660,300,30,'#dcebe4',C.line);
  const lift=(at)=>90*seg(t,at,at+.5,out),cards=[{x:540,z:lift(b[2])*.55,name:'A  브라우저로 첫 화면 보기',sub:PUBLIC+'/',on:t>b[2]},{x:1380,z:lift(b[0]+.4),name:'B  상태 주소 호출',sub:'GET /health → 200, OK',on:t>b[0]+.4}];
  cards.forEach(k=>ground(k.x-370,300,740,180,22,k.z,90));cards.forEach(k=>raise(k.z,()=>{box(k.x-370,300,740,180,22,C.white,k.on?C.main:C.line,k.on?5:2.5);text(k.name,k.x,360,42,k.on?C.main:C.ink,{a:'center',w:700});text(k.sub,k.x,424,30,C.mute,{a:'center',mono:1})}))});
 fade(appear(t,b[0]+.8),()=>pill('선택',1380,585,32,C.main,C.white));
 rising(t,b[1],()=>terminal(100,630,1130,290,[[b[1]+.1,'in','scripts/verify.sh '+DATA.ip],[b[1]+1,'out','(B) status : '+DATA.health.code],[b[1]+1.3,'out','(B) body   : '+DATA.health.body],[b[2]+.7,'out','(A) status : 200']],t,34,62));
 [['B','200과 OK',b[1]+1.8],['A','200',b[2]+1.2]].forEach(([k,s,a],i)=>rising(t,a,()=>{const y=630+i*150;box(1270,y,550,136,22,C.main);check(1330,y+68,20,seg(t,a+.2,a+.6));text(k+'  '+s,1384,y+68,38,C.white,{w:600});text('PASS',1786,y+68,40,C.pale,{a:'right',mono:1,w:600})}))};

/* 1-5: 다섯 줄의 숫자가 0으로 굴러 떨어지고, 근거 칸은 비어 있다 */
const FIVE=[['EC2','describe-instances','EC2',1],['EBS 볼륨','describe-volumes','EBS',1],['Elastic IP','describe-addresses','Elastic',0],['Internet Gateway','describe-internet-gateways','Internet',1],['VPC','describe-vpcs','VPCs',1]];
BODY['1-5']=(t,b)=>{fade(appear(t,b[0]-.3),()=>[['리소스',140],['확인 명령',560],['모의 실행',1220],['실제 근거',1500]].forEach(([s,x])=>text(s,x,246,30,C.mute,{w:600})));
 FIVE.forEach(([name,cmd,key,had],i)=>rising(t,b[0]-.1+i*.16,()=>{const y=284+i*128,hot=i===2&&t>b[2]&&t<b[3];card(100,y,1720,112,18,hot?C.tint:C.white,hot?C.main:C.line);text(name,140,y+57,40,C.ink,{w:700});text(cmd,560,y+57,30,C.mute,{mono:1});
  const roll=seg(t,b[1]+.3+i*.22,b[1]+.8+i*.22,out),from=had,to=DATA.leftovers[key];ctx.save();ctx.beginPath();ctx.rect(1210,y+12,200,88);ctx.clip();if(roll<1)text(from+'건',1220,y+57-roll*90,48,C.ink,{w:700});if(roll>0)text(to+'건',1220,y+147-roll*90,48,C.main,{w:700});ctx.restore();
  const blank=appear(t,b[3]+i*.1);box(1500,y+22,280,68,12,null,blank>0?C.amber:C.line,blank>0?3.5:2.5,[12,9]);fade(blank,()=>text('캡처 전',1640,y+57,30,C.amber,{a:'center',w:600}));if(hot)fade(appear(t,b[2]+.2),()=>pill('만들지 않음',1030,y+56,26,C.main,C.white))}))};

/* 2-1: 카메라가 패킷을 따라 구성도 위를 낮게 난다 (graze-face-tour) */
// 글자를 가리지 않게 갈 때는 부품의 아래 테두리, 올 때는 위 테두리를 지난다
const ROAD_IN=[[280,620],[535,620]],ROAD_SG=[[535,620],[960,620]],ROAD_EC2=[[960,620],[1525,620]],ROAD_OUT=[[1525,620],[1525,364],[535,364],[535,500],[420,500],[350,560],[285,560]];
BODY['2-1']=(t,b)=>{const spot=t<b[2]?along(ROAD_IN,seg(t,b[0]+.3,b[0]+2)).q:t<b[3]-.9?along(ROAD_SG,seg(t,b[2],b[2]+1.6)).q:t<b[3]+.5?along(ROAD_EC2,seg(t,b[3]-.9,b[3]+.2)).q:along(ROAD_OUT,seg(t,b[3]+.6,b[3]+3.4)).q;
 const far=seg(t,b[3]-.2,b[3]+1.6),lead=[clamp((spot[0]-200)/1300)*1000+420,560],near=seg(t,b[0]-.5,b[0]+1.5);
 ctx.save();ctx.beginPath();ctx.roundRect(60,200,1800,740,28);ctx.clip();ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);
 view({px:lerp(lead[0],950,far),py:lerp(lead[1],565,far),sx:960,sy:lerp(610,570,far),rx:lerp(lerp(30,50,near),5,far),rz:lerp(lerp(-10,8,clamp((spot[0]-300)/1200)),0,far),s:lerp(1.5,.9,far),d:1500},()=>{box(20,170,1860,790,34,C.bg);['region','vpc','subnet'].forEach(k=>zone(k,1));route('http',1,C.line,6);route('out',1,C.line,4,[14,11]);
  if(t>b[3]+.5)route('out',seg(t,b[3]+.9,b[3]+2.6),C.main,6);const step=turn(t,b);['user','igw','rt','sg','ec2','ebs','iam','me'].forEach(k=>node(k,{hot:{0:t>b[0]+1.6?'igw':'user',1:'igw',2:t>b[2]+1.2?'sg':'',3:t<b[3]+1.2?'ec2':t<b[3]+2.4?'rt':'igw'}[step]===k}))});
 let at;view({px:lerp(lead[0],950,far),py:lerp(lead[1],565,far),sx:960,sy:lerp(610,570,far),rx:lerp(lerp(30,50,near),5,far),rz:lerp(lerp(-10,8,clamp((spot[0]-300)/1200)),0,far),s:lerp(1.5,.9,far),d:1500},()=>{at=proj(...spot)});
 farBlur(420,6*(1-far));packet(at,t>b[3]+.5?C.amber:C.main,16);ctx.restore();
 const tag=(a,end,s)=>fade(appear(t,a)*(1-seg(t,end-.3,end)),()=>{const w=width(s,40,{mono:1,w:600})+80;box(960-w/2,236,w,84,42,C.white,C.main,4);text(s,960,279,40,C.main,{a:'center',mono:1,w:600})});
 tag(b[0]+.3,b[1],'GET '+PUBLIC+'/health');tag(b[1]+.4,b[2],DATA.ip+' → 10.0.1.x');tag(b[2]+1.6,b[3]-.2,'80 ← 0.0.0.0/0 허용');tag(b[3]+.9,1e3,'200 OK, 0.0.0.0/0 → igw')};

/* 2-2: 두 질문에 답이 있는 줄만 열린다 */
const JUDGE=[['80','HTTP','방문자 모두','웹 페이지',1,1],['22','SSH','나','서버 관리',1,1],['443','HTTPS','','인증서 없음',0,2],['3306, 5432','DB','','DB 서버 없음',0,2],['0-65535','전체','','미션 금지',0,3]];
BODY['2-2']=(t,b)=>{fade(appear(t,b[0]),()=>[['포트',140],['누가?',760],['왜?',1120],['판단',1560]].forEach(([s,x],i)=>text(s,x,252,i%3?44:32,i%3?C.main:C.mute,{w:700})));
 JUDGE.forEach(([port,name,who,why,ok,step],i)=>{const a=b[step]+(step===1||step===2?(i%2)*1.3:0)+.2,done=t>a+.9;rising(t,b[0]+.3+i*.12,()=>{const y=296+i*126,hot=t>a&&turn(t,b)===step;card(100,y,1720,110,18,hot?C.white:C.white,hot?(ok?C.main:C.red):C.line);text(port,140,y+56,port.length>5?40:50,C.ink,{mono:1,w:600});text(name,460,y+56,36,C.mute);
   fade(appear(t,a),()=>{if(who)text(who,760,y+56,38,C.ink,{w:600});else line(764,y+56,812,y+56,C.mute,5)});fade(appear(t,a+.3),()=>text(why,1120,y+56,38,ok?C.ink:C.mute,{w:ok?600:500}));
   const k=1+.25*(1-seg(t,a+.7,a+.95,out));if(t>a+.7)fade(seg(t,a+.7,a+.85),()=>{ctx.save();ctx.translate(1660,y+56);ctx.scale(k,k);box(-120,-34,240,68,34,ok?C.main:C.redT);text(ok?'엽니다':'닫습니다',0,1,34,ok?C.white:C.red,{a:'center',w:700});ctx.restore()})})})};

/* 2-3: 사람 눈이 하던 확인이 뒤집혀 명령이 되고, 필요한 부품이 이어진다 (integration-hub-map) */
const CORE={x:960,y:420,w:600,h:300},NEEDS=[[330,420,'user-data.sh','Nginx에 /health 설정',1],[1590,290,'보안 그룹','80 ← 0.0.0.0/0',2],[1590,470,'퍼블릭 IP','서브넷 자동 할당',2],[1590,650,'라우트 테이블','0.0.0.0/0 → igw',2]];
BODY['2-3']=(t,b)=>{const spin=seg(t,b[0]+1.1,b[0]+1.1+FLIP_LEN,p=>1-Math.pow(1-p,3))*180,{x,y,w,h}=CORE,edge=d=>[x+d*w/2,y];
 NEEDS.forEach(([sx,sy,,,step])=>{const d=sx<x?1:-1,path=curve([sx+d*230,sy],[sx+d*330,sy],[x-d*(w/2+110),y],edge(-d)),grow=seg(t,b[step]+.5,b[step]+1,out);strokePath(path,grow,C.tint,20);strokePath(path,grow,C.main,8);if(grow>=1)strokePath(path,1,C.white,5,[16,74],-t*138)});
 view({px:x,py:y,sx:x,sy:y,ry:spin>90?spin-180:spin,d:1700},()=>{const front=spin<=90,l=x-w/2,u=y-h/2;shadow(outline(l+10,u+24,w-20,h-10,26),30,.2);box(l,u,w,h,26,front?C.white:C.main,front?C.line:null,3);if(front){text('A  사람이 눈으로 확인',x,y-30,42,C.ink,{a:'center',w:700});text('볼 때마다 판단이 필요함',x,y+36,32,C.mute,{a:'center'})}else{text('B  curl이 판정',x,y-72,46,C.white,{a:'center',w:700});text('GET /health',x,y+4,40,C.pale,{a:'center',mono:1});text(DATA.health.code+' '+DATA.health.body,x,y+82,60,C.white,{a:'center',mono:1,w:600})}});
 NEEDS.forEach(([sx,sy,name,role,step],i)=>{const a=b[step]+(step===2?(i-1)*.3:0);rising(t,a,()=>{card(sx-230,sy-68,460,136,22);text(name,sx,sy-22,38,C.ink,{a:'center',w:700});label(role,sx,sy+30,28,C.mute,420,{a:'center'})})});
 rising(t,b[3],()=>{terminal(100,650,1180,260,[[b[3]+.1,'in','scripts/verify.sh '+DATA.ip],[b[3]+1,'out',"result : PASS (200 + 'OK')"],[b[3]+1.6,'out','saved: docs/screenshots/verify-<시각>.txt']],t,33,70)})};

/* 2-4: 증거 화면이 한 칸씩 넘어가고 기준이 바뀐다 (word-relay-filmstrip) */
const TRACE=['이름','태그','상태 파일','체크리스트'],TRACE_NOTE=['사람이 콘솔에서 알아봅니다','검사 스크립트가 찾습니다','삭제 스크립트가 읽습니다','지운 근거를 남깁니다'];
const codeRows=(rows,dark)=>rows.forEach(([s,color],i)=>label(s,48,92+i*70,34,color||(dark?C.white:C.ink),720,{mono:1,w:600}));
const PROOF=[{draw:()=>codeRows([['b3-1-vpc'],['b3-1-public-a'],['b3-1-igw'],['b3-1-web-sg'],['b3-1-web']])},{dark:1,draw:()=>codeRows([['Tags:',C.pale],['  Name    = b3-1-web'],['  Project = codyssey-b3-1',C.mint],['Project-tagged:',C.pale],['  0건 남음',C.mint]],1)},
 {draw:()=>codeRows([['.b3-1-state.env',C.main],['VPC_ID=vpc-demo'],['SUBNET_ID=subnet-demo'],['IGW_ID=igw-demo'],['INSTANCE_ID=i-demo']])},{dark:1,draw:()=>codeRows([['cleanup-checklist.md 기대 상태',C.pale],['EC2     terminated'],['EBS     0건'],['EIP     0건'],['근거    10~13-*.png',C.mint]],1)}];
BODY['2-4']=(t,b)=>{const n=Math.max(0,turn(t,b)),pos=b.reduce((s,c,i)=>s+(i?seg(t,c-8*F,c+10*F):0),0);ctx.save();ctx.beginPath();ctx.rect(0,196,W,740);ctx.clip();
 PROOF.forEach((f,i)=>{const far=Math.abs(i-pos),d=Math.min(1,far),k=1-.06*d;if(far>1.6)return;ctx.save();ctx.translate(REEL.x+REEL.w/2,570+(i-pos)*(REEL.h+REEL.gap));ctx.scale(k,k);ctx.translate(-REEL.w/2,-REEL.h/2);card(0,0,REEL.w,REEL.h,26,f.dark?C.ink:C.white,f.dark?null:C.line,1-d);f.draw();fade(.68*d,()=>box(-3,-3,REEL.w+6,REEL.h+6,28,C.bg));ctx.restore()});ctx.restore();
 const start=n?b[n]+7*F:b[0],end=b[n+1]??1e3;line(REEL.x+REEL.w+10,570,990,570,C.main,4);relay(TRACE[n],1030,570,118,C.main,start,end,t);
 fade(appear(t,start)*(1-seg(t,end-10*F,end-2*F)),()=>{text((n+1)+' / 4',1034,440,32,C.main,{mono:1,w:600});text(TRACE_NOTE[n],1034,700,42,C.ink)})};
