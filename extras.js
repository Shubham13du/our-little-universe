(function () {
"use strict";
const CFG={start:"2023-09-05T00:00:00",email:"duttashubham486@gmail.com",
promises:["Tumhari baat hamesha dhyan se sununga 👂","Tumhare sapno ke liye hamesha saath khada rahunga 🌟","Kabhi tumhe akela mehsoos nahi hone dunga 🤍","Chhoti-chhoti baaton par bhi tumhe hasaunga 😄","Roz thoda waqt sirf tumhare liye nikalunga ⏳","Har din tumse thoda aur pyaar karunga 💖"],
bubbles:{hero:"Dekho, phool khil gaye 🌸",messages:"Ye saari baatein sirf tumhare liye hain 💌",gallery:"Chalo, hamari yaadon ki galaxy dekhte hain ✨",together:"Itna waqt… aur abhi bahut baaki hai 💞",promises:"Ye wade sunoge? 🥺",countdown:"Bas kuch hi der aur ⏳",finale:"Ek aakhri sawaal hai… 🥺",reply:"Mujhe jawab dogi na? 💌",memories:["Wo din yaad hai? 🥰","Is din meri nazar tumse hat hi nahi rahi 😳","Barish mein bhi tum sabse sundar thi 🌧️","Tumhari muskaan hi sabse bada gift thi ✨","Ye trip meri favourite hai 🧳","Ye to bas shuruaat hai 💫"]}};
const $=(s,r)=>(r||document).querySelector(s),pad=n=>String(n).padStart(2,"0");
const st=document.createElement("style");
st.textContent=".together,.promises,.reply{position:relative;z-index:1;padding:80px 16px 40px;text-align:center}.ex-title{font:600 clamp(26px,5vw,40px) 'Playfair Display',serif;margin:0 0 26px}.ex-rev{opacity:0;transform:translateY(26px);transition:1s}.ex-rev.ex-in{opacity:1;transform:none}.ex-tiles{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}.ex-tile{min-width:76px;padding:16px 10px 12px;border-radius:20px;border:1px solid #ffffff29;background:#ffffff0f;backdrop-filter:blur(10px)}.ex-num{display:block;font:700 clamp(32px,7.5vw,58px) 'Playfair Display',serif;color:#fff;text-shadow:0 0 22px rgba(var(--accent),.7);font-variant-numeric:tabular-nums}.ex-lab{margin-top:8px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#ffffffa6}.ex-sub{margin:22px 0 0;color:#ffffffbf}.ex-text{max-width:520px;margin:0 auto 18px;color:#ffffffcc;line-height:1.7}.ex-btn{display:inline-block;margin:8px;padding:13px 26px;border-radius:999px;border:1px solid #ffffff38;color:#fff;text-decoration:none;background:linear-gradient(135deg,#ff6aa8,#ff9ccf);box-shadow:0 0 26px #ff6aa877}.pr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;max-width:760px;margin:24px auto 0}.pr-card{position:relative;aspect-ratio:4/3;padding:0;border:0;background:none;cursor:pointer;perspective:900px;color:#fff}.pr-in{position:absolute;inset:0;transition:transform .8s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d}.pr-card.flip .pr-in{transform:rotateY(180deg)}.pr-f,.pr-b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:12px;border-radius:18px;backface-visibility:hidden}.pr-f{border:1px solid #ffffff44;background:rgba(var(--accent),.2);font-size:42px}.pr-b{transform:rotateY(180deg);border:1px solid rgba(var(--accent),.6);background:#10091deF;font:700 clamp(17px,3.8vw,26px) 'Caveat',cursive;line-height:1.2}.pr-done{margin-top:26px;min-height:40px;font:700 30px 'Caveat',cursive;color:rgb(var(--accent));opacity:0;transition:opacity 1s}.pr-done.show{opacity:1}.ex-bubble{position:fixed;z-index:85;max-width:260px;padding:10px 16px;border-radius:18px;pointer-events:none;background:#160c25ed;border:1px solid rgba(var(--accent),.6);color:#fff;box-shadow:0 0 28px rgba(var(--accent),.35);font:700 21px 'Caveat',cursive;text-align:center;opacity:0;transition:opacity .35s}.ex-bubble.show{opacity:1}@media(max-width:700px){.pr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ex-bubble{font-size:18px}}";
document.head.appendChild(st);
const footer=$("#main > footer")||$("footer"),holder=footer?footer.parentNode:$("#main");if(!holder)return;
const make=h=>{const d=document.createElement("div");d.innerHTML=h;return d.firstChild;};
const together=make('<section class="together" id="together"><h2 class="ex-title ex-rev">Hum itne waqt se saath hain 💞</h2><div class="ex-tiles ex-rev"><div class="ex-tile"><span class="ex-num" data-k="d">0</span><div class="ex-lab">Din</div></div><div class="ex-tile"><span class="ex-num" data-k="h">00</span><div class="ex-lab">Ghante</div></div><div class="ex-tile"><span class="ex-num" data-k="m">00</span><div class="ex-lab">Minute</div></div><div class="ex-tile"><span class="ex-num" data-k="s">00</span><div class="ex-lab">Second</div></div></div><p class="ex-sub ex-rev">Aur har second ke saath ye ginti badhti ja rahi hai ✨</p></section>');
const promises=make('<section class="promises" id="promises"><h2 class="ex-title ex-rev">2027 ke mere wade 🤞</h2><p class="ex-sub ex-rev">Har card par tap karo</p><div class="pr-grid ex-rev"></div><div class="pr-done"></div></section>');
const reply=make('<section class="reply" id="reply"><h2 class="ex-title ex-rev">Ab tumhari baari 💌</h2><p class="ex-text ex-rev">Agar tumhare dil mein kuch kehna hai, toh apna reply mujhe email kar sakti ho.</p><div class="ex-rev" id="exBtns"></div></section>');
const cd=$("#countdown");holder.insertBefore(together,cd||footer||null);holder.insertBefore(promises,cd||footer||null);holder.insertBefore(reply,footer||null);
const start=new Date(CFG.start).getTime(),nodes={d:$('[data-k="d"]',together),h:$('[data-k="h"]',together),m:$('[data-k="m"]',together),s:$('[data-k="s"]',together)};
function tick(){const x=Math.max(0,Date.now()-start),v={d:Math.floor(x/86400000),h:pad(Math.floor(x/3600000)%24),m:pad(Math.floor(x/60000)%60),s:pad(Math.floor(x/1000)%60)};Object.keys(v).forEach(k=>nodes[k].textContent=String(v[k]));}tick();setInterval(tick,1000);
let flipped=0;const grid=$(".pr-grid",promises),done=$(".pr-done",promises);CFG.promises.forEach((txt,i)=>{const b=document.createElement("button");b.type="button";b.className="pr-card";b.innerHTML='<div class="pr-in"><div class="pr-f">'+["✨","💫","🌸","💖","🌙","💍"][i]+'</div><div class="pr-b"></div></div>';$(".pr-b",b).textContent=txt;b.addEventListener("click",()=>{if(b.classList.contains("flip"))return;b.classList.add("flip");if(++flipped===CFG.promises.length){done.textContent="Ye saare wade main nibhaunga, pakka 💍";done.classList.add("show");if(window.Companion&&Companion.celebrate)Companion.celebrate();}});grid.appendChild(b);});
const replyForm=document.createElement("form");
replyForm.id="shubhamReplyForm";
replyForm.innerHTML='<label for="replyMessage" style="display:block;margin:0 auto 10px;color:#ffffffc9">Your message for Shubham 💗</label><textarea id="replyMessage" name="message" required maxlength="5000" rows="6" placeholder="Write whatever is on your mind..." style="display:block;width:min(560px,90vw);margin:0 auto;padding:16px;border-radius:16px;border:1px solid #ffffff40;background:#ffffff12;color:#fff;font:inherit;font-size:16px;resize:vertical;outline:none"></textarea><input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0" aria-hidden="true"><button class="ex-btn" type="submit" id="replySend" style="margin-top:18px">Send Reply 💌</button><p id="replyStatus" role="status" aria-live="polite" class="ex-text" style="margin-top:14px;min-height:28px"></p>';
$("#exBtns",reply).appendChild(replyForm);
replyForm.addEventListener("submit",async event=>{
 event.preventDefault();
 const message=$("#replyMessage",replyForm).value.trim();
 const status=$("#replyStatus",replyForm),button=$("#replySend",replyForm);
 if(!message){status.textContent="Pehle apna message likho 💗";return;}
 button.disabled=true;button.textContent="Sending…";status.textContent="Sending your reply to Shubham…";
 try{
  const response=await fetch("https://formsubmit.co/ajax/"+encodeURIComponent(CFG.email),{
   method:"POST",
   headers:{"Content-Type":"application/json","Accept":"application/json"},
   body:JSON.stringify({message:message,_subject:"A reply from Our Little Universe 💖",_template:"table",_honey:""})
  });
  const data=await response.json();
  if(!response.ok||!data.success) throw new Error(data.message||"The email service could not accept the message.");
  status.textContent="Your reply has been submitted! 💗 If this is the first submission, Shubham must confirm the activation email before replies start arriving.";
  replyForm.reset();
 }catch(error){
  status.textContent="Couldn't send just now. Please try again in a moment. 💌";
  console.error("Reply form error:",error);
 }finally{button.disabled=false;button.textContent="Send Reply 💌";}
});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add("ex-in");}),{threshold:.2});document.querySelectorAll(".ex-rev").forEach(e=>io.observe(e));
const bubble=document.createElement("div");bubble.className="ex-bubble";document.body.appendChild(bubble);let lastSay=0,hideTimer=null;
function say(msg,hold){if(!msg||!window.Companion||!Companion.box)return;clearTimeout(hideTimer);lastSay=performance.now();bubble.textContent=msg;const b=Companion.box();if(b&&b.shown)bubble.style.transform="translate3d("+Math.max(120,Math.min(innerWidth-120,b.x))+"px,"+Math.max(70,b.y-12)+"px,0) translate(-50%,-100%)";bubble.classList.add("show");hideTimer=setTimeout(()=>bubble.classList.remove("show"),hold||4200);}
function sectionKey(){const p=innerHeight*.5;let key="hero";document.querySelectorAll("#main > section,#main > footer").forEach(s=>{if(s.getBoundingClientRect().top<=p)key=(s.className||"").split(" ")[0]||s.tagName.toLowerCase();});return key;}
let current="";setInterval(()=>{const k=sectionKey();if(k===current)return;current=k;if(typeof CFG.bubbles[k]==="string")setTimeout(()=>{if(sectionKey()===k)say(CFG.bubbles[k]);},1500);},400);
const mt=$("#memTitle");if(mt&&window.MutationObserver)new MutationObserver(()=>{if(sectionKey()!=="gallery")return;const ds=document.querySelectorAll("#dots .dot");let i=-1;ds.forEach((d,n)=>{if(d.classList.contains("active"))i=n;});if(CFG.bubbles.memories[i]&&performance.now()-lastSay>2600)say(CFG.bubbles.memories[i],3600);}).observe(mt,{childList:true,characterData:true,subtree:true});
window.Extras={say:say};
})();