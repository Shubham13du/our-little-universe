/* Ice Flower — lightweight canvas adaptation for GitHub Pages.
   Inspired by koinoxlovesentropy/ice-flower (MIT). */
(function(){
"use strict";
var canvas=document.getElementById("iceFlowerCanvas");if(!canvas)return;
var ctx=canvas.getContext("2d",{alpha:false}),stage=canvas.parentElement,replay=document.getElementById("replayIceFlower");
if(!ctx||!stage)return;
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,w=0,h=0,dpr=1,start=performance.now(),raf=0,visible=true,resizeObserver=null,intersectionObserver=null;
var TAU=Math.PI*2,snow=Array.from({length:64},function(){return{x:Math.random(),y:Math.random(),r:.5+Math.random()*1.7,v:.12+Math.random()*.34,p:Math.random()*TAU};});
function clamp(v){return Math.max(0,Math.min(1,v));}
function ease(a,b,x){var t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
function resize(){var r=stage.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
function glow(x,y,r,color,alpha){var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color.replace("A",String(alpha)));g.addColorStop(1,color.replace("A","0"));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function petal(cx,cy,a,len,width,open,i){ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.scale(open,1-open*.22);var g=ctx.createLinearGradient(0,0,0,-len);g.addColorStop(0,"rgba(112,178,235,.28)");g.addColorStop(.45,i%3===0?"rgba(224,247,255,.76)":"rgba(165,218,255,.66)");g.addColorStop(1,"rgba(245,253,255,.9)");ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-width*.9,-len*.22,-width*.72,-len*.82,0,-len);ctx.bezierCurveTo(width*.72,-len*.82,width*.9,-len*.22,0,0);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="rgba(238,250,255,.68)";ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.moveTo(0,-4);ctx.quadraticCurveTo(width*.08,-len*.48,0,-len*.94);ctx.strokeStyle="rgba(255,255,255,.58)";ctx.lineWidth=.8;ctx.stroke();ctx.restore();}
function flower(cx,cy,t){var open=ease(.55,2.2,t),fade=1-ease(9.7,11.7,t),r=Math.min(w,h)*.19;ctx.save();ctx.globalAlpha=fade;for(var i=0;i<17;i++){var stagger=ease(.68+i*.018,1.8+i*.018,t);petal(cx,cy,i*TAU/17+t*.025,r*(.75+stagger*.42),r*.29,open*stagger,i);}var heart=ctx.createRadialGradient(cx-3,cy-5,1,cx,cy,15);heart.addColorStop(0,"#fff");heart.addColorStop(.45,"#b9eaff");heart.addColorStop(1,"#477cb8");ctx.fillStyle=heart;ctx.beginPath();ctx.arc(cx,cy,8+open*5,0,TAU);ctx.fill();ctx.restore();}

var nameLetters="JYOTISHUBHAM".split("");
var nameColors=["#9eeaff","#c8a6ff","#ffb6df","#a9ffe2","#ffe3a6","#a9c8ff","#e8b5ff","#a7f0ff","#ffc1d8","#c7ffbd","#ffd39b","#b9c4ff"];
function drawNameSequence(sec){
  var begin=2.65,step=.78,elapsed=sec-begin;
  var letterW=Math.min(43,Math.max(24,w*.058)),gap=letterW*.88;
  var rows=["JYOTI","SHUBHAM"],maxChars=7;
  var blockW=(maxChars-1)*gap+letterW,left=(w-blockW)/2;
  var top=Math.max(34,h*.15),idx=0;
  ctx.save();
  var panelW=Math.min(w-20,blockW+34),panelH=letterW*2.8;
  var px=(w-panelW)/2,py=top-letterW*.68,pr=14;
  ctx.fillStyle="rgba(4,12,32,.5)";
  ctx.strokeStyle="rgba(207,232,255,.24)";
  ctx.lineWidth=1;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(px,py,panelW,panelH,pr);
  else{
    ctx.moveTo(px+pr,py);ctx.lineTo(px+panelW-pr,py);
    ctx.quadraticCurveTo(px+panelW,py,px+panelW,py+pr);
    ctx.lineTo(px+panelW,py+panelH-pr);
    ctx.quadraticCurveTo(px+panelW,py+panelH,px+panelW-pr,py+panelH);
    ctx.lineTo(px+pr,py+panelH);
    ctx.quadraticCurveTo(px,py+panelH,px,py+panelH-pr);
    ctx.lineTo(px,py+pr);ctx.quadraticCurveTo(px,py,px+pr,py);
  }
  ctx.fill();ctx.stroke();
  ctx.textAlign="center";ctx.textBaseline="middle";
  rows.forEach(function(word,row){
    for(var j=0;j<word.length;j++,idx++){
      var local=elapsed-idx*step;
      if(local<0)continue;
      var progress=ease(0,.58,local);
      var x=left+(maxChars-word.length)*gap/2+j*gap;
      var y=top+row*(letterW*1.38)+22*(1-progress);
      var color=nameColors[idx%nameColors.length];
      ctx.save();
      ctx.globalAlpha=progress;
      ctx.translate(x,y);
      var scale=.18+.82*progress;
      ctx.scale(scale,scale);
      ctx.shadowColor=color;
      ctx.shadowBlur=12+progress*13;
      ctx.font="700 "+letterW+"px Georgia,serif";
      ctx.lineWidth=2;
      ctx.strokeStyle="rgba(255,255,255,.48)";
      ctx.strokeText(word[j],0,0);
      ctx.fillStyle=color;
      ctx.fillText(word[j],0,0);
      ctx.restore();
      if(local<.62){
        var burst=1-ease(.08,.62,local);
        glow(x,y,letterW*(.55+burst*.7),"rgba(145,210,255,A)",.16*burst);
      }
    }
  });
  var active=Math.floor(elapsed/step);
  if(elapsed>=0&&active<nameLetters.length){
    var local=elapsed-active*step;
    if(local<.78){
      ctx.save();
      ctx.filter="hue-rotate("+(active*31)+"deg) saturate(1.5) brightness(1.12)";
      ctx.globalAlpha=1-ease(.55,.82,local);
      flower(w*.5,h*.61,local*3.1);
      ctx.restore();
      var pulse=1+Math.sin(local*13)*.08;
      glow(w*.5,h*.61,Math.min(w,h)*.25*pulse,"rgba(145,210,255,A)",.12*(1-local/.9));
    }
  }
  ctx.restore();
}

function draw(ms){var sec=(ms/1000)%16.37,cx=w*.5,cy=h*.61;
var sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#071329");sky.addColorStop(.55,"#13264a");sky.addColorStop(1,"#182d48");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
var aur=ease(5.65,7.3,sec)*(1-ease(10.2,12.5,sec));ctx.save();ctx.globalAlpha=.36*aur;
for(var k=0;k<4;k++){ctx.beginPath();ctx.moveTo(0,h*.38+k*5);for(var x=0;x<=w;x+=8){var y=h*(.27+k*.045)+Math.sin(x*.009+sec*.8+k)*h*.055+Math.sin(x*.021-sec*.45)*h*.018;ctx.lineTo(x,y);}ctx.lineTo(w,0);ctx.lineTo(0,0);ctx.closePath();var ag=ctx.createLinearGradient(0,0,w,h*.5);ag.addColorStop(0,"rgba(77,235,218,0)");ag.addColorStop(.5,k%2?"rgba(112,174,255,.42)":"rgba(105,255,206,.42)");ag.addColorStop(1,"rgba(183,139,255,0)");ctx.fillStyle=ag;ctx.fill();}ctx.restore();
ctx.fillStyle="#0b1930";ctx.beginPath();ctx.moveTo(0,h*.62);for(x=0;x<=w;x+=w/8)ctx.lineTo(x,h*(.48+Math.sin(x*.018)*.035));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
ctx.fillStyle="#10223a";ctx.beginPath();ctx.moveTo(0,h*.72);for(x=0;x<=w;x+=w/10)ctx.lineTo(x,h*(.61+Math.cos(x*.014+1)*.03));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
var cabinX=w*.81,cabinY=h*.53;ctx.fillStyle="#091323";ctx.fillRect(cabinX-17,cabinY,34,25);ctx.beginPath();ctx.moveTo(cabinX-22,cabinY);ctx.lineTo(cabinX,cabinY-16);ctx.lineTo(cabinX+22,cabinY);ctx.closePath();ctx.fill();var light=ease(7.2,8.4,sec);if(light>0){glow(cabinX,cabinY+11,36,"rgba(255,205,126,A)",.24*light);ctx.fillStyle="rgba(255,213,144,"+light+")";ctx.fillRect(cabinX-5,cabinY+7,10,9);}
var lake=ctx.createLinearGradient(0,h*.68,0,h);lake.addColorStop(0,"rgba(143,194,236,.28)");lake.addColorStop(1,"rgba(16,42,69,.78)");ctx.fillStyle=lake;ctx.fillRect(0,h*.68,w,h*.32);
ctx.strokeStyle="rgba(190,226,255,.17)";for(var j=0;j<7;j++){ctx.beginPath();ctx.ellipse(cx,h*.78+j*5,w*(.17+j*.055),5+j*1.5,0,0,TAU);ctx.stroke();}
[3.95,5.78,7.6].forEach(function(p){var age=sec-p;if(age>0&&age<2.5){ctx.beginPath();ctx.ellipse(cx,h*.78,age*w*.28,age*w*.045,0,0,TAU);ctx.strokeStyle="rgba(167,224,255,"+((1-age/2.5)*.45)+")";ctx.lineWidth=2;ctx.stroke();}});
glow(cx,cy,Math.min(w,h)*.42,"rgba(105,180,255,A)",.18);flower(cx,cy,sec);
var falling=ease(0,.52,sec),returning=ease(12,15.2,sec),crystalY=(-h*.08+(cy-h*.12+h*.08)*falling)*(1-returning)-h*.08*returning,crystalAlpha=Math.max(1-ease(.55,1.25,sec),returning);
if(crystalAlpha>.01){ctx.save();ctx.globalAlpha=crystalAlpha;ctx.translate(cx,crystalY);ctx.rotate(.16);var s=Math.min(w,h)*.075;ctx.beginPath();ctx.moveTo(0,-s*1.8);ctx.lineTo(s*.52,-s*.35);ctx.lineTo(s*.28,s*1.3);ctx.lineTo(-s*.28,s*1.3);ctx.lineTo(-s*.52,-s*.35);ctx.closePath();var cg=ctx.createLinearGradient(-s,0,s,0);cg.addColorStop(0,"#4c8fc4");cg.addColorStop(.45,"#f3fdff");cg.addColorStop(1,"#5b9fd4");ctx.fillStyle=cg;ctx.fill();ctx.strokeStyle="rgba(255,255,255,.9)";ctx.stroke();ctx.restore();}
var frost=ease(.8,4,sec)*(1-ease(10.1,12,sec));ctx.save();ctx.translate(cx,cy+5);ctx.globalAlpha=.48*frost;ctx.strokeStyle="#bfeaff";ctx.lineWidth=1;for(k=0;k<9;k++){var a=k*TAU/9;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*w*.28,Math.sin(a)*h*.22);ctx.stroke();for(j=1;j<4;j++){var q=j/4,xx=Math.cos(a)*w*.28*q,yy=Math.sin(a)*h*.22*q;[-1,1].forEach(function(side){ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+Math.cos(a+side*.8)*9,yy+Math.sin(a+side*.8)*9);ctx.stroke();});}}ctx.restore();
snow.forEach(function(p){if(!reduced){p.y+=p.v*.0018;p.x+=Math.sin(sec*.45+p.p)*.0005;}if(p.y>1.02)p.y=-.02;ctx.fillStyle="rgba(231,246,255,"+(.35+.45*(.5+.5*Math.sin(sec*2+p.p)))+")";ctx.beginPath();ctx.arc(p.x*w,p.y*h,p.r,0,TAU);ctx.fill();});
if(sec>9.7&&sec<15.3){var amount=ease(9.7,11.5,sec)*(1-ease(14.7,15.3,sec)),scatter=1-ease(12,15,sec);ctx.save();ctx.globalCompositeOperation="lighter";for(var n=0;n<90;n++){var angle=n*2.399,rad=(.12+((n*37)%100)/100*.45)*Math.min(w,h);ctx.fillStyle="rgba(190,232,255,"+(amount*.75)+")";ctx.fillRect(cx+Math.cos(angle+sec*.2)*rad*scatter,cy+Math.sin(angle+sec*.2)*rad*.55*scatter,1.6,1.6);}ctx.restore();}drawNameSequence(sec);
}
var clock=0,lastFrame=0,running=false,pageVisible=!document.hidden;
function frame(now){
  if(!running||!visible||!pageVisible){raf=0;return;}
  if(lastFrame){clock+=Math.min(50,Math.max(0,now-lastFrame));}
  lastFrame=now;
  draw(clock);
  raf=requestAnimationFrame(frame);
}
function stop(){
  running=false;lastFrame=0;
  if(raf)cancelAnimationFrame(raf);
  raf=0;
}
function resume(){
  if(!visible||!pageVisible||reduced){if(reduced)draw(14500);return;}
  if(running)return;
  running=true;lastFrame=0;
  raf=requestAnimationFrame(frame);
}
function play(){
  clock=0;
  stop();
  if(reduced){draw(14500);return;}
  resume();
}
if(replay)replay.addEventListener("click",play);
if(window.ResizeObserver){
  resizeObserver=new ResizeObserver(function(){resize();if(reduced)draw(14500);});
  resizeObserver.observe(stage);
}else{
  window.addEventListener("resize",function(){resize();if(reduced)draw(14500);},{passive:true});
}
if(window.IntersectionObserver){
  intersectionObserver=new IntersectionObserver(function(entries){
    visible=!!entries[0].isIntersecting;
    if(visible)resume();else stop();
  },{threshold:0.01});
  intersectionObserver.observe(stage);
}
document.addEventListener("visibilitychange",function(){
  pageVisible=!document.hidden;
  if(pageVisible)resume();else stop();
});
resize();
if(reduced)draw(14500);else resume();
})();