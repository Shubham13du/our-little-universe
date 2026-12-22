
/* =====================================================
   GALACTIC COMPANION — follows page sections + memory mood
   ===================================================== */
(() => {
  const pet = document.getElementById("galacticCompanion");
  if (!pet) return;
  const sections = [...document.querySelectorAll("#main .hero, #main .messages, #main .gallery")];
  let lastY = window.scrollY;
  let scrollTimer = 0;
  let currentMood = "dreamy";

  function jump() {
    pet.classList.remove("jump");
    void pet.offsetWidth;
    pet.classList.add("jump");
    window.setTimeout(() => pet.classList.remove("jump"), 760);
  }
  function setMood(mood) {
    const allowed = ["dreamy","happy","curious","rain","hearts","petals","fireflies","embers","snow","sleepy","sparkles"];
    currentMood = allowed.includes(mood) ? mood : "dreamy";
    pet.dataset.mood = currentMood;
  }
  const sectionObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
    if (!visible) return;
    const isGallery = visible.target.classList.contains("gallery");
    pet.classList.toggle("gallery-mode", isGallery);
    if (isGallery) {
      pet.classList.add("walk");
      setMood(currentMood === "dreamy" ? "curious" : currentMood);
    } else {
      pet.classList.remove("walk");
      if (visible.target.classList.contains("messages")) setMood("dreamy");
      else setMood("happy");
    }
    jump();
  }, { threshold:[0.2,0.45,0.7] });
  sections.forEach(section => sectionObserver.observe(section));

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y-lastY)>12) {
      pet.classList.toggle("scrolling-down", y>lastY);
      if (performance.now()-scrollTimer>420) { jump(); scrollTimer=performance.now(); }
      lastY=y;
    }
  }, {passive:true});

  window.addEventListener("memorychange", event => {
    const detail=event.detail||{};
    const mood=detail.scene||"sparkles";
    setMood(mood==="sparkles" ? "happy" : mood);
    pet.classList.add("walk");
    window.setTimeout(()=>pet.classList.remove("walk"),900);
  });
  window.addEventListener("memorydrag", event => {
    if (event.detail && event.detail.active) { pet.classList.add("walk"); setMood("curious"); }
    else pet.classList.remove("walk");
  });
  window.addEventListener("orientationchange", jump);
})();
