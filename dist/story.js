const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce), (max-height:540px)');
const limit=x=>Math.min(1,Math.max(0,x));
const ease=x=>limit(x)**2*(3-2*limit(x));
const values=[...document.querySelectorAll('.value')];
const moving='.planet,.identity,.controls a,.mission,.sky,.portrait canvas,.value-copy,.dining,.dining canvas,.case-copy,.ending img,.ending h2';
let pending=false;
function render(){
 pending=false;
 if(reduced.matches)return;
 const h=$('.sky').offsetHeight;
 const journey=$('.journey').getBoundingClientRect();
 const t=limit(-journey.top/(journey.height-h));
 const exit=ease(t*2.35),enter=ease((t-.3)*2);
 document.documentElement.style.setProperty('--journey',t);
 $('.identity').style.transform='translateY('+(-50-exit*75)+'%) scale('+(1+exit*.32)+')';
 $('.identity').style.opacity=1-exit;
 $('.controls a').style.opacity=1-ease(t*4);
 $('.controls a').inert=t>.25;
 $('.sky').style.setProperty('--shade',enter*.71);
 $('.mission').style.opacity=enter;
 $('.mission').style.transform='translateY('+(-15-enter*35)+'%)';
 values.forEach((v,i)=>{
  const progress=limit(1-v.getBoundingClientRect().top/h);
  const x=ease(progress*1.45);
  v.style.setProperty('--scene-progress',progress);
  v.querySelector('.value-copy').style.transform='translate('+((i===1?-1:1)*32*(1-x))+'%,'+(80*(1-x))+'px)';
  v.querySelector('.value-copy').style.opacity=x;
 });
 const c=$('.case').getBoundingClientRect();
 const u=limit(1-c.top/h), expansion=ease(u*1.4);
 $('.dining').style.clipPath='inset(0 '+(26*(1-expansion))+'%)';
 $('.case').style.setProperty('--scene-progress',expansion);
 $('.case-copy').style.transform='translateY('+(110*(1-expansion))+'px)';
 $('.case-copy').style.opacity=expansion;
 const end=ease(1-$('.ending').getBoundingClientRect().top/h);
 $('.ending img').style.transform='rotate('+((end-1)*65)+'deg) scale('+(2-end)+')';
 $('.ending h2').style.transform='translateY('+(80*(1-end))+'px)';
}
function update(){if(!pending){pending=true;requestAnimationFrame(render)}}
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
reduced.addEventListener('change',()=>{
 document.querySelectorAll(moving).forEach(el=>el.removeAttribute('style'));
 $('.controls a').inert=false;update();
});
render();
const sound=$('.sound');
document.body.append(sound);
let audio,gain;
sound.onclick=()=>{
 if(!audio){
  audio=new AudioContext();
  gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
  [110,164.81,220.3,277.18,329.4].forEach((freq,i)=>{
   const tone=audio.createOscillator(),level=audio.createGain(),wave=audio.createOscillator(),depth=audio.createGain();
   tone.frequency.value=freq;level.gain.value=.065/(1+i*.5);
   wave.frequency.value=.052+i*.018;depth.gain.value=level.gain.value*.8;
   wave.connect(depth).connect(level.gain);tone.connect(level).connect(gain);tone.start();wave.start();
  });
 }
 audio.resume();
 const on=sound.getAttribute('aria-pressed')!=='true';
 gain.gain.setTargetAtTime(on ? .55 : 0,audio.currentTime,on ? .55 : .09);
 sound.setAttribute('aria-pressed',String(on));sound.lastChild.textContent=on?'Audio on':'Audio off';
};
