/* ---------- 장면 순서와 효과음. soundtrack.py 가 video.cues 를 읽어 evaluation.m4a 를 만든다. ---------- */
const DRAW={intro:drawOpening,outro:drawClosing};
const SCENES=DATA.scenes.map(s=>({...s,caps:s.lines,draw(t){(DRAW[s.id]||drawItem)(this,t)}})),LAST=SCENES[SCENES.length-1],DURATION=LAST.at+LAST.dur;
const sceneAt=t=>SCENES.reduce((n,s,i)=>s.at<=t?i:n,0),SLIDE=.6;
function render(at){const t=Math.max(0,Math.min(DURATION-1e-4,at)),i=sceneAt(t),s=SCENES[i],l=t-s.at;ctx.save();s.draw(l);
 if(i&&l<SLIDE){const prev=SCENES[i-1];ctx.beginPath();ctx.rect(0,0,W,H*(1-ease(l/SLIDE)));ctx.clip();prev.draw(prev.dur-1e-4)}ctx.restore()}
/** 답변마다 나는 소리 [답변 차례, 답변 시작부터의 시각, 종류, 음 높이, 크기]. 화면 코드의 시각과 맞춘다. */
const HITS={'1-1':[0,1,2,3].map(i=>[i,.72,'thud',i,1.1]).concat([[3,1.5,'chime',4]]),'1-2':[[0,.1,'pop',0],[2,.5,'ok'],[2,1.6,'ok'],[2,2.7,'ok'],[3,.1,'warn',0,.5]],'1-3':[[1,.1,'dock',3,.8],[2,.1,'dock',1,.8],[3,.2,'riser',0,.6],[3,1.6,'chime',2]],
 '1-4':[[0,.4,'move'],[0,.9,'chime',1],[1,1.8,'ok'],[2,1.2,'ok']],'1-5':[0,1,2,3,4].map(i=>[1,.4+i*.22,'blip',4-i]).concat([[2,.2,'pop',2],[3,.1,'warn',0,.5]]),'2-1':[[0,.3,'move'],[1,.4,'blip',3],[2,1.6,'ok'],[3,.2,'blip',5],[3,.6,'whoosh',0,.6],[3,3.3,'chime',4]],
 '2-2':[[1,.9,'ok'],[1,2.2,'ok'],[2,.9,'thud',0],[2,2.2,'thud',1],[3,.9,'thud',2]],'2-3':[[0,1.1,'whoosh',0,.8],[0,2.1,'chime',2],[1,.5,'dock',1,.7],[2,.5,'dock',3,.7],[3,1,'ok']],'2-4':[0,1,2,3].flatMap(i=>[[i,i?-.25:0,'whoosh',0,.5],[i,.3,'pop',i*2]]),
 '3-1':[[0,1.4,'ok'],[1,1.4,'drop'],[2,.4,'dock',2],[2,2.1,'chime',4],[3,.7,'error',0,.5],[3,1.3,'ok']],'3-2':[[0,1.5,'ok'],[0,2.6,'error',0,.6],[1,1.5,'ok'],[1,2.6,'error',0,.6],[2,0,'pop',2],[3,.2,'thud',0],[3,1.3,'chime',4]],
 '3-3':[[0,.1,'move'],[1,.1,'error'],[1,1.6,'error'],[2,0,'dock',2],[2,1.6,'pop',3],[3,.2,'move'],[3,1,'chime',3]],'3-4':[[0,.7,'thud',0],[0,1.4,'warn'],[1,.8,'blip',1],[1,1.75,'chime',2],[1,2.7,'blip',2],[2,.8,'error',0,.5],[2,1.6,'ok'],[3,.1,'warn',0,.5]],
 '4-1':[[0,0,'warn'],[0,1.4,'error',0,.6]].concat([1,2,3,4].flatMap(i=>[[i,0,'move',i,.7],[i,1,'chime',i,.7]])),'4-2':[[0,1.6,'error'],[1,.7,'error',0,.6],[1,2.2,'ok'],[2,.8,'blip',3],[3,.1,'dock',3]],
 '4-3':[[0,0,'warn'],[1,.1,'drop'],[2,.2,'dock',2],[2,1.6,'chime',3],[3,.3,'move'],[3,1.2,'pop',2],[4,.1,'warn']],'4-4':[[0,0,'pop',0],[1,0,'thud',0],[2,0,'thud',1],[2,.45,'thud',2],[2,.9,'thud',3],[2,1.35,'thud',4],[3,.9,'error'],[4,0,'pop',1],[4,.6,'pop',3],[4,1.2,'pop',5],[4,1.8,'chime',4]]};
const CUES=(()=>{const list=[],add=(t,kind,n=0,g=1)=>list.push({t,kind,n,g});
 const typing=(from,to,chars)=>{const n=Math.min(chars,Math.round((to-from)/.075));for(let i=0;i<n;i++)add(from+(to-from)*i/n,'key',i)};
 SCENES.forEach((s,i)=>{if(i)add(s.at,'whoosh',0,.7);if(s.question){add(s.at+.35,'pop',Number(s.id[0]));add(s.at+s.q-.3,'move',0,.7)}});
 Object.entries(HITS).forEach(([id,hits])=>{const s=SCENES.find(x=>x.id===id);hits.forEach(([line,dt,kind,n,g])=>add(s.at+s.lines[line][0]+dt,kind,n,g))});
 const k=RETYPE;typing(k.a,k.b,MADE_KEYS.length);typing(k.c,k.d,MADE.length);typing(k.d,k.e,TELL_KEYS.length);GROUP_SIZE.forEach((_,g)=>add(k.e+.2+g*.18,'pop',g*2,.7));
 const login=SCENES.find(s=>s.id==='1-2');typing(login.at+login.lines[0][0]+.3,login.at+login.lines[0][0]+PILL_TIME-PILL_POP-.1,LOGIN.length);
 REPLY_AT.forEach((a,i)=>add(LAST.at+a,'move',i,.8));add(LAST.at+REPLY_AT[1]+.5,'shimmer');for(let i=0;i<3;i++)add(LAST.at+LAST.lines[1][0]+.4+i*.35,'pop',i*2,.6);
 return list.sort((a,b)=>a.t-b.t)})();
