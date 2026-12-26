/* ---------- 레시피 장면 8개. ----------
 * video-shotcraft(https://github.com/Vincentwei1021/video-shotcraft, Apache-2.0)의 레시피 문서를 참고해
 * 이 과제의 내용과 캔버스에 맞게 새로 구현했다. 구역 제목의 괄호가 참고한 레시피 이름이다.
 * 레시피의 시간 단위는 30fps 프레임이므로 F를 곱해 초로 바꾼다. */
const SHADE='rgba(6,61,46,';
function card(x,y,w,h,r,fill=C.white,stroke=C.line,lift=0){ctx.save();ctx.shadowColor=SHADE+lerp(.12,.26,lift)+')';ctx.shadowBlur=lerp(14,60,lift);ctx.shadowOffsetY=lerp(5,40,lift);box(x,y,w,h,r,fill);ctx.restore();if(stroke)box(x,y,w,h,r,null,stroke)}
function pill(s,cx,cy,size,fill,color,o={}){const w=width(s,size,{w:600,...o})+size*1.4,h=size*1.9;box(cx-w/2,cy-h/2,w,h,h/2,fill);text(s,cx,cy+1,size,color,{a:'center',w:600,...o})}

/* ---------- 소개: 썼다 지우고 고쳐 쓰는 제목 (typewriter-moves) ---------- */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/** 한글을 자판으로 치는 순서(초성, 중성, 종성)대로 만든 중간 모습들 */
function keystrokes(s){return[...s].reduce(({head,all},ch)=>{const c=ch.charCodeAt(0)-0xac00,jong=c%28,forms=c<0||c>11171?[ch]:[CHO[Math.floor(c/588)],String.fromCharCode(0xac00+c-jong),...(jong?[ch]:[])];return{head:head+ch,all:[...all,...forms.map(f=>head+f)]}},{head:'',all:['']}).all}
const PLAIN='나만 봅니다',PITCH='누구나 씁니다',DRAFT=keystrokes(PLAIN),FINAL=keystrokes(PITCH);
// 치고, 멈춰서 깜박이고, 지운 뒤 더 빠르게 고쳐 쓴다
const TYPE=(()=>{const a=6.2,b=a+DRAFT.length*2*F,c=b+18*F,d=c+PLAIN.length*2.4*F,e=d+FINAL.length*1.5*F;return{a,b,c,d,e}})();
function typed(t){if(t<TYPE.b)return DRAFT[Math.floor(clamp((t-TYPE.a)/(TYPE.b-TYPE.a))*(DRAFT.length-1))];if(t<TYPE.c)return PLAIN;
 if(t<TYPE.d)return PLAIN.slice(0,PLAIN.length-Math.floor((t-TYPE.c)/(TYPE.d-TYPE.c)*PLAIN.length));return FINAL[Math.floor(clamp((t-TYPE.d)/(TYPE.e-TYPE.d))*(FINAL.length-1))]}
function drawHeadline(t){const p=seg(t,5.5,6,out);fade(p,()=>text('내가 만든 웹사이트를',100,430+(1-p)*40,120,C.white,{w:700}));if(t<5.9)return;
 const s=typed(t),blink=x=>Math.floor((t-x)/(4*F))%2===0,busy=t<TYPE.b||(t>=TYPE.c&&t<TYPE.e);text(s,100,590,120,C.white,{w:700});
 if(busy||(t<TYPE.c?blink(TYPE.b):t<TYPE.e+16*F&&blink(TYPE.e)))box(110+width(s,120,{w:700}),532,12,112,3,C.white)}

/* ---------- 권한: 책상 위 카드를 하나씩 들어 보고 고른다 (element-body-moves) ---------- */
const DESK=120,KEYS=[{name:'루트 계정',note:['모든 권한을 가짐','제한할 수 없음'],up:1.2,down:3.4},{name:'AdministratorAccess',note:['모든 서비스를 조작','키가 새면 전부 위험'],up:4,down:6.2},{name:'B3-1-MinimalEC2VPC',note:['EC2와 VPC만, 서울 리전만','인스턴스는 micro만'],up:6.8,down:99}];
function drawKeys(t){view({px:960,py:560,sx:960,sy:560,rx:lerp(30,21,seg(t,0,11,x=>x)),d:2000},()=>{
  fade(seg(t,.1,.6),()=>{shadow(outline(110,330,1700,430,34),30,.12);box(110,330,1700,430,34,'#dcebe4',C.line)});
  const cards=KEYS.map((k,i)=>({...k,i,x:420+i*540,y:545,z:DESK*Math.min(seg(t,k.up,k.up+.45,out),1-fall(clamp((t-k.down)/(8*F)))),done:t>k.down+8*F})).sort((a,b)=>a.z-b.z);
  cards.forEach(k=>fade(seg(t,.3+k.i*.1,.8+k.i*.1),()=>ground(k.x-240,k.y-140,480,280,20,k.z,DESK)));
  cards.forEach(k=>raise(k.z,()=>fade(seg(t,.3+k.i*.1,.8+k.i*.1),()=>{const land=k.done?pulse(t,k.down+8*F,k.down+10*F,k.down+15*F):0,s=1+.05*k.z/DESK-.012*land,w=480*s,h=280*s,pick=k.i===2&&k.z>1,no=k.done;
   box(k.x-w/2,k.y-h/2,w,h,20,no?'#f3f6f5':C.white,no?C.line:pick?C.main:C.line,pick?5:2.5);
   text(k.name,k.x,k.y-72*s,(k.name.length>12?34:40)*s,no?C.mute:pick?C.main:C.ink,{a:'center',w:700});k.note.forEach((n,j)=>text(n,k.x,k.y+(-4+j*44)*s,29*s,C.mute,{a:'center'}));
   if(no)fade(seg(t,k.down+.3,k.down+.5),()=>{box(k.x-95,k.y+82,190,46,23,C.redT,C.red,2);text('쓰지 않음',k.x,k.y+106,26,C.red,{a:'center',w:600})});
   if(k.i===2)fade(seg(t,k.up+.7,k.up+1),()=>{box(k.x-95*s,k.y+82*s,190*s,46*s,23*s,C.main);text('이것만 연결',k.x,k.y+106*s,26*s,C.white,{a:'center',w:600})})})))});
 ['NAT Gateway','ELB','RDS','S3'].forEach((n,i)=>fade(seg(t,9+i*.15,9.4+i*.15),()=>pill(n+' 거부',(960+[-360,-90,115,310][i]),878,27,C.redT,C.red)))}

/* ---------- 둘러보기: 구성도 위를 낮게 날면 부품이 제자리에 내려앉는다 (graze-face-tour) ---------- */
const FLY_H=95,FLYERS=[['user',1.2],['igw',1.9],['rt',3.3],['sg',4.2],['ec2',5.9],['ebs',6.7],['iam',7.7]];
const FLIGHT=[[0,{px:470,py:560,rx:58,rz:-20,s:2.1}],[2.8,{px:840,py:470,rx:56,rz:-12,s:1.95}],[5.4,{px:1300,py:545,rx:54,rz:10,s:1.95}],[8,{px:1230,py:680,rx:48,rz:13,s:1.7}],[10.6,{px:960,py:570,rx:12,rz:0,s:.92}],[13,{px:960,py:570,rx:7,rz:0,s:.94}]];
/** 지점마다 멈추지 않도록 이웃한 지점의 기울기를 이어서 지난다 */
function flight(t){const n=FLIGHT.length-1,i=Math.max(0,FLIGHT.findIndex((k,j)=>j+1===n||t<FLIGHT[j+1][0])),k=j=>FLIGHT[Math.max(0,Math.min(n,j))],h=k(i+1)[0]-k(i)[0],u=clamp((t-k(i)[0])/h),u2=u*u,u3=u2*u;
 const slope=(j,f)=>j===0||j===n?0:(k(j+1)[1][f]-k(j-1)[1][f])/(k(j+1)[0]-k(j-1)[0]);
 return Object.fromEntries(Object.keys(FLIGHT[0][1]).map(f=>[f,(2*u3-3*u2+1)*k(i)[1][f]+(u3-2*u2+u)*h*slope(i,f)+(3*u2-2*u3)*k(i+1)[1][f]+(u3-u2)*h*slope(i+1,f)]))}
function drawTour(t){ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);
 view({...flight(t),sx:960,sy:lerp(570,500,seg(t,8.4,10.6)),d:1500},()=>{shadow(outline(20,170,1860,790,34),40,.5);box(20,170,1860,790,34,C.bg);
  ['region','vpc','subnet'].forEach(k=>zone(k,1));
  // 부품이 내려앉은 뒤에 길이 이어진다
  route('http',seg(t,8.9,9.9),C.main,6);route('out',seg(t,9.2,10.2),C.main,4,[14,11]);
  const air=FLYERS.map(([k,land])=>({k,z:(1-fall(clamp((t-land+1.2)/1.2)))*FLY_H}));
  air.forEach(({k,z})=>{const[x,y,w,h]=M[k];if(z>.5)ground(x,y,w,h,16,z,FLY_H)});air.forEach(({k,z})=>raise(z,()=>node(k)))});
 farBlur(500,9*(1-seg(t,8.8,10.4)));
 const g=ctx.createLinearGradient(0,830,0,940);g.addColorStop(0,'rgba(6,61,46,0)');g.addColorStop(1,'rgba(6,61,46,1)');ctx.fillStyle=g;ctx.fillRect(0,830,W,250)}

/* ---------- 연결: 내 컴퓨터 화면이 뒤집혀 공개 주소가 된다 (integration-hub-map) ---------- */
const FLIP=1.9,FLIP_LEN=35*F,JOIN=FLIP+FLIP_LEN+.12,PIPE=JOIN+11*F,HUB={x:960,y:500,w:600,h:360};
const SPOTS=[[290,320,'Internet Gateway','인터넷과 만나는 문'],[290,690,'Route Table','0.0.0.0/0 → igw'],[960,862,'Public Subnet','퍼블릭 IP 자동 할당'],[1630,690,'Security Group','80은 모두, 22는 나만'],[1630,320,'EC2 · Nginx','페이지와 /health']];
const PIPES=SPOTS.map(([x,y])=>{if(x===HUB.x)return curve([x,y-60],[x,y-80],[x,HUB.y+HUB.h/2+30],[x,HUB.y+HUB.h/2]);const d=x<HUB.x?1:-1,a=[x+d*210,y],b=[HUB.x-d*HUB.w/2,HUB.y+(y<HUB.y?-70:70)];return curve(a,[a[0]+d*90,a[1]],[b[0]-d*90,b[1]],b)});
function browser(x,y,w,h,url,fill=C.white){box(x,y,w,h,24,fill,C.line,3);for(let i=0;i<3;i++)box(x+28+i*28,y+27,16,16,8,C.line);box(x+124,y+16,w-152,40,20,C.bg);text(url,x+148,y+37,25,C.mute,{mono:1})}
function drawHub(t){const turn=seg(t,FLIP,FLIP+FLIP_LEN,p=>1-Math.pow(1-p,3))*180,ry=turn-7*pulse(t,FLIP-.45,FLIP-.12,FLIP+.05),{x,y,w,h}=HUB,l=x-w/2,u=y-h/2;
 PIPES.forEach(p=>{const grow=seg(t,PIPE,PIPE+9*F,out);strokePath(p,grow,C.tint,20);strokePath(p,grow,C.main,8)});
 fade(seg(t,PIPE+.35,PIPE+.6),()=>PIPES.forEach((p,i)=>strokePath(p,1,C.white,5,[16,74],-(t*138+i*31))));
 view({px:x,py:y,sx:x,sy:y,ry:ry>90?ry-180:ry,d:1700,s:lerp(.94,1,seg(t,.2,.7,out))*(1+.012*Math.sin((t-PIPE)*2.4)*seg(t,PIPE+.5,PIPE+1.2))},()=>fade(seg(t,.2,.6),()=>{shadow(outline(l+10,u+30,w-20,h-10,26),34,.24);
  if(ry>90){box(l,u,w,h,26,C.main);text('누구나 접속',x,y-52,80,C.white,{w:700,a:'center'});text('http://'+DATA.ip+'/',x,y+34,34,C.pale,{mono:1,a:'center'});fade(seg(t,PIPE+.4,PIPE+.8),()=>{box(x-150,y+82,300,56,28,C.white);text('부품 5개 연결됨',x,y+111,28,C.main,{w:600,a:'center'})})}
  else{browser(l,u,w,h,'http://localhost');text('Hello Cloud',l+44,y-28,60,C.ink,{w:700});text('내 컴퓨터에서만 보입니다',l+44,y+44,32,C.mute)}}));
 // 카드가 옆면을 보이는 순간에만 짧게 빛난다
 const edge=FLIP+FLIP_LEN*(1-Math.cbrt(.5));fade(pulse(t,edge-F,edge+F,edge+4*F),()=>{const g=ctx.createRadialGradient(0,0,0,0,0,300);g.addColorStop(0,'rgba(143,227,192,.95)');g.addColorStop(1,'rgba(143,227,192,0)');ctx.save();ctx.translate(x,y);ctx.scale(.22,1);ctx.fillStyle=g;ctx.fillRect(-320,-320,640,640);ctx.restore()});
 const pop=clamp((t-JOIN)/(10*F)),k=pop<=0?0:1+2.2*Math.pow(pop-1,3)+1.2*Math.pow(pop-1,2);
 if(k>0)SPOTS.forEach(([sx,sy,name,role])=>fade(seg(t,JOIN,JOIN+.1),()=>{ctx.save();ctx.translate(sx,sy);ctx.scale(k,k);card(-210,-60,420,120,22);text(name,0,-19,34,C.ink,{w:700,a:'center'});text(role,0,25,26,C.mute,{a:'center'});ctx.restore()}))}

/* ---------- 확인: 유리 입력창에 명령을 치면 빛이 글자에 자리를 내준다 (glass-pill-dictation-typing) ---------- */
const PILL_POP=.6,PILL_TIME=3,ASK='curl -i http://'+DATA.ip+'/health';
function drawPill(t,cx,cy,ask=ASK){const p=seg(t,PILL_POP,PILL_POP+20*F,snappy),glow=1-seg(t,PILL_POP+10*F,PILL_TIME-.1),w=1400,h=128,k=lerp(1.25,1,p);
 fade(seg(t,PILL_POP,PILL_POP+2*F,x=>x),()=>{ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
  const sun=ctx.createRadialGradient(420,0,0,420,0,460);sun.addColorStop(0,'rgba(245,176,75,'+.6*glow+')');sun.addColorStop(1,'rgba(245,176,75,0)');ctx.save();ctx.scale(1,.42);ctx.fillStyle=sun;ctx.fillRect(-60,-470,960,940);ctx.restore();
  ctx.save();ctx.shadowColor=SHADE+'.2)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;box(-w/2,-h/2,w,h,64,'#fbfdfc');ctx.restore();
  const g=ctx.createLinearGradient(-w/2,0,w/2,0);[[0,0],[.38,.14],[.78,.55],[1,.95]].forEach(([x,a])=>g.addColorStop(x,'rgba(247,184,92,'+a*glow+')'));box(-w/2,-h/2,w,h,64,g);box(-w/2,-h/2,w,h,64,null,mix(C.line,C.white,glow),2.5);
  const bx=w/2-64,tone=mix(C.mute,C.white,glow);ctx.beginPath();ctx.arc(bx,0,44,0,7);ctx.fillStyle='rgba(190,105,10,'+glow+')';ctx.fill();ctx.strokeStyle=mix(C.line,'#be690a',glow);ctx.lineWidth=2.5;ctx.stroke();
  line(bx+16,-17,bx+16,8,tone,5);arrow(bx+18,8,bx-20,8,tone,5,13);
  const n=Math.floor(ask.length*clamp((t-PILL_POP-.3)/(PILL_TIME-PILL_POP-.4))+1e-6),s=ask.slice(0,n);text(s,-w/2+56,1,44,C.ink,{mono:1,w:600});if(t<PILL_TIME+.3)box(-w/2+62+width(s,44,{mono:1,w:600}),-30,5,60,2,C.main);ctx.restore()})}

/* ---------- 정리: 지운 항목이 한 장씩 쌓이며 더미를 누른다 (list-stack-press) ---------- */
const SWEPT=[['EC2 인스턴스','Stop이 아니라 Terminate','EC2'],['EBS 볼륨','인스턴스와 함께 삭제','EBS'],['Elastic IP','만들지 않았어도 0건을 기록','Elastic'],['Internet Gateway','VPC에서 떼고 나서 삭제','Internet'],['VPC','안을 모두 비운 뒤 마지막에','VPCs']];
const CUE=i=>1.6+i*.95,FLY=22*F,LAST_CUE=CUE(SWEPT.length-1);
function drawSweep(t){const landed=SWEPT.filter((_,i)=>t>=CUE(i)).length,press=SWEPT.reduce((s,_,i)=>s+(i&&t>CUE(i)?10*pulse(t,CUE(i),CUE(i)+4*F,CUE(i)+10*F):0),0);
 SWEPT.forEach(([name,note,key],i)=>{const c=CUE(i),q=clamp((t-c+FLY)/FLY);if(q<=0)return;const z=1-out(q),y=236+i*136+z*620+(i<landed-1||t>=c+.01?press:0),k=1+.06*z;
  ctx.save();ctx.translate(640,y+58);ctx.rotate((i%2?1:-1)*2.2*z*Math.PI/180);ctx.scale(k,k);card(-540,-58,1080,116,18,C.white,C.line,z);
  // 카드가 멈춘 뒤에 확인 표시와 형광 바탕이 따라온다
  const mark=seg(t,c+3*F,c+10*F,out),nw=width(name,38,{w:700});if(mark>0)box(-440,-39,(nw+20)*mark,46,8,C.tint);
  box(-512,-25,50,50,25,mix(C.line,C.main,mark));check(-487,0,12,seg(t,c+.12,c+.42));text(name,-430,-15,38,C.ink,{w:700});text(note,-430,29,27,C.mute);text(DATA.leftovers[key]+'건',505,0,46,C.main,{w:700,a:'right'});
  const sweep=seg(t,LAST_CUE+.75,LAST_CUE+1.35,x=>x);if(sweep>0&&sweep<1){ctx.beginPath();ctx.roundRect(-540,-58,1080,116,18);ctx.clip();const x=lerp(-900,900,sweep)-i*28,s=ctx.createLinearGradient(x-150,0,x+150,40);s.addColorStop(0,'rgba(143,227,192,0)');s.addColorStop(.5,'rgba(143,227,192,.4)');s.addColorStop(1,'rgba(143,227,192,0)');ctx.fillStyle=s;ctx.fillRect(-540,-58,1080,116)}ctx.restore()});
 // 첫 카드보다 숫자판이 먼저 나와 시선을 모은다
 const a=seg(t,.45,.85,out),roll=landed?landed-1+seg(t,CUE(landed-1),CUE(landed-1)+8*F,out):0,done=t>LAST_CUE+.6;
 fade(a,()=>{ctx.save();ctx.translate(1520,480);ctx.scale(lerp(.9,1,a),lerp(.9,1,a));text('확인한 항목',0,-150,36,C.mute,{a:'center'});const lh=200;ctx.save();ctx.beginPath();ctx.rect(-190,-lh/2,380,lh);ctx.clip();for(const j of[Math.floor(roll),Math.floor(roll)+1])text(String(j),-70,(j-roll)*lh,190,C.main,{mono:1,w:600,a:'center'});text('/5',70,0,110,C.mute,{mono:1,a:'center'});ctx.restore();ctx.restore()});
 if(done)fade(seg(t,LAST_CUE+.6,LAST_CUE+.9),()=>pill('RESULT: CLEAN',1520,690,38,C.main,C.white,{mono:1}))}

/* ---------- 요약: 증거 화면이 한 칸씩 넘어가고 동사가 바뀐다 (word-relay-filmstrip) ---------- */
const VERBS=['올립니다','지킵니다','치웁니다'],NOTES=['스크립트 하나로 VPC부터 EC2까지.','필요한 포트만, 필요한 사람에게만.','만든 순서의 반대로, 0건이 될 때까지.'];
const CUT=[0,2.9,5.8],REEL={x:100,w:820,h:460,gap:90,cy:540};
const shell=rows=>rows.forEach(([kind,s],i)=>{const y=96+i*68;if(kind==='in'){text('$',44,y,32,'#8fb3a6',{mono:1});text(s,80,y,32,C.white,{mono:1})}else text(s,80,y,32,C.mint,{mono:1,w:600})});
const FRAMES=[{dark:1,draw(){shell([['in','scripts/create-infra.sh'],['out','VPC, Subnet, IGW, Route'],['out','SG, Key Pair, EC2'],['in','curl http://'+DATA.ip+'/health'],['out',DATA.health.body]])}},
 {draw(){text('인바운드 규칙',44,70,34,C.mute,{w:600});[['80','0.0.0.0/0','누구나'],['22','내 IP/32','나만']].forEach((r,i)=>{const y=122+i*150;box(44,y,732,122,16,C.tint,C.main,3);text(r[0],84,y+62,58,C.main,{mono:1,w:600});text(r[1],210,y+62,38,C.ink,{mono:1});text(r[2],736,y+62,38,C.ink,{a:'right',w:700})});text('나머지 포트는 모두 닫힘',44,427,27,C.mute)}},
 {dark:1,draw(){shell([['in','scripts/check-leftovers.sh'],...['EC2','EBS','VPCs'].map(k=>['out',(k==='VPCs'?'VPC':k).padEnd(8)+DATA.leftovers[k]]),['out','RESULT: CLEAN']])}}];
/** 글자가 가려진 칸 아래에서 하나씩 올라오고, 다음 말이 오기 전에 먼저 위로 빠진다 */
function relay(word,x,y,size,color,start,end,t){const h=size*1.3,leave=seg(t,end-8*F,end,p=>p*p);ctx.save();ctx.beginPath();ctx.rect(x-10,y-h/2,900,h);ctx.clip();
 [...word].forEach((ch,i)=>{const p=seg(t,start+i*1.6*F,start+(i*1.6+16)*F,out);if(p>0&&leave<1)text(ch,x+width(word.slice(0,i),size,{w:700}),y+(1-p)*h-leave*h,size,mix(color,C.mute,seg(t,end-14*F,end-6*F)),{w:700})});ctx.restore()}
function drawRelay(t){ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);const n=CUT.filter(c=>t>=c).length-1,pos=CUT.reduce((s,c,i)=>s+(i?seg(t,c-8*F,c+10*F):0),0);
 fade(seg(t,.05,.5),()=>FRAMES.forEach((f,i)=>{const far=Math.abs(i-pos),d=Math.min(1,far),k=1-.06*d;if(far>1.6)return;ctx.save();ctx.translate(REEL.x+REEL.w/2,REEL.cy+(i-pos)*(REEL.h+REEL.gap));ctx.scale(k,k);ctx.translate(-REEL.w/2,-REEL.h/2);
  card(0,0,REEL.w,REEL.h,26,f.dark?C.ink:C.white,f.dark?null:C.line,1-d);f.draw();fade(.68*d,()=>box(-3,-3,REEL.w+6,REEL.h+6,28,C.bg));ctx.restore()}));
 const start=n?CUT[n]+7*F:.7,end=CUT[n+1]??1e3,near=CUT.slice(1).reduce((m,c)=>t>=c-8*F&&t<c+26*F?(t<c?1-seg(t,c-8*F,c-2*F):seg(t,c+10*F,c+26*F)):m,seg(t,.6,1.1));
 line(REEL.x+REEL.w+10,REEL.cy,lerp(REEL.x+REEL.w+10,990,near),REEL.cy,C.main,4);fade(seg(t,.3,.8),()=>text('내 웹사이트를',1030,REEL.cy-78,84,C.mute,{w:500}));relay(VERBS[n],1030,REEL.cy+62,136,C.main,start,end,t);
 fade(seg(t,start,start+.3)*(1-seg(t,end-10*F,end-2*F)),()=>{text((n+1)+' / '+VERBS.length,1034,REEL.cy-190,30,C.main,{mono:1,w:600});text(NOTES[n],1034,REEL.cy+196,36,C.ink)})}

/* ---------- 끝: 끝말이 세로로 굴러 답에 멈춘다 (vertical-word-roll-blur-cycle) ---------- */
const REELWORDS=['나','친구','평가자','누구나'],ROLL_AT=[1.5,2.55,3.6],ROLL_LEN=.62,settle=u=>{const b=u-1;return .7*(1-Math.pow(1-u,5))+.3*(1+2.7*b*b*b+1.7*b*b)};
/** 세로 방향으로만 흐린 글자. 여러 번 겹쳐 그리므로 모든 브라우저에서 같다. */
function blurY(s,x,y,size,color,alpha,b){if(b<.4)return fade(alpha,()=>text(s,x,y,size,color,{w:700}));for(let i=-9;i<=9;i++)fade(alpha*.115*Math.exp(-i*i/40),()=>text(s,x,y+i*b*.24,size,color,{w:700}))}
function wordRoll(t,x,y,size){const row=size*1.32,where=q=>ROLL_AT.reduce((s,a)=>s+settle(clamp((q-a)/ROLL_LEN)),0),pos=where(t),speed=Math.abs(where(t+F)-where(t))*14;ctx.save();ctx.beginPath();ctx.rect(x-10,y-row*1.5,900,row*3);ctx.clip();
 REELWORDS.forEach((w,i)=>{const d=Math.abs(i-pos);if(d>2)return;const rest=i===REELWORDS.length-1?1:1-seg(t,ROLL_AT[2]+1.1,ROLL_AT[2]+1.7),a=(d<1?1-.65*d:Math.max(.08,.35-.27*(d-1)))*rest;blurY(w,x,y+(i-pos)*row,size,mix(C.pale,C.white,clamp(1-2.4*d)),a,(d<1?9*d:9+5*(d-1))+speed)});ctx.restore()}
function drawEnd(t){ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);const stem='접속하는 사람은 ';fade(seg(t,.5,1),()=>{text(stem,100,350,120,C.white,{w:700});wordRoll(t,100+width(stem,120,{w:700}),350,120)});
 [['접속 확인','GET /health → '+DATA.health.code+' '+DATA.health.body],['접근 제한','80은 모두, 22는 내 IP만'],['비용 정리','남은 리소스 0건']].forEach((r,i)=>fade(seg(t,4.6+i*.3,5.1+i*.3),()=>{text(r[0],104,660+i*80,40,C.pale);text(r[1],380,660+i*80,44,C.white,{w:600})}))}
