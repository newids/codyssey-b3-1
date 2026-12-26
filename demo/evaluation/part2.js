/* ---------- 항목 3 원리 설명, 항목 4 상황 대처 ---------- */

/* 3-1: 목적지를 라우트 테이블의 줄과 맞춰 본다 */
BODY['3-1']=(t,b)=>{const step=turn(t,b),inside=step<1,dest=inside?'10.0.1.5':'198.51.100.7',open=t>b[2]+.6,hit=inside?0:open?1:-1;
 card(660,250,640,430,24,C.white,C.main);text('라우트 테이블',700,306,38,C.main,{w:700});
 [['10.0.0.0/16','local'],['0.0.0.0/0','igw']].forEach(([to,via],i)=>{const p=i?appear(t,b[2]+.2,.5):1,y=356+i*148,hot=hit===i&&t>b[0]+1.2,miss=i===0&&step===1&&t>b[1]+1;if(i&&p<1)box(700,y,560,124,16,null,C.line,3,[12,10]);
  fade(p,()=>{box(700+(1-p)*80,y,560,124,16,hot?C.main:miss?C.redT:C.bg,hot?C.main:miss?C.red:C.line,3);text(to,736+(1-p)*80,y+63,40,hot?C.white:C.ink,{mono:1,w:600});text('→ '+via,1228+(1-p)*80,y+63,40,hot?C.pale:C.mute,{mono:1,a:'right'})})});
 const a=step<0?1e3:step===0?b[0]+.3:step===1?b[1]:b[2]+.9,go=seg(t,a,a+.9),out2=seg(t,a+1.2,a+2),y=420,x=lerp(130,250,go);
 card(100,340,440,170,22);text('목적지',140,384,30,C.mute,{w:600});text(dest,140,450,46,C.ink,{mono:1,w:600});line(550,425,lerp(550,650,go),425,C.main,6);
 if(step===1){const f=clamp((t-a-1.2)/.8);fade(go*(1-f*f),()=>packet([630-f*20,425+f*f*250],C.red));fade(appear(t,a+1.7),()=>pill('버려짐',560,720,34,C.redT,C.red))}
 [['VPC 안',0,330],['IGW, 인터넷',1,560]].forEach(([s,i,yy])=>{const on=hit===i&&out2>0;card(1480,yy,340,130,20,on?C.main:C.white,on?C.main:C.line);text(s,1650,yy+66,40,on?C.white:C.mute,{a:'center',w:700});if(on){line(1310,yy+65,lerp(1310,1466,out2),yy+65,C.main,6);packet([lerp(1310,1450,out2),yy+65])}});
 rising(t,b[3],()=>{card(100,770,1720,140,22);text('이름',140,842,32,C.mute,{w:600});text('b3-1-public-a',240,842,38,C.mute,{mono:1});cross(660,842,18,seg(t,b[3]+.7,b[3]+1.1));text('경로',860,842,32,C.main,{w:600});text('0.0.0.0/0 → igw',960,842,40,C.main,{mono:1,w:600});check(1370,842,20,seg(t,b[3]+1.2,b[3]+1.6),C.main);text('퍼블릭 서브넷',1780,842,40,C.ink,{a:'right',w:700})})};

/* 3-2: 같은 요청이 아니라 서로 다른 것을 막는 두 문 */
const DOORS=[{name:'Security Group',what:'패킷',at:'서버의 네트워크 카드',rows:[['TCP 80, 누구나',1],['TCP 22, 다른 IP',0]]},{name:'IAM',what:'AWS 명령',at:'사용자와 Role',rows:[['run-instances t2.micro',1],['create-nat-gateway',0]]}];
BODY['3-2']=(t,b)=>{fade(1-seg(t,b[3]-.3,b[3]+.1),()=>{DOORS.forEach((d,i)=>rising(t,b[i],()=>{const x=100+i*880,on=turn(t,b)===i||t>b[2];card(x,230,840,560,26,C.white,on?C.main:C.line);text(d.name,x+44,296,48,C.main,{w:700});text(d.at,x+796,298,28,C.mute,{a:'right'});text('막는 대상',x+44,378,30,C.mute);text(d.what,x+200,378,44,C.ink,{w:700});
   d.rows.forEach(([s,ok],j)=>{const a=b[i]+.8+j*1.1,y=440+j*164,go=seg(t,a,a+.7);fade(appear(t,a-.3),()=>{box(x+44,y,752,136,18,C.bg,C.line,2.5);text(s,x+76,y+68,32,C.ink,{mono:1,w:600});if(go>=1)fade(appear(t,a+.7,.25),()=>pill(ok?'통과':'거부',x+710,y+68,30,ok?C.main:C.redT,ok?C.white:C.red))})})}));
  rising(t,b[2],()=>{box(330,820,1260,96,48,C.ink);text('80번을 열어도 AWS 명령은 못 내리고, 권한이 있어도 닫힌 포트는 못 지난다',960,869,33,C.white,{a:'center',w:600})})});
 fade(appear(t,b[3]+.1),()=>{text('키가 새어 나갔을 때 위험한 범위',960,262,38,C.mute,{a:'center',w:600});const p=seg(t,b[3]+.2,b[3]+1.1,out),q=seg(t,b[3]+1.2,b[3]+2,out);
  ctx.beginPath();ctx.arc(560,610,290*p,0,7);ctx.fillStyle=C.redT;ctx.fill();ctx.strokeStyle=C.red;ctx.lineWidth=5;ctx.stroke();fade(p,()=>{text('계정 전체',560,585,64,C.red,{a:'center',w:700});text('AdministratorAccess',560,655,32,C.red,{a:'center',mono:1})});
  if(q>0){ctx.beginPath();ctx.arc(1330,610,110*q,0,7);ctx.fillStyle=C.tint;ctx.fill();ctx.strokeStyle=C.main;ctx.lineWidth=5;ctx.stroke();fade(q,()=>{text('이 정책',1330,612,38,C.main,{a:'center',w:700});['서울 리전만','EC2와 네트워크만','새 서버는 micro만'].forEach((s,i)=>text(s,1480,550+i*62,38,C.ink,{w:600}))})}})};

/* 3-3: 열린 포트를 두드리는 점들과 두 가지 대안 */
const PROBERS=Array.from({length:26},(_,i)=>({lane:i%2,start:(i*.37)%3,y:((i*83)%100)/100}));
BODY['3-3']=(t,b)=>{const safe=[t>b[2],t>b[3]],x0=130,wall=760,moved=seg(t,b[3]+.1,b[3]+1);
 fade(appear(t,b[0]-.2),()=>{text('인터넷',130,236,36,C.mute,{w:600});box(wall,230,20,690,10,C.line)});
 fade(moved,()=>{box(1290,560,530,360,24,'#dff0e8',C.main,4,[14,10]);text('프라이빗 서브넷',1320,602,30,C.main,{w:600})});
 const gates=[['22','SSH','서버 장악',330],['3306','DB','데이터 유출',670]];
 fade(appear(t,b[0]),()=>PROBERS.forEach(d=>{const u=((t+d.start)%1.6)/1.6,y=gates[d.lane][3]+36+(d.y-.5)*140,shut=safe[d.lane],yy=lerp(y,gates[d.lane][3]+36,Math.min(1,u*1.3));if(!shut)dot(lerp(x0,950,u),yy,10,C.red);else if(u<.7)dot(lerp(x0,wall-80,u/.7),yy,10,C.red);else fade(1-(u-.7)/.3,()=>dot(wall-80-(u-.7)*200,yy+(u-.7)*160,10,C.red))}));
 gates.forEach(([port,name,harm,y],i)=>{const shift=i?moved*540:0,hurt=t>b[1]+i*1.5&&!safe[i],gx=wall-60;
  box(gx,y-20,140,110,16,safe[i]?C.main:C.red);text(safe[i]&&i?'닫힘':port,wall+10,y+36,40,C.white,{a:'center',mono:!(safe[i]&&i),w:700});
  ctx.save();ctx.translate(shift,0);card(960,y-50,300,170,22,hurt?C.redT:C.white,hurt?C.red:C.line);text(i?'DB':'웹 서버',1110,y+16,44,C.ink,{a:'center',w:700});text(i?'이 과제에는 없음':'EC2',1110,y+72,26,C.mute,{a:'center'});ctx.restore();
  if(hurt)rising(t,b[1]+i*1.5+.1,()=>{pill(harm,1460,y+35,40,C.red,C.white)})});
 if(safe[0]){const u=((t-b[2])%1.8)/1.8;packet([lerp(x0,945,u),366],C.main,14);rising(t,b[2]+.3,()=>{card(1310,250,510,96,20,C.white,C.main);text('소스를 내 IP/32로',1565,299,36,C.main,{a:'center',w:700})});rising(t,b[2]+1.6,()=>{card(1310,370,510,96,20,C.white,C.main);text('또는 Session Manager',1565,419,34,C.main,{a:'center',w:700})})}
 if(safe[1])fade(appear(t,b[3]+1),()=>{line(1110,455,1110,708,C.main,6);arrow(1110,705,1488,705,C.main,6,18);pill('소스: 웹 서버 SG',1050,800,30,C.main,C.white)})};

/* 3-4: 한꺼번에 바꾸기와 하나씩 가리기 */
const GUESS=[['라우팅','describe-route-tables','기본 경로 있음',0],['보안 그룹','describe-security-groups','80 규칙 없음',1],['서버','ss -ltnp, error.log','80에서 듣는 중',0]];
BODY['3-4']=(t,b)=>{rising(t,b[0]-.2,()=>{card(100,230,540,430,24);text('한꺼번에 바꾸면',140,288,38,C.red,{w:700});['라우팅','보안 그룹','서버 설정'].forEach((s,i)=>{const y=350+i*74,p=seg(t,b[0]+.7,b[0]+1);text(s,140,y+26,36,C.ink);box(500,y,96,52,26,mix(C.line,C.red,p));dot(lerp(526,570,p),y+26,19,C.white)});fade(appear(t,b[0]+1.4),()=>text('원인: ?',140,610,44,C.red,{w:700}))});
 rising(t,b[1]-.1,()=>{card(680,230,1140,430,24);text('하나씩 가리면',720,288,38,C.main,{w:700})});
 GUESS.forEach(([name,cmd,seen,hit],i)=>rising(t,b[1]+.3+i*.95,()=>{const y=330+i*106,on=t>b[1]+.8+i*.95;box(720,y,1060,92,16,on&&hit?C.redT:C.bg,on&&hit?C.red:C.line,3);text(name,752,y+47,36,C.ink,{w:700});text(cmd,940,y+47,27,C.mute,{mono:1});if(on)fade(appear(t,b[1]+.8+i*.95),()=>text(seen,1750,y+47,34,hit?C.red:C.main,{a:'right',w:700}))}));
 rising(t,b[2],()=>terminal(100,700,860,210,[[b[2]+.1,'in','curl http://'+DATA.ip+'/health'],[b[2]+.8,'bad','전: Connection timed out'],[b[2]+1.6,'out','후: OK']],t,33,58));
 rising(t,b[3],()=>{box(1000,700,820,210,22,null,C.amber,4,[16,12]);text('docs/troubleshooting.md',1040,752,32,C.amber,{mono:1,w:600});['증상','가설','검증','조치','결과','방지'].forEach((s,i)=>{box(1040+i*126,800,112,72,12,C.amberT);text(s,1096+i*126,837,32,C.amber,{a:'center',w:600})});text('빈 양식',1780,752,34,C.amber,{a:'right',w:700})})};

/* 4-1: 바깥 상자에서 안쪽 상자로 한 겹씩 들어간다 */
const LAYERS=[['라우팅','describe-route-tables','0.0.0.0/0 → igw, attached'],['보안 그룹','describe-security-groups','80은 모두, 22는 지금 내 IP'],['퍼블릭 IP','describe-instances','접속한 주소와 같음'],['서버','ss -ltnp, error.log','0.0.0.0:80에서 듣는 중']];
BODY['4-1']=(t,b)=>{const step=turn(t,b);[['timed out','1, 2, 3부터',100],['refused, 404','4부터',980]].forEach(([s,go,x],i)=>rising(t,b[0]+i*1.4-.1,()=>{card(x,216,840,100,20);text(s,x+36,267,42,C.red,{mono:1,w:600});arrow(x+430,267,x+510,267,C.mute,5,15);text(go,x+804,267,38,C.ink,{a:'right',w:700})}));
 LAYERS.forEach(([name,cmd,good],i)=>rising(t,b[0]+.3+i*.15,()=>{const x=100+i*46,y=340+i*142,w=1720-i*92,h=580-i*156,on=step===i+1,done=step>i+1;box(x,y,w,h,24,on?C.main:done?C.tint:C.white,on||done?C.main:C.line,on?5:3);const ink=on?C.white:C.ink,cy=y+66;text(String(i+1),x+36,cy,58,on?C.white:C.main,{w:700});text(name,x+104,cy,44,ink,{w:700});text(cmd,x+350,cy,30,on?C.pale:C.mute,{mono:1});fade(on||done?appear(t,b[i+1]+.7):0,()=>{label(good,x+w-90,cy,34,ink,600,{a:'right',w:600});check(x+w-52,cy,14,seg(t,b[i+1]+1,b[i+1]+1.4),on?C.white:C.main)})}))};

/* 4-2: 해독한 결과에서 한 줄만 정책에 더한다 */
const POLICY_ROWS=['"Effect": "Allow",','"Action": [','  "ec2:CreateVolume",','  "ec2:DeleteVolume",','  "ec2:CreateSnapshot"','],','"Condition": 서울 리전만'];
BODY['4-2']=(t,b)=>{fade(1-seg(t,b[1]-.3,b[1]),()=>rising(t,b[0],()=>{card(560,330,800,360,28);text('AdministratorAccess',960,440,56,C.ink,{a:'center',mono:1,w:600});text('다 되지만, 무엇이 필요했는지는 모름',960,530,38,C.mute,{a:'center'});const k=1+.3*(1-seg(t,b[0]+1.6,b[0]+1.9,out));if(t>b[0]+1.6){ctx.save();ctx.translate(960,626);ctx.scale(k,k);pill('쓰지 않음',0,0,40,C.redT,C.red);ctx.restore()}}));
 rising(t,b[1],()=>terminal(100,230,860,270,[[b[1]+.1,'in','aws ec2 create-snapshot ...'],[b[1]+.7,'bad','UnauthorizedOperation'],[b[1]+1,'bad','Encoded message: 4GIOHlTkIaWHQD0Q...'],[b[1]+1.6,'in','aws sts decode-authorization-message']],t,31,56));
 const got=[['막힌 작업','ec2:CreateSnapshot'],['대상','snapshot/*'],['이유','허용한 줄이 없음']];rising(t,b[1]+2.2,()=>{card(100,530,860,380,24,C.white,C.main);text('해독 결과',140,586,34,C.main,{w:700});got.forEach(([k,v],i)=>{text(k,140,664+i*88,34,C.mute);text(v,920,664+i*88,38,i?C.ink:C.red,{a:'right',mono:i<2,w:600})})});
 rising(t,b[2]-.2,()=>{box(1000,230,820,520,22,C.ink);text('B3-1-MinimalEC2VPC',1040,278,30,'#8fb3a6',{mono:1});POLICY_ROWS.forEach((s,i)=>{const y=344+i*58,add=i===4,a=b[2]+.8;if(add){if(t<a)return;box(1024,y-27,772*seg(t,a,a+.25,out),54,8,'#17473a');text('+',1036,y,32,C.mint,{mono:1,w:600})}label(add?s.slice(0,Math.floor(s.length*clamp((t-a)/.8))):s,1072,y,32,add?C.mint:i===6?C.pale:C.white,700,{mono:1,w:add?600:500})})});
 rising(t,b[3],()=>{box(1000,780,820,130,22,C.main);text('다시 실행',1044,846,42,C.white,{w:700});arrow(1260,846,1340,846,C.pale,6,18);text('또 막히면 처음부터',1780,846,38,C.white,{a:'right',w:600})})};

/* 4-3: 한 대에서 두 대로. 나눠 줄 문이 생긴다 */
BODY['4-3']=(t,b)=>{const alb=appear(t,b[2]+.2,.6),priv=appear(t,b[3]+.2,.6),two=appear(t,b[1]),split=seg(t,b[2]+.8,b[2]+1.6),y=[400,690],ys=[lerp(545,y[0],two),y[1]];
 card(100,470,250,150,22);text('사용자',225,546,44,C.ink,{a:'center',w:700});
 fade(alb,()=>[0,1].forEach(i=>{box(1010,y[i]-140,520,270,24,priv>0?'#dff0e8':null,C.main,3,[14,10]);text(i?'가용 영역 2c':'가용 영역 2a',1036,y[i]-108,28,C.mute,{w:600});fade(priv,()=>text('프라이빗 서브넷',1506,y[i]-108,28,C.main,{a:'right',w:600}))}));
 const server=(i,p)=>fade(p,()=>{const hot=!i&&turn(t,b)===0,cold=i&&t<b[2];card(1070,ys[i]-70,400,150,20,hot?C.redT:C.white,hot?C.red:cold?C.line:C.main);text('EC2 '+(i+1),1270,ys[i]-14,44,C.ink,{a:'center',w:700});text(cold?'들어오는 요청 없음':'Nginx',1270,ys[i]+40,28,cold?C.red:C.mute,{a:'center'})});
 server(0,1);server(1,two);
 fade(1-alb,()=>{line(360,545,1056,ys[0],C.red,6);const u=((t-b[0])%1.4)/1.4;if(t>b[0])packet([lerp(360,1050,u),lerp(545,ys[0],u)],C.red,14);fade(1-seg(t,b[2]-.3,b[2]),()=>pill('주소 하나: '+DATA.ip,700,lerp(545,470,two)-70,32,C.redT,C.red,{w:600}))});
 fade(alb,()=>{line(360,545,560,545,C.main,6);card(570,455,250,180,24,C.main,C.main);text('ALB',695,526,60,C.white,{a:'center',w:700});text('/health로 점검',695,588,26,C.pale,{a:'center'});[0,1].forEach(i=>{const p=curve([830,545],[930,545],[940,ys[i]+5],[1058,ys[i]+5]);strokePath(p,split,C.main,6);if(split>=1){const u=((t+i*.7)%1.4)/1.4;packet(p[Math.floor(u*36)],C.main,14)}})});
 rising(t,b[3]+.5,()=>{card(470,690,450,120,20,C.white,C.main);text('서버의 80번 소스',695,728,28,C.mute,{a:'center'});text('ALB의 SG만',695,774,36,C.main,{a:'center',w:700})});
 rising(t,b[3]+1.2,()=>{card(1600,470,220,150,22);text('NAT',1710,526,48,C.ink,{a:'center',w:700});text('나가는 길',1710,580,28,C.mute,{a:'center'});arrow(1536,545,1594,545,C.main,5,15)});
 fade(appear(t,b[4]),()=>{pill('시간당 과금',695,412,28,C.amberT,C.amber);pill('시간당 과금',1710,428,28,C.amberT,C.amber);box(100,846,1720,80,20,C.redT,C.red,3);text('현재 IAM 정책: elasticloadbalancing:* 거부, ec2:CreateNatGateway 거부 → 정책부터 고쳐야 함',960,887,34,C.red,{a:'center',w:600})})};

/* 4-4: 의심하는 순서와, 조회되지 않는 곳 */
const SUSPECTS=[['NAT Gateway, ELB','켜 두기만 해도 시간당',1],['다른 리전의 EC2','콘솔이 리전별이라 안 보임',2],['EBS, 스냅샷','서버를 멈춰도 계속',2],['퍼블릭 IPv4, 남은 EIP','시간당',2],['micro가 아닌 타입','프리 티어 밖',2]];
BODY['4-4']=(t,b)=>{const move=seg(t,b[3]-.3,b[3]+.2);
 fade(1-seg(t,b[1]-.3,b[1]),()=>rising(t,b[0]-.1,()=>[['서비스별',['EC2','EBS','VPC','ELB']],['리전별',['서울','버지니아','도쿄','그 밖']]].forEach(([title,items],i)=>{const x=100+i*880;card(x,250,840,600,26);text(title,x+48,320,48,C.main,{w:700});items.forEach((s,j)=>{const y=400+j*106,a=b[0]+.3+i*.9+j*.12;text(s,x+48,y+36,38,C.ink,{w:600});box(x+260,y+12,520,48,12,C.bg);fade(appear(t,a),()=>text('비용 확인',x+520,y+37,28,C.mute,{a:'center'}))})})));
 fade(seg(t,b[1]-.1,b[1]+.2)*(1-move),()=>SUSPECTS.forEach(([name,why,step],i)=>{const a=step===1?b[1]:b[2]+(i-1)*.45;rising(t,a,()=>{const y=230+i*138,on=step===turn(t,b);card(100,y,1720,122,20,C.white,on?C.main:C.line);text(String(i+1),144,y+62,58,C.main,{w:700});text(name,230,y+62,44,C.ink,{w:700});text(why,1776,y+62,36,C.mute,{a:'right'})})}));
 fade(seg(t,b[3]-.1,b[3]+.2)*(1-seg(t,b[4]-.3,b[4])),()=>{[['서울','일부 거부','EC2와 네트워크는 숫자로 나옴',1,'ELB와 RDS는 0건으로 셈'],['다른 리전','조회 거부','모두 0건으로 셈',0,'']].forEach(([r,s,why,ok,but],i)=>rising(t,b[3]+i*.9,()=>{const x=100+i*880;card(x,250,840,390,26,C.white,ok?C.main:C.red);text(r,x+48,326,54,C.ink,{w:700});pill(s,x+680,326,34,ok?C.main:C.redT,ok?C.white:C.red);text('check-leftovers.sh',x+48,430,34,C.mute,{mono:1});text(why,x+48,510,42,ok?C.main:C.red,{w:700});text(but,x+48,576,42,C.red,{w:700})}));
  rising(t,b[3]+2.1,()=>{box(100,690,1720,190,24,C.amberT,C.amber,3);text('CLEAN이 나와도 ELB, RDS, 다른 리전까지 비었다는 뜻은 아님',960,756,42,C.amber,{a:'center',w:700});text('조회 권한이 있는 관리자로 Billing과 Tag Editor(전체 리전)를 확인',960,824,36,C.ink,{a:'center'})})});
 [['태그 확인','Project=codyssey-b3-1'],['삭제','돈이 나가는 것부터'],['다음 날 확인','비용이 멈췄는가'],['재발 방지','AWS Budgets 알림']].forEach(([a,s],i)=>rising(t,b[4]+i*.6,()=>{const x=100+i*440;card(x,380,400,330,24,i===3?C.tint:C.white,C.main);text(String(i+1),x+40,452,60,C.main,{w:700});text(a,x+40,550,44,C.ink,{w:700});label(s,x+40,630,30,C.mute,330,{});if(i)arrow(x-36,545,x-4,545,C.main,5,14)}))};
