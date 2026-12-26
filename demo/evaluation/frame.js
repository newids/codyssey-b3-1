/* ---------- 질문 카드, 머리말, 소개와 마무리. 그리기 도구는 ../video 의 draw.js, shots.js, scenes.js 를 함께 쓴다. ----------
 * 레시피 참고: video-shotcraft(https://github.com/Vincentwei1021/video-shotcraft, Apache-2.0). 괄호가 레시피 이름이다. */
const GROUP_SIZE=[5,4,4,4],QUESTIONS=DATA.scenes.filter(s=>s.question);
/** 폭에 맞춰 낱말 단위로 줄을 나눈다 */
function wrapped(s,size,max,o){return s.split(' ').reduce((rows,word)=>{const last=rows[rows.length-1],next=last?last+' '+word:word;return width(next,size,o)<=max||!last?[...rows.slice(0,-1),next]:[...rows,word]},[''])}
/** 정한 줄 수에 들어가는 가장 큰 글자를 고른다 */
function fitted(s,sizes,max,rows,o){for(const size of sizes){const lines=wrapped(s,size,max,o);if(lines.length<=rows)return{size,lines}}throw new Error('글이 너무 깁니다: '+s)}
/** 폭을 넘으면 글자를 줄여 한 줄로 쓴다 */
function label(s,x,y,size,color,max,o={}){const w=width(s,size,o);text(s,x,y,w>max?size*max/w:size,color,o)}
const appear=(t,a,d=.45)=>seg(t,a,a+d,out);
function rising(t,a,fn,move=26){const p=appear(t,a);if(p>0)fade(p,()=>{ctx.save();ctx.translate(0,(1-p)*move);fn();ctx.restore()})}
/** 지금 보고 있는 답변의 차례. 아직 시작 전이면 -1 */
const turn=(t,b)=>b.filter(x=>t>=x).length-1;
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()}
function cross(x,y,r,p,color=C.red){if(p<=0)return;const a=r*clamp(p*2),b=r*clamp(p*2-1);ctx.lineCap='round';line(x-r,y-r,x-r+a*2,y-r+a*2,color,r*.36);if(p>.5)line(x+r,y-r,x+r-b*2,y-r+b*2,color,r*.36);ctx.lineCap='butt'}
/** 검은 명령 창. rows: [나타날 시각, 'in' 또는 'out', 글] */
function terminal(x,y,w,h,rows,t,size=30,gap=52){box(x,y,w,h,20,C.ink);rows.forEach(([a,kind,s],i)=>{if(t<a)return;const yy=y+48+i*gap;if(kind==='in'){text('$',x+32,yy,size,'#8fb3a6',{mono:1});const n=Math.floor(s.length*clamp((t-a)/.6)+1e-6);label(s.slice(0,n),x+64,yy,size,C.white,w-96,{mono:1})}else fade(appear(t,a,.25),()=>label(s,x+64,yy,size,kind==='bad'?'#ff9dad':C.mint,w-96,{mono:1,w:600}))})}

/* ---------- 질문: 번호와 질문 전문을 크게 보여 준 뒤 위로 물러난다 ---------- */
function drawQuestion(sc,t){ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);const p=appear(t,.25,.6);
 fade(p,()=>{text('항목 '+sc.id[0]+'  '+sc.group,100,170,44,C.pale,{w:600});text(sc.id,92+(1-p)*-40,350,230,C.white,{mono:1,w:600})});
 const{size,lines}=fitted(sc.question,[66,60,54],1720,3,{w:600});lines.forEach((s,i)=>fade(appear(t,.45+i*.12,.6),()=>text(s,100,590+i*size*1.42,size,C.white,{w:600})));
 const here=QUESTIONS.findIndex(q=>q.id===sc.id);QUESTIONS.forEach((q,i)=>{const g=Number(q.id[0])-1,x=100+i*72+g*44;box(x,930,56,12,6,i<here?C.pale:i===here?C.white:'#2b5f50')});
 fade(p,()=>text((here+1)+' / '+QUESTIONS.length,1820,936,34,C.pale,{a:'right',mono:1}))}
/** 답변하는 동안에도 질문 전문을 위에 남겨 둔다 */
function drawHead(sc){const o={w:600},{size,lines}=fitted(sc.question,[38,35,32],1536,2,o),y=lines.length>1?88:112;pill(sc.id,176,112,42,C.main,C.white,{mono:1});lines.forEach((s,i)=>text(s,284,y+i*size*1.34,size,C.ink,o))}
function noteOf(sc,light){if(sc.note)text(sc.note,1820,1042,24,light?C.pale:C.mute,{a:'right'})}
const TURN=.4;
function drawItem(sc,t){ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);const b=sc.lines.map(x=>x[0]);
 if(t>sc.q-TURN){drawHead(sc);fade(seg(t,sc.q,sc.q+.5)*(1-seg(t,sc.dur-.35,sc.dur)),()=>{BODY[sc.id](t,b);noteOf(sc)});caption(sc,t)}
 if(t<sc.q+TURN){ctx.save();ctx.beginPath();ctx.rect(0,0,W,H*(1-seg(t,sc.q-TURN,sc.q+TURN)));ctx.clip();drawQuestion(sc,t);ctx.restore()}}

/* ---------- 소개: '만들었습니다'를 지우고 고쳐 쓴다 (typewriter-moves) ---------- */
const MADE='만들었습니다',TELL='설명할 수 있습니다',MADE_KEYS=keystrokes(MADE),TELL_KEYS=keystrokes(TELL);
const RETYPE=(()=>{const a=.9,b=a+MADE_KEYS.length*2*F,c=b+16*F,d=c+MADE.length*2.4*F;return{a,b,c,d,e:d+TELL_KEYS.length*1.5*F}})();
function retyped(t){const k=RETYPE,pick=(list,a,b)=>list[Math.floor(clamp((t-a)/(b-a))*(list.length-1))];
 return t<k.b?pick(MADE_KEYS,k.a,k.b):t<k.c?MADE:t<k.d?MADE.slice(0,MADE.length-Math.floor((t-k.c)/(k.d-k.c)*MADE.length)):pick(TELL_KEYS,k.d,k.e)}
function drawOpening(sc,t){ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);const o={w:700},s=retyped(t),k=RETYPE,busy=t<k.b||(t>=k.c&&t<k.e);
 fade(appear(t,.2,.6),()=>{text('B3-1 평가 답변',100,170,44,C.pale,{w:600});text('이 구성을',100,340,120,C.white,o)});text(s,100,500,120,C.white,o);
 if(t>.6&&(busy||(t<k.e+.5&&Math.floor(t/(4*F))%2===0)))box(112+width(s,120,o),442,12,112,3,C.white);
 GROUP_SIZE.forEach((n,g)=>rising(t,k.e+.2+g*.18,()=>{const x=100+g*440;box(x,660,400,190,22,null,C.pale,3);text('항목 '+(g+1),x+32,714,32,C.pale,{w:600});text(QUESTIONS.find(q=>q.id[0]==g+1).group,x+32,768,40,C.white,{w:700});for(let i=0;i<n;i++)box(x+32+i*52,808,40,12,6,C.pale);text(n+'개',x+368,714,32,C.white,{a:'right',w:600})}));
 caption({...sc,light:1},t)}

/* ---------- 마무리: 끝말이 세로로 굴러 멈춘다 (vertical-word-roll-blur-cycle) ---------- */
const REPLIES=['보여 줍니다','설명합니다','대처합니다'],REPLY_AT=[1.5,2.7];
function drawClosing(sc,t){ctx.fillStyle=C.deep;ctx.fillRect(0,0,W,H);const size=112,row=size*1.32,stem='질문을 받으면 ',x=100+width(stem,size,{w:700}),y=330,where=q=>REPLY_AT.reduce((s,a)=>s+settle(clamp((q-a)/ROLL_LEN)),0),pos=where(t),speed=Math.abs(where(t+F)-pos)*14;
 fade(appear(t,.2,.6),()=>{text(stem,100,y,size,C.white,{w:700});ctx.save();ctx.beginPath();ctx.rect(x-10,y-row*1.4,900,row*2.8);ctx.clip();
  REPLIES.forEach((w,i)=>{const d=Math.abs(i-pos);if(d<2)blurY(w,x,y+(i-pos)*row,size,mix(C.pale,C.white,clamp(1-2.4*d)),d<1?1-.7*d:.3*(2-d),(d<1?9*d:9)+speed)});ctx.restore()});
 const b=sc.lines[1][0];rising(t,b,()=>text('실습 뒤에 채울 것',104,600,38,C.pale,{w:600}));
 [['실제 화면 캡처','docs/screenshots/'],['겪은 장애 1건','docs/troubleshooting.md'],['정리 근거','docs/cleanup-checklist.md']].forEach(([a,path],i)=>rising(t,b+.4+i*.35,()=>{const x=100+i*580;box(x,650,550,190,22,null,C.pale,3,[14,10]);text(a,x+36,716,42,C.white,{w:700});label(path,x+36,782,28,C.pale,480,{mono:1})}));
 text('나레이션은 AI 음성입니다',1820,1042,24,C.pale,{a:'right'});caption({...sc,light:1},t)}
