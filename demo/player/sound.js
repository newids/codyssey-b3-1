/* ---- 소리. 파일로 열어도(file://) 되도록 fetch 대신 Audio를 쓴다. ----
 * 나레이션은 재생 중에만 읽고, 단계는 말이 끝나면 넘어간다. */
const SOUND=(()=>{
 const LEVEL={music:.5,duck:.2,effect:.45,voice:1},on={voice:true,music:true},bank=new Map();
 const load=name=>{if(!bank.has(name)){const a=new Audio('sound/'+name+'.m4a');a.preload='auto';bank.set(name,a)}return bank.get(name)};
 const music=load('music');music.loop=true;music.volume=LEVEL.music;
 let voice=null,active=false,timers=[],fading=0;
 /** 음악 크기를 서서히 옮긴다 */
 const level=to=>{clearInterval(fading);fading=setInterval(()=>{const d=to-music.volume;if(Math.abs(d)<.02){music.volume=to;clearInterval(fading)}else music.volume+=d*.18},40)};
 const quiet=()=>{if(voice){voice.pause();voice.onended=voice.onerror=null}};
 return{
  on,load,
  /** 말을 시작하거나 이어서 한다. blocked: 브라우저가 소리를 막음, failed: 파일을 읽지 못함 */
  speak(name,rate,{ended,blocked,failed}){const a=load('voice/'+name);if(voice!==a){quiet();voice=a;a.currentTime=0}
   a.volume=LEVEL.voice;a.playbackRate=rate;a.onended=()=>{level(LEVEL.music);ended()};a.onerror=failed;
   if(a.error)return failed();if(a.ended)return ended();level(LEVEL.duck);
   a.play().catch(e=>{if(voice!==a||e.name==='AbortError')return;e.name==='NotAllowedError'?blocked():failed()})},
  /** 단계를 옮길 때: 하던 말과 예약한 효과음을 버린다 */
  reset(){quiet();voice=null;timers.forEach(clearTimeout);timers=[]},
  pause(){quiet();level(LEVEL.music)},
  background(play){active=play;if(play&&on.music)music.play().catch(()=>{});else music.pause()},
  hit(name,delay=0){if(!on.music)return;timers.push(setTimeout(()=>{const a=load(name).cloneNode();a.volume=LEVEL.effect;a.play().catch(()=>{})},delay))},
  toggle(kind){on[kind]=!on[kind];if(kind==='music')this.background(active);return on[kind]}};
})();
