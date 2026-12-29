/* Scroll-driven scenes. No autoplay, pointer tracking, wheel interception or endless render loop. */
(() => {
  'use strict';
  const q = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const clamp = (n,min=0,max=1) => Math.max(min,Math.min(max,n));
  const lerp = (a,b,t) => a+(b-a)*t;
  const smooth = t => { t=clamp(t); return t*t*(3-2*t); };
  const range = (p,a,b) => smooth((p-a)/(b-a));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const intro=q('.intro-scene'), hero=q('.hero-stage'), heroContent=q('.hero-content'), photo=q('.hero-photo'), photoImg=q('.hero-photo img'), introNext=q('.intro-next'), title=all('.title-line>span'), background=q('.intro-bg');
  const work=q('.work-scene'), pin=q('.work-pin'), track=q('.work-track'), cards=all('.work-card'), workIndex=q('#work-index'), workProgress=q('.work-progress i');
  const process=q('.process-scene'), steps=all('.step'), layers=all('.layer'), processIndex=q('#process-index'), processProgress=q('.process-progress i');
  const progress=q('.reading-progress i'), reveal=all('.reveal');
  const nav=all('.header nav a').map(link=>({link,section:q(link.hash)}));
  let frame=0, geometry={}, activeMotion=false;
  function updateMode() {
    activeMotion=!motion.matches;
    document.documentElement.classList.toggle('motion',activeMotion);
    if(!activeMotion){
      [hero,heroContent,photo,photoImg,introNext,background,q('.hero-footer'),track,...title,...cards,...all('.art'),...steps,...layers,...reveal].forEach(el=>{if(el)el.removeAttribute('style')});
      cards.forEach(c=>c.removeAttribute('inert'));
      steps.forEach(s=>s.removeAttribute('aria-hidden'));
    }
    measure(); render();
  }
  function measure() {
    const h=innerHeight;
    const top=el=>el.getBoundingClientRect().top+scrollY;
    geometry={h,introTop:top(intro),introLength:Math.max(1,intro.offsetHeight-h),workTop:top(work),workLength:Math.max(1,work.offsetHeight-h),processTop:top(process),processLength:Math.max(1,process.offsetHeight-h),travel:Math.max(0,track.scrollWidth-q('.work-window').clientWidth),mobile:innerWidth<=760};
  }
  function drawIntro(p) {
    const a=range(p,.04,.58), b=range(p,.37,.76), end=range(p,.82,1);
    const mobile=geometry.mobile;
    heroContent.style.opacity=String(1-range(p,.26,.56));
    heroContent.style.transform=mobile?`translate3d(${-a*85}px,${-a*80}px,0) scale(${1-a*.15})`:`translate3d(${-a*190}px,${-49-a*21}%,0) scale(${1-a*.18})`;
    title.forEach((el,i)=>el.style.transform=`translateY(${-range(p,.15+i*.07,.50+i*.07)*110}%)`);
    photo.style.transform=`translate3d(${-a*(mobile?5:22)}vw,${-a*3}vh,0) scale(${1+a*(mobile?.4:.65)}) rotate(${a*-5}deg)`;
    photo.style.opacity=String(1-range(p,.35,.69));
    photoImg.style.transform=`scale(${1+a*.16})`;
    background.style.transform=`scale(${1+p*.6})`;
    q('.hero-footer').style.opacity=String(1-range(p,.12,.37));
    introNext.style.opacity=String(b*(1-end*.25));
    introNext.style.transform=`translate3d(0,${(1-b)*120-end*100}px,0) scale(${.78+b*.22-end*.04})`;
  }
  function drawWork(p) {
    const travel=geometry.travel;
    track.style.transform=`translate3d(${-travel*p}px,0,0)`;
    const origin=q('.work-window').getBoundingClientRect().left;
    const viewport=q('.work-window').clientWidth;
    let nearest=0, best=Infinity;
    cards.forEach((card,i)=>{
      const relative=(card.offsetLeft-cards[0].offsetLeft-travel*p);
      const center=relative+card.offsetWidth/2;
      const distance=(center-viewport*.42)/viewport;
      const strength=clamp(Math.abs(distance),0,1);
      if(Math.abs(distance)<best){best=Math.abs(distance);nearest=i;}
      const rotation=geometry.mobile?0:clamp(distance* -15,-15,15);
      card.style.transform=`perspective(1200px) rotateY(${rotation}deg) scale(${1-strength*.075}) translateY(${strength*22}px)`;
      card.style.opacity=String(1-strength*.3);
      card.querySelectorAll('.art').forEach(art=>art.style.transform=`translate3d(${clamp(-distance*32,-35,35)}px,0,0) scale(${1.025+strength*.055})`);
      // Hidden cards remain accessible through tab navigation; focusing them scrolls the scene to that card.
    });
    workIndex.textContent=String(nearest+1).padStart(2,'0');
    workProgress.style.transform=`scaleX(${p})`;
  }
  function drawProcess(p){
    const x=p*3, nearest=Math.round(x);
    steps.forEach((step,i)=>{
      const delta=x-i;
      const visible=clamp(1-Math.abs(delta)*1.8);
      step.style.opacity=String(visible);
      step.style.transform=`translate3d(0,${-delta*65}px,0) scale(${.94+visible*.06})`;
      step.setAttribute('aria-hidden',String(i!==nearest));
    });
    layers.forEach((layer,i)=>{
      const delta=x-i;
      const lift=clamp(delta,-3,3);
      layer.style.transform=`translate3d(${lift*22}px,${lift*-30}px,${-Math.abs(lift)*55}px) rotateX(${14+lift*5}deg) rotateY(${-16+lift*6}deg) rotateZ(${lift*5}deg) scale(${1-Math.abs(lift)*.06})`;
      layer.style.opacity=String(clamp(1-Math.abs(delta)*.28,.12,1));
      layer.style.zIndex=String(10-Math.round(Math.abs(delta)*2));
    });
    processIndex.textContent=`Etapa ${nearest+1} de 4`;
    processProgress.style.transform=`scaleX(${p})`;
  }
  function render(){
    frame=0;
    const y=scrollY,h=geometry.h||innerHeight;
    progress.style.transform=`scaleX(${clamp(y/Math.max(1,document.documentElement.scrollHeight-h))})`;
    if(activeMotion){
      if(y<=geometry.introTop+geometry.introLength+h)drawIntro(clamp((y-geometry.introTop)/geometry.introLength));
      if(y+h>=geometry.workTop&&y<=geometry.workTop+geometry.workLength+h)drawWork(clamp((y-geometry.workTop)/geometry.workLength));
      if(y+h>=geometry.processTop&&y<=geometry.processTop+geometry.processLength+h)drawProcess(clamp((y-geometry.processTop)/geometry.processLength));
      reveal.forEach(el=>{
        const rect=el.getBoundingClientRect();
        if(rect.top<h+100&&rect.bottom>-100){
          const t=smooth(clamp((h-rect.top)/(h*.35)));
          el.style.transform=`perspective(1000px) translate3d(0,${(1-t)*75}px,0) rotateX(${(1-t)*10}deg) scale(${.94+t*.06})`;
          el.style.opacity=String(.18+t*.82);
        }
      });
    }
    let current=null;
    nav.forEach(n=>{if(n.section&&n.section.getBoundingClientRect().top<=h*.45)current=n;});
    nav.forEach(n=>{if(n===current)n.link.setAttribute('aria-current','location');else n.link.removeAttribute('aria-current');});
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render);}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{measure();schedule()},{passive:true});
  addEventListener('load',()=>{measure();schedule()},{once:true});
  motion.addEventListener('change',updateMode);
  // Keyboard focus on a horizontal project navigates to its scene position.
  cards.forEach((card,i)=>card.addEventListener('focusin',()=>{
    if(!activeMotion||!geometry.travel)return;
    const v=q('.work-window').getBoundingClientRect();
    const r=card.getBoundingClientRect();
    if(r.left<v.left-30||r.right>v.right+30){
      const offset=card.offsetLeft-cards[0].offsetLeft;
      const p=clamp(offset/geometry.travel);
      scrollTo(0,geometry.workTop+geometry.workLength*p);
    }
  }));
  updateMode();
})();
