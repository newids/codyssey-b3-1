/* ---------- 구성도. 여러 장면이 같은 자리를 쓴다. ---------- */
const M={region:[330,215,1510,715],vpc:[370,262,1430,530],subnet:[770,445,990,320],user:[60,500,220,120],me:[60,735,220,120],igw:[420,500,230,120],rt:[800,312,420,104],sg:[810,500,300,120],ec2:[1330,500,390,120],ebs:[1330,655,390,80],iam:[800,822,420,84]};
const ZONES={region:'AWS 서울 리전',vpc:'VPC 10.0.0.0/16',subnet:'Public Subnet 10.0.1.0/24'};
const NAMES={user:['사용자','브라우저, curl'],me:['나','SSH, AWS CLI'],igw:['IGW','Internet Gateway'],rt:['Route Table','0.0.0.0/0 → igw'],sg:['Security Group','80 모두, 22 나만'],ec2:['EC2 · Nginx','t2.micro'],ebs:['EBS 8 GiB',''],iam:['IAM b3-1-operator','']};
const WAYS={http:[[280,560],[420,560],[650,560],[810,560],[1110,560],[1330,560]],out:[[1525,500],[1525,364],[1220,364],[800,364],[535,364],[535,500]]};
function zone(k,p,hot){const[x,y,w,h]=M[k];fade(p,()=>{box(x,y,w,h,24,k==='subnet'?'#dff0e8':null,hot?C.main:C.line,hot?5:3,[14,10]);text(ZONES[k],x+24,y+28,26,hot?C.main:C.mute,{w:600})})}
function node(k,o={}){const[x,y,w,h]=M[k],[a,b]=NAMES[k],cx=x+w/2,cy=y+h/2;fade(o.p??1,()=>{box(x,y,w,h,16,o.hot?C.main:C.white,o.hot?C.main:C.line,o.hot?4:2.5);const c=o.hot?C.white:C.ink,sub=o.sub??b;text(a,cx,sub?cy-17:cy,a.length>13?31:34,c,{a:'center',w:700});if(sub)text(sub,cx,cy+25,24,o.hot?C.pale:C.mute,{a:'center'})})}
/** 꺾인 길 위에서 길이 비율 p인 점과 거기까지의 점들 */
function along(pts,p){const d=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1])),total=d.reduce((a,b)=>a+b,0);let left=total*clamp(p);const done=[pts[0]];
 for(let i=0;i<d.length;i++){if(left<=d[i]){const u=left/d[i],q=[0,1].map(k=>lerp(pts[i][k],pts[i+1][k],u));return{done:[...done,q],q}}left-=d[i];done.push(pts[i+1])}return{done,q:pts[pts.length-1]}}
const onPlane=q=>CAM?proj(...q):q;
function route(k,p,color,lw,dash){if(p<=0)return;const pts=along(WAYS[k],p).done.map(onPlane);strokePath(pts,1,color,lw*(CAM?onPlane(WAYS[k][2])[2]:1),dash)}
function packet(q,color=C.main,r=17){ctx.beginPath();ctx.arc(q[0],q[1],r+7,0,7);ctx.fillStyle=C.white;ctx.fill();ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fillStyle=color;ctx.fill()}

/* ---------- 머리말과 자막 ---------- */
function header(sc,t){const p=seg(t,.1,.8,out);ctx.save();ctx.beginPath();ctx.rect(80,60,1760,130);ctx.clip();ctx.translate(0,(1-p)*130);text(sc.title,100,124,64,C.ink,{w:700});ctx.restore()}
const captionAt=(sc,t)=>sc.caps.reduce((c,x)=>x[0]<=t?x:c,null);
function caption(sc,t){const c=captionAt(sc,t);if(!c)return;const p=seg(t,c[0],c[0]+.45,out);fade(p*(1-seg(t,sc.dur-.4,sc.dur)),()=>text(c[1],100,994+(1-p)*18,38,sc.light?C.white:C.ink))}
/** 실제 AWS 화면으로 오해하지 않게 하는 표시 */
const mockNote=(light,more='')=>text('모의 실행 화면, IP는 문서용 예시'+more,1840,1042,24,light?C.pale:C.mute,{a:'right'});

/* ---------- 소개 앞부분: 내 컴퓨터에서만 열리는 페이지 ---------- */
function drawIntro(t){ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);fade(1-seg(t,5,5.5),()=>{
  fade(seg(t,.3,.8),()=>{browser(100,300,820,470,'http://localhost');text('Hello Cloud',160,500,84,C.ink,{w:700});text('내 컴퓨터',160,600,40,C.mute);fade(seg(t,1.2,1.5),()=>pill('열림',815,690,36,C.main,C.white))});
  fade(seg(t,2.2,2.7),()=>{browser(1000,300,820,470,'http://localhost');text('연결할 수 없음',1060,500,72,C.red,{w:700});text('친구의 컴퓨터',1060,600,40,C.mute);fade(seg(t,3,3.3),()=>pill('안 열림',1700,690,36,C.red,C.white))})});
 if(t>5.5)drawHeadline(t);fade(seg(t,TYPE.e+.25,TYPE.e+.65),()=>text('AWS에 올리고, 확인하고, 치우기까지',104,730,46,C.pale));
 fade(seg(t,TYPE.e-.2,TYPE.e+.4),()=>['인터넷','IGW','Security Group','EC2 · Nginx'].forEach((n,i)=>{const y=250+i*160;box(1450,y,370,100,16,i===3?C.white:null,C.pale,3);text(n,1635,y+51,34,i===3?C.main:C.white,{a:'center',w:600});if(i<3)arrow(1635,y+106,1635,y+152,C.pale,4,12)}))}

/* ---------- 네트워크: 스크립트 1~4단계가 구성도를 채운다 ---------- */
const NET=[[.8,'create-vpc'],[3.6,'create-subnet'],[6.4,'attach-internet-gateway'],[9.6,'create-route']];
function drawNet(t){const on=(i,d=.6)=>seg(t,NET[i][0],NET[i][0]+d,out),i=NET.reduce((n,x,j)=>t>=x[0]?j:n,0),hot=j=>i===j&&t<NET[j][0]+2.2;
 fade(seg(t,.2,.7),()=>{zone('region',1);node('user');node('me')});zone('vpc',on(0),hot(0));zone('subnet',on(1),hot(1));
 const slide=seg(t,7.2,7.9),q=seg(t,6.4,6.8);if(q>0)fade(q,()=>{ctx.save();ctx.translate((slide-1)*66,0);node('igw',{hot:hot(2)});ctx.restore()});
 fade(seg(t,8,8.4)*(1-seg(t,9.4,9.8)),()=>pill('붙이기 완료',535,662,26,C.tint,C.main));
 if(t>=9.6){const local=t<10.6;node('rt',{p:on(3),hot:hot(3),sub:local?'10.0.0.0/16 → local':undefined})}
 const way=[[1180,445],[1180,416]],link=seg(t,10.9,11.3);if(link>0){strokePath(along(way,link).done,1,C.main,6);const p=seg(t,11.2,12);strokePath(along([[800,364],[535,364],[535,500]],p).done,1,C.main,6)}
 if(t>12.4){const p=seg(t,12.4,14.6,x=>x<.5?2*x*x:1-2*(1-x)*(1-x)),path=[[1180,600],[1180,364],[535,364],[535,560],[288,560]];packet(along(path,p).q);fade(seg(t,14.5,14.9),()=>pill('인터넷 도착',170,452,28,C.main,C.white))}
 fade(seg(t,NET[i][0],NET[i][0]+.3),()=>{const s=(i+1)+'/7  aws ec2 '+NET[i][1],w=width(s,30,{mono:1,w:600})+56;box(1840-w,92,w,64,14,C.ink);text(s,1840-w+28,125,30,C.white,{mono:1,w:600})})}

/* ---------- 보안 그룹: 네 연결이 문 앞에서 갈린다 ---------- */
const LANES=[['누구나','TCP 80',1,'80 ← 0.0.0.0/0'],['내 IP','TCP 22',1,'22 ← 내 IP/32'],['다른 IP','TCP 22',0,'22 ← 내 IP/32'],['누구나','TCP 3306',0,'규칙 없음']],LANE=i=>1.2+i*2.6;
function drawGate(t){fade(seg(t,.2,.7),()=>{card(770,230,420,690,24,C.white,C.main);text('Security Group',980,276,36,C.main,{a:'center',w:700});card(1420,400,400,350,24,C.white,C.line);text('EC2 · Nginx',1620,540,44,C.ink,{a:'center',w:700});text('80, 22에서 듣는 중',1620,600,28,C.mute,{a:'center'})});
 LANES.forEach(([who,port,ok,rule],i)=>{const y=370+i*145,a=LANE(i);fade(seg(t,a-.6,a-.1),()=>{card(100,y-50,330,100,16);text(who,265,y-15,32,C.ink,{a:'center',w:700});text(port,265,y+23,27,C.mute,{a:'center',mono:1})});
  const go=seg(t,a,a+.8),scan=t-a-.8,judged=scan>.45,pass=seg(t,a+1.3,a+2.1),color=judged&&!ok?C.red:C.main;
  fade(seg(scan,0,.2),()=>{box(800,y-42,360,84,14,judged?(ok?C.tint:C.redT):C.bg,judged?color:C.line,3);text(rule,980,judged?y-14:y,28,C.ink,{a:'center',mono:!!rule.match(/\d/),w:600});if(judged)text(ok?'허용':'차단',980,y+21,25,color,{a:'center',w:600})});
  if(t<a)return;line(445,y,lerp(445,740,go),y,color,4);if(ok&&pass>0){const y2=clamp((y-430)/290)*230+460;strokePath(curve([1190,y],[1310,y],[1310,y2],[1405,y2]),pass,C.main,4);packet(curve([1190,y],[1310,y],[1310,y2],[1405,y2])[Math.round(pass*36)])}
  else if(!judged||ok)packet([lerp(445,735,go),y],color);
  else{const f=clamp((scan-.45)/.6);fade(1-f*f,()=>packet([735-f*30,y+f*f*70],C.red));fade(seg(t,a+1.5,a+1.8),()=>pill('버려짐',610,y,27,C.redT,C.red))}})}

/* ---------- 서버: 첫 부팅에 user-data가 할 일을 끝낸다 ---------- */
const BOOT=DATA.boot,BOOT_AT=i=>1.6+i*1.15,BOOT_END=BOOT_AT(BOOT.length-1)+.9;
function drawServer(t){const n=BOOT.filter((_,i)=>t>=BOOT_AT(i)+.7).length,up=t>BOOT_END+.3;
 fade(seg(t,.3,.8),()=>{box(100,230,1010,690,24,C.ink);text('scripts/user-data.sh',144,284,30,'#8fb3a6',{mono:1});BOOT.forEach(([code,note],i)=>{const a=BOOT_AT(i),y=362+i*108;if(t<a)return;const s=code.slice(0,Math.floor(code.length*clamp((t-a)/.5)));text(s,144,y,31,C.white,{mono:1,w:600});fade(seg(t,a+.4,a+.7),()=>text(note,144,y+42,26,C.mint));check(1052,y+10,14,seg(t,a+.65,a+.95),C.mint)})});
 fade(seg(t,.6,1.1),()=>{card(1170,230,650,340,24,C.white,up?C.main:C.line);text('EC2',1214,298,56,C.ink,{w:700});pill(up?'실행 중':'시작 중',1725,298,29,up?C.main:C.amberT,up?C.white:C.amber);['t2.micro, Ubuntu 24.04','EBS gp3 8 GiB'].forEach((s,i)=>text(s,1214,376+i*48,32,C.mute));box(1214,494,562,20,10,C.bg);box(1214,494,562*clamp((n+(t>1.6?.3:0))/BOOT.length),20,10,C.main)});
 [['안에서','curl localhost'],['바깥으로','curl example.com']].forEach(([a,cmd],i)=>fade(seg(t,BOOT_END+.7+i*1.3,BOOT_END+1.1+i*1.3,out),()=>{const y=606+i*166;card(1170,y,650,148,20);text(a,1214,y+48,30,C.mute);text(cmd,1214,y+98,33,C.ink,{mono:1,w:600});fade(seg(t,BOOT_END+1.3+i*1.3,BOOT_END+1.6+i*1.3),()=>text('200',1776,y+74,58,C.main,{mono:1,w:600,a:'right'}))}))}

/* ---------- 확인: 요청이 네 곳을 지나갔다 돌아온다 ---------- */
const HOPS=[['사용자','AWS 밖에서'],['IGW','공인 IP를 사설 IP로'],['Security Group','80 허용'],['Nginx','/health']],HOP=i=>100+i*460;
function drawVerify(t){drawPill(t,960,306);const go=seg(t,3.5,6.7,x=>x),back=seg(t,7.5,9.3,ease),pos=t<7.5?go*3:3-back*3;
 fade(seg(t,2.9,3.4),()=>{line(270,590,1650,590,C.line,6);if(go>0&&!back)line(270,590,270+go*1380,590,C.main,6);if(back>0){line(270,590,1650,590,C.main,6)}
  HOPS.forEach(([a,b],i)=>{const near=t>3.5&&t<9.6&&Math.abs(pos-i)<.26;card(HOP(i),520,340,140,20,near?C.main:C.white,near?C.main:C.line);text(a,HOP(i)+170,572,a.length>12?37:40,near?C.white:C.ink,{a:'center',w:700});text(b,HOP(i)+170,620,27,near?C.pale:C.mute,{a:'center'})});
  if(t>3.5&&t<9.4){const x=270+pos*460,y=478;if(t<7.5)pill('GET',x,y,26,C.main,C.white,{mono:1});else pill(DATA.health.code+' '+DATA.health.body,x,y,26,C.main,C.white,{mono:1})}});
 fade(seg(t,9.5,10,out),()=>{box(100,740,1140,170,22,C.ink);text('status : '+DATA.health.code,146,796,40,C.mint,{mono:1});text('body   : '+DATA.health.body,146,854,40,C.mint,{mono:1})});
 fade(seg(t,10.6,10.9),()=>{const k=1+.12*(1-seg(t,10.6,11,out));ctx.save();ctx.translate(1550,825);ctx.scale(k,k);box(-270,-85,540,170,22,C.main);check(-175,0,34,seg(t,10.8,11.2));text('PASS',45,3,92,C.white,{a:'center',w:700});ctx.restore()})}

/* ---------- 점검: 증상으로 나누고 바깥에서 안쪽으로 본다 ---------- */
const PROBES=[['라우팅','describe-route-tables','0.0.0.0/0 → igw'],['보안 그룹','describe-security-groups','80 ← 0.0.0.0/0'],['퍼블릭 IP','describe-instances','접속한 주소와 같음'],['서버','ss -ltnp','80에서 듣는 중']],PROBE=i=>5.4+i*1.9;
function drawProbe(t){[['timed out','패킷이 버려짐','1, 2, 3을 본다',.8],['refused','서버에는 도착함','4를 본다',2.8]].forEach(([m,why,go,a],i)=>fade(seg(t,a,a+.5,out),()=>{const x=100+i*880;card(x,226,840,176,22);text(m,x+44,290,52,C.red,{mono:1,w:600});text(why,x+44,356,32,C.mute);fade(seg(t,a+.8,a+1.1),()=>pill(go,x+660,314,32,C.redT,C.red))}));
 PROBES.forEach(([n,cmd,okay],i)=>{const a=PROBE(i),x=100+i*440,on=t>=a&&t<a+1.9,done=seg(t,a+1.1,a+1.4);fade(seg(t,4.4+i*.12,4.8+i*.12),()=>{card(x,470,400,430,22,on?C.tint:C.white,on?C.main:C.line);text(String(i+1),x+40,546,72,on||done?C.main:C.line,{w:700});text(n,x+40,640,46,C.ink,{w:700});text(cmd,x+40,704,23,C.mute,{mono:1});
   fade(done,()=>{box(x+24,780,352,84,14,C.main);text(okay,x+200,823,29,C.white,{a:'center',w:600})})});if(i)fade(seg(t,a-.3,a),()=>arrow(x-36,685,x-4,685,C.main,5,14))})}

/* ---------- 장면 순서 ---------- */
const step=sc=>({...sc,draw(t){ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);header(sc,t);fade(seg(t,.05,.4)*(1-seg(t,sc.dur-.4,sc.dur)),()=>sc.body(t));caption(sc,t);if(sc.mock)mockNote()}});
const LIST=[
{name:'소개',dur:11.4,draw:drawIntro,caps:[[0,'내 컴퓨터에서만 보이는 웹사이트를 누구나 쓰게 만듭니다.']]},
step({wipe:1,name:'권한',title:'어떤 권한으로 시작할까',dur:12.4,body:drawKeys,caps:[[.6,'루트 계정은 IAM 사용자를 만들 때만 쓰고 내려놓습니다.'],[4,'관리자 권한도 이 실습에는 너무 넓습니다.'],[6.8,'필요한 일만 할 수 있는 정책 하나를 연결합니다.'],[9.1,'비싼 서비스는 정책에서 아예 거부합니다.']]}),
step({name:'네트워크',title:'네트워크 만들기',dur:16.2,mock:1,body:drawNet,caps:[[.8,'서울 리전에 격리된 네트워크를 만듭니다.'],[3.6,'그 안에 서버가 들어갈 서브넷을 나눕니다.'],[6.4,'인터넷으로 통하는 문을 만들어 VPC에 붙입니다.'],[9.6,'처음에는 VPC 안쪽 길만 압니다.'],[10.8,'모르는 주소는 모두 문으로 보내는 경로를 더합니다.'],[12.4,'이 경로가 서브넷을 퍼블릭으로 만듭니다.']]}),
step({name:'보안 그룹',title:'누구를 들여보낼까',dur:12.6,body:drawGate,caps:[[.6,'웹 페이지는 누구나 봐야 하므로 80번을 모두에게 엽니다.'],[LANE(1),'22번은 서버를 관리하는 내 IP 하나만 허용합니다.'],[LANE(2),'같은 22번이라도 다른 IP에서 오면 답 없이 버립니다.'],[LANE(3),'열지 않은 포트는 처음부터 막혀 있습니다.']]}),
step({name:'서버',title:'서버가 스스로 준비한다',dur:14.4,mock:1,body:drawServer,caps:[[.6,'첫 부팅 때 스크립트가 Nginx를 설치합니다.'],[BOOT_AT(2),'/health는 항상 200과 OK를 돌려줍니다.'],[BOOT_END,'서버 안에서 웹과 인터넷이 모두 되는지 확인합니다.']]}),
{name:'둘러보기',wipe:1,light:1,dur:13.4,draw(t){drawTour(t);caption(this,t)},caps:[[.4,'완성한 구성을 가까이에서 봅니다.'],[2.4,'문을 지나면 라우트 테이블과 보안 그룹이 있습니다.'],[5,'그 뒤에 Nginx가 도는 EC2와 디스크가 있습니다.'],[7.4,'IAM은 패킷이 아니라 AWS 조작을 가려냅니다.'],[9.8,'들어오는 길과 나가는 길이 모두 이어졌습니다.']]},
{name:'연결',wipe:1,dur:8.8,draw(t){ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);header({title:'이제 공개 주소가 생겼다'},t);fade(1-seg(t,8.4,8.8),()=>drawHub(t));caption(this,t);mockNote()},caps:[[.4,'처음에는 내 컴퓨터에서만 열리던 페이지였습니다.'],[JOIN,'다섯 부품이 이어져 누구나 들어올 수 있습니다.']]},
step({name:'확인',title:'밖에서 불러 보기',dur:13.6,mock:1,body:drawVerify,caps:[[.6,'AWS 밖에 있는 컴퓨터에서 /health를 부릅니다.'],[3.5,'요청은 문과 보안 그룹을 지나 Nginx에 닿습니다.'],[7.5,'응답은 들어온 연결을 따라 그대로 돌아옵니다.'],[10.6,'상태 코드와 본문이 모두 맞아야 통과입니다.']]}),
step({name:'점검',title:'접속이 안 되면',dur:14.6,body:drawProbe,caps:[[.6,'먼저 오류 문구를 봅니다. timed out이면 길에서 막혔습니다.'],[2.8,'refused는 서버까지 갔지만 받아 줄 프로그램이 없는 것입니다.'],[5.2,'그다음 바깥에서 안쪽으로 하나씩 확인합니다.'],[PROBE(3),'한 번에 하나만 바꿔야 원인을 알 수 있습니다.']]}),
step({name:'정리',title:'다 썼으면 남김없이',dur:10.4,mock:1,body:drawSweep,caps:[[.6,'돈이 나가는 것부터 만든 순서의 반대로 지웁니다.'],[CUE(3),'연결된 것이 남아 있으면 AWS가 삭제를 거부합니다.'],[LAST_CUE+.6,'검사 스크립트가 남은 리소스 0건을 확인했습니다.']]}),
{name:'요약',dur:9,draw(t){drawRelay(t);mockNote()},caps:VERBS.map((v,i)=>[CUT[i],'내 웹사이트를 '+v+' '+NOTES[i]])},
{name:'끝',wipe:1,dur:9,draw(t){drawEnd(t);mockNote(1,', AI 음성')},caps:[[0,'이제 누구나 접속합니다.']]}];
const SCENES=LIST.map((s,i)=>({...s,at:LIST.slice(0,i).reduce((a,b)=>a+b.dur,0)})),DURATION=LIST.reduce((a,b)=>a+b.dur,0),WIPE=.7;
const sceneAt=t=>SCENES.reduce((n,s,i)=>s.at<=t?i:n,0);
function render(at){const t=Math.max(0,Math.min(DURATION-1e-4,at)),i=sceneAt(t),s=SCENES[i],l=t-s.at;ctx.save();s.draw(l);
 // 어두운 화면과 밝은 화면이 만나는 곳만 화면을 밀어 넘긴다
 if(s.wipe&&l<WIPE){const prev=SCENES[i-1];ctx.beginPath();ctx.rect(0,0,W,H*(1-ease(l/WIPE)));ctx.clip();prev.draw(prev.dur-1e-4)}ctx.restore()}
