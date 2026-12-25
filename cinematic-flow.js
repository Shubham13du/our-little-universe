/* Hollowmere-inspired cinematic flow: native scroll, smoothed scene motion, layered parallax. */
(()=>{"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,main=document.querySelector("#main");
if(!main)return;
const scenes=[...main.querySelectorAll(":scope > section, :scope > footer")],aurora=document.querySelector("#auroraLanding"),hero=document.querySelector(".hero");
let raf=0,currentY=scrollY,lastY=scrollY,lastTime=performance.now(),velocity=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,t)=>a+(b-a)*t;
scenes.forEach((s,i)=>{s.classList.add("cinema-scene");s.style.setProperty("--scene-index",i);s.dataset.cinemaScene=String(i)});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.classList.toggle("scene-in",e.isIntersecting);e.target.classList.toggle("scene-near",e.intersectionRatio>.08)}),{threshold:[0,.08,.22,.5],rootMargin:"0px 0px -8% 0px"});
scenes.forEach(s=>observer.observe(s));
scenes.slice(1).forEach((s,i)=>{const seam=document.createElement("div");seam.className="cinema-seam";seam.setAttribute("aria-hidden","true");seam.style.setProperty("--seam-index",i);s.prepend(seam)});
function tick(now){const dt=Math.min(.05,Math.max(.001,(now-lastTime)/1000));lastTime=now;const y=scrollY,raw=(y-lastY)/dt;velocity=smooth(velocity,clamp(raw,-1800,1800),1-Math.exp(-dt*5));lastY=y;currentY=smooth(currentY,y,1-Math.exp(-dt*(reduce?30:8)));
if(aurora){const r=aurora.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height),0,1.35);aurora.style.setProperty("--aurora-progress",p.toFixed(4));aurora.style.setProperty("--aurora-drift",(currentY*.16).toFixed(2)+"px");aurora.style.setProperty("--scroll-velocity",(Math.abs(velocity)/1800).toFixed(3))}
scenes.forEach(s=>{const r=s.getBoundingClientRect(),vh=innerHeight||1,p=clamp((vh-r.top)/(vh+r.height),0,1);s.style.setProperty("--chapter-progress",p.toFixed(4));s.style.setProperty("--chapter-parallax",((r.top/vh)*(reduce?0:-13)).toFixed(2)+"px");s.style.setProperty("--chapter-glow",(Math.sin(p*Math.PI)*.8).toFixed(3))});
if(!reduce&&hero)hero.style.setProperty("--garden-drift",(currentY*-.035).toFixed(2)+"px");raf=requestAnimationFrame(tick)}
addEventListener("scroll",()=>{if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
addEventListener("resize",()=>{},{passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!raf){lastTime=performance.now();raf=requestAnimationFrame(tick)}});
if(reduce)document.documentElement.classList.add("reduced-cinema-motion");raf=requestAnimationFrame(tick)
})();