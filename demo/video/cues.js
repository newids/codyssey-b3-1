/* ---------- 효과음 목록. 화면과 같은 상수에서 시각을 얻으므로 연출을 고쳐도 소리가 따라온다. ----------
 * sound.py 가 video.cues 를 읽어 video.m4a 를 만든다.
 * t: 영상 전체 기준 시각(초), kind: demo/sound/synth.py 의 효과음 이름, n: 음 높이 순서, g: 크기 배율 */
const CUES=(()=>{const list=[];
 const on=(name,fn)=>{const s=SCENES.find(x=>x.name===name);fn((t,kind,n=0,g=1)=>list.push({t:s.at+t,kind,n,g}))};
 const typing=(add,a,dur,chars)=>{const n=Math.max(1,Math.min(chars,Math.round(dur/.075)));for(let i=0;i<n;i++)add(a+dur*i/n,'key',i)};
 SCENES.forEach(s=>{if(s.wipe)list.push({t:s.at,kind:'whoosh',n:0,g:1})});
 on('소개',add=>{add(.3,'pop',0);add(1.2,'ok');add(2.2,'pop',1);add(3,'error');
  typing(add,TYPE.a,TYPE.b-TYPE.a,DRAFT.length);typing(add,TYPE.c,TYPE.d-TYPE.c,PLAIN.length);typing(add,TYPE.d,TYPE.e-TYPE.d,FINAL.length);add(TYPE.e+.1,'chime',2)});
 on('권한',add=>{KEYS.forEach((k,i)=>{add(k.up,'move',i,.8);if(i<2){add(k.down+8*F,'thud',i);add(k.down+.35,'error',0,.6)}else add(k.up+.75,'chime',1)});for(let i=0;i<4;i++)add(9+i*.15,'pop',3-i,.8)});
 on('네트워크',add=>{NET.forEach(([a],i)=>{add(a,'pop',i);add(a+.35,'thud',i,.7)});add(7.75,'dock',2,.8);add(10.9,'move',0,.8);add(12.4,'riser',0,.7);add(14.5,'chime',4)});
 on('보안 그룹',add=>LANES.forEach((l,i)=>{const a=LANE(i);add(a,'move',i,.8);add(a+1.25,l[2]?'ok':'warn');if(!l[2])add(a+1.45,'drop',0,.8)}));
 on('서버',add=>{BOOT.forEach(([code],i)=>{typing(add,BOOT_AT(i),.5,code.length);add(BOOT_AT(i)+.7,'blip',i)});add(BOOT_END+.3,'chime',3);[0,1].forEach(i=>{add(BOOT_END+.7+i*1.3,'pop',i);add(BOOT_END+1.35+i*1.3,'ok')})});
 on('둘러보기',add=>{FLYERS.forEach(([,land],i)=>add(land,'thud',i,.9));add(8.9,'move',0,.8);add(10,'chime',3,.8)});
 on('연결',add=>{add(FLIP-.1,'whoosh',0,.8);for(let i=0;i<5;i++)add(JOIN+i*.03,'pop',i,.6);add(PIPE+.35,'shimmer')});
 on('확인',add=>{add(PILL_POP,'pop',0);typing(add,PILL_POP+.3,PILL_TIME-PILL_POP-.4,ASK.length);for(let i=0;i<4;i++){add(3.5+[0,1.3,1.9,3.2][i],'blip',i);if(i)add(7.5+i*.6,'blip',3-i,.8)}add(9.5,'ok');add(10.6,'dock',4)});
 on('점검',add=>{add(.8,'warn');add(2.8,'error');PROBES.forEach((_,i)=>{add(PROBE(i),'move',i,.7);add(PROBE(i)+1.1,'chime',i,.7)})});
 on('정리',add=>{SWEPT.forEach((_,i)=>{add(CUE(i),'thud',i,1.2);add(CUE(i)+.15,'blip',i)});add(LAST_CUE+.7,'shimmer')});
 on('요약',add=>CUT.forEach((c,i)=>{if(i)add(c-.25,'whoosh',0,.6);add(c+.75,'pop',i*2)}));
 on('끝',add=>{ROLL_AT.forEach((a,i)=>add(a,'move',i,.8));add(ROLL_AT[2]+ROLL_LEN*.8,'shimmer');for(let i=0;i<3;i++)add(4.6+i*.3,'pop',i*2,.5)});
 return list.sort((a,b)=>a.t-b.t)})();
