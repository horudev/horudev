/* Original two-dimensional generative artwork, drawn directly in Canvas 2D. */
(() => {
  const TAU = Math.PI * 2, lavender='#b79afa', pale='#e6d9ff', ink='#151517', white='#f1f0ed';
  const clamp = (x) => Math.min(1,Math.max(0,x));
  const mix = (a,b,t)=>a+(b-a)*t;
  const smooth = (x)=>{x=clamp(x);return x*x*(3-2*x)};
  const arts = [...document.querySelectorAll('canvas[data-art]')].map(canvas=>({canvas,ctx:canvas.getContext('2d'),visible:false,width:0,height:0})).filter(a=>a.ctx);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = ()=>document.documentElement.dataset.theme==='light';
  let request=0;
  function size(a){
    const w=a.canvas.clientWidth,h=a.canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(w<1||h<1)return false;
    if(w!==a.width||h!==a.height||dpr!==a.dpr){a.width=w;a.height=h;a.dpr=dpr;a.canvas.width=Math.round(w*dpr);a.canvas.height=Math.round(h*dpr);}
    a.ctx.setTransform(dpr,0,0,dpr,0,0);
    return true;
  }
  function disk(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
  function ring(ctx,x,y,rx,ry,angle,start,end,color,width=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function rect(ctx,x,y,w,h,r,color,stroke=false){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(stroke){ctx.strokeStyle=color;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}}
  function grid(ctx,w,h,step,color){
    ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();
    for(let x=w/2%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}
    for(let y=h/2%step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y)}
    ctx.stroke();
  }
  function orbit(ctx,w,h,t,p){
    ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);
    const narrow=w<h*.8,s=Math.min(w,h),cx=w*.5,cy=h*.49;
    grid(ctx,w,h,Math.max(44,s/12),'#b79afa0c');
    for(let i=0;i<34;i++){const x=((i*0.61803398875)%1)*w,y=((i*0.381966+.17)%1)*h;disk(ctx,x,y,i%7===0?2:1,i%7===0?'#b79afa88':'#b79afa36')}
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.27+p*.92+Math.sin(t*.23)*.035);
    const r=(narrow?w*.35:Math.min(w*.33,h*.52))*(1+p*.55);
    const aspect=narrow?.92:.69;
    // The asymmetric bands share the elliptical geometry of Horudev's mark.
    for(let i=0;i<19;i++){
      const radius=r*(.83+i*.048),ry=radius*aspect;
      const shift=Math.sin(i*.27+t*.37)*r*.035;
      const a=i*.16+t*.09+p*1.6;
      ring(ctx,shift,0,radius,ry,0,0,TAU,i%4===0?'#b79afa65':'#b79afa29',.9);
      ring(ctx,shift,0,radius,ry,0,a,a+Math.PI*(.52+i%4*.11),i%4===0?white:i%2===0?lavender:'#7256ac',Math.max(1.25,s*.0036)*(1-i*.023));
    }
    const a=t*.3+p*3.4;
    disk(ctx,Math.cos(a)*r*1.7,Math.sin(a)*r*1.7*aspect,Math.max(2.3,s*.006),pale);
    ring(ctx,0,0,r*.58,r*.58,0,0,TAU,'#b79afa26',1);
    ctx.restore();
    // Gentle darkening under the wordmark keeps the artwork legible in any aspect ratio.
    const g=ctx.createRadialGradient(cx,cy,s*.05,cx,cy,s*.43);g.addColorStop(0,'#151517f2');g.addColorStop(.52,'#151517a0');g.addColorStop(1,'#15151700');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  }
  function value(ctx,w,h,t,p,index){
    const isLight=index===1;
    const bg=isLight?'#d7c6f6':theme()?'#ede7f5':ink;
    const fg=isLight?'#211a2d':theme()?'#59418b':lavender;
    const bright=isLight?'#7753bd':theme()?'#38245d':pale;
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const s=Math.min(w,h),cx=w*.5,cy=h*.5;
    grid(ctx,w,h,s/10,isLight?'#211a2d12':theme()?'#211a2d10':'#b79afa14');
    ctx.save();ctx.translate(cx,cy);const enter=smooth(p);
    if(index===0){
      // A signal propagates outward from a single point, with each ring responding in turn.
      for(let i=0;i<15;i++){
        const r=s*(.06+i*.031),wave=Math.sin(t*.88-i*.44+p*4);
        const angle=i*.13+t*.075;
        ctx.save();ctx.rotate(angle);
        ring(ctx,wave*s*.025,0,r,r*(.75+wave*.09),0,0,TAU,i%3===0?fg:(theme()?'#59418b45':'#b79afa40'),1.1);
        ring(ctx,wave*s*.025,0,r,r*(.75+wave*.09),0,Math.PI*.2,Math.PI*(.78+enter*.65),i%2?fg:bright,Math.max(1.4,s*.007));
        ctx.restore();
      }
      disk(ctx,0,0,s*.035,bright);
      ring(ctx,0,0,s*.48,s*.48,0,0,TAU,fg,.7);
    }else if(index===1){
      // A fragmented set of forms aligns as the visitor scrolls into the chapter.
      const k=s*.135,gap=s*.018,extent=3*(k+gap)-gap,align=.35+enter*.65;
      for(let i=0;i<9;i++){
        const row=Math.floor(i/3),col=i%3,ox=col*(k+gap)-extent/2+k/2,oy=row*(k+gap)-extent/2+k/2;
        const x=ox+Math.cos(i*2.7+t*.4)*(1-align)*s*.22,y=oy+Math.sin(i*2.2+t*.4)*(1-align)*s*.22;
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(i*4.3)*(1-align)*1.6);
        if(i===4)disk(ctx,0,0,k*.46,fg);
        else if(i%2===0)rect(ctx,-k/2,-k/2,k,k,k*.16,i%3===0?fg:bright);
        else {ctx.lineWidth=2;rect(ctx,-k/2,-k/2,k,k,k*.16,fg,true);disk(ctx,0,0,k*.095,fg)}
        ctx.restore();
      }
      ctx.lineWidth=1;rect(ctx,-extent*.66,-extent*.66,extent*1.32,extent*1.32,4,'#211a2d55',true);
    }else{
      // Two regenerative systems converge into a shared weave of orbits.
      const sep=s*mix(.47,.23,enter),r=s*.25;
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/12+t*.08;
        ring(ctx,-sep/2,0,r,r*.49,angle,0,TAU,i%3===0?bright:fg,i%3===0?2:1);
        ring(ctx,sep/2,0,r,r*.49,-angle,0,TAU,i%3===0?fg:bright,.95);
      }
      disk(ctx,-sep/2,0,s*.018,fg);disk(ctx,sep/2,0,s*.018,bright);
      disk(ctx,0,0,s*.012,bright);
      ring(ctx,0,0,s*.445,s*.445,0,0,TAU,theme()?'#59418b33':'#b79afa3a',1);
    }
    ctx.restore();
  }
  function toodo(ctx,w,h,t,p){
    ctx.clearRect(0,0,w,h);const s=Math.min(w,h),cx=w/2,cy=h/2;
    grid(ctx,w,h,s/9,'#b79afa11');
    ctx.save();ctx.translate(cx,cy);
    const tile=s*.115,gap=s*.017,cols=5,rows=5,span=tile+gap;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const n=j*cols+i,x=(i-2)*span,y=(j-2)*span,a=Math.sin(n*2.7+t*.9);
      ctx.save();ctx.translate(x+(1-p)*a*s*.15,y+(1-p)*Math.cos(n*4.8)*s*.15);
      let c='#282132';if((i+j)%4===0)c=lavender;else if((i*3+j)%5===0)c='#7656ad';else if((i+j)%3===0)c='#46345f';
      rect(ctx,-tile/2,-tile/2,tile,tile,tile*.21,c);
      if((i+j)%4===0){ctx.strokeStyle=ink;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=tile*.045;ctx.beginPath();ctx.moveTo(-tile*.18,0);ctx.lineTo(-tile*.035,tile*.15);ctx.lineTo(tile*.2,-tile*.16);ctx.stroke()}
      else if(n%3===0){for(let k=0;k<3;k++)rect(ctx,-tile*.24,-tile*.18+k*tile*.14,tile*(.48-k*.07),tile*.045,tile*.03,'#e6d9ff70')}
      else disk(ctx,0,0,tile*.09,'#b79afa7a');
      ctx.restore();
    }
    const k=span*2.65;
    ctx.lineWidth=1;rect(ctx,-k,-k,k*2,k*2,16,'#b79afa60',true);
    ctx.restore();
  }
  function draw(a,seconds){
    if(!size(a))return;
    const {ctx,width:w,height:h,canvas}=a;
    const mode=canvas.dataset.art,rest=reduce.matches;
    const r=canvas.getBoundingClientRect();
    const p=rest?1:clamp(1-r.top/innerHeight);
    const scroll=rest?0:clamp(-document.querySelector('.journey').getBoundingClientRect().top/Math.max(1,document.querySelector('.journey').offsetHeight-innerHeight));
    const t=rest?0:seconds;
    if(mode==='orbit')orbit(ctx,w,h,t,scroll);
    else if(mode==='toodo')toodo(ctx,w,h,t,p);
    else value(ctx,w,h,t,p,Number(mode));
  }
  function frame(ms){
    request=0;
    for(const a of arts)if(a.visible)draw(a,ms/1000);
    if(!reduce.matches&&!document.hidden&&arts.some(a=>a.visible))request=requestAnimationFrame(frame);
  }
  function wake(){if(!request)request=requestAnimationFrame(frame)}
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){const a=arts.find(x=>x.canvas===e.target);a.visible=e.isIntersecting}
    wake();
  });
  const resize=new ResizeObserver(wake);
  arts.forEach(a=>{observer.observe(a.canvas);resize.observe(a.canvas);draw(a,0)});
  reduce.addEventListener('change',wake);
  new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',wake);
})();
