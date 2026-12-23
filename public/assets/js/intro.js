const intro = select(".intro");

function revealHero() {
  document.documentElement.classList.remove("intro-active");
  intro.hidden = true;
  document.dispatchEvent(new Event("intro:complete"));
}

if (reduced.matches || !window.gsap) {
  revealHero();
} else {
  const opening = gsap.timeline({ defaults: { ease: "power3.out" } });
  opening
    .from(".intro-marvel", { clipPath: "inset(0 100% 0 0)", scale: 1.14, duration: .7 })
    .from(".intro-studios", { clipPath: "inset(0 100% 0 0)", x: -12, duration: .6 }, "-=.35")
    .from(".intro-line", { scaleX: 0, opacity: 0, duration: .65 }, "-=.3")
    .to(".intro-brand", { scale: 1.035, duration: .55, ease: "power2.inOut" }, "-=.2")
    .call(async () => {
      opening.pause();
      await Promise.race([
        typeof initialPortraits === "undefined" ? Promise.resolve() : initialPortraits,
        new Promise(resolve => setTimeout(resolve, 1400))
      ]);
      opening.play();
    })
    .to(".intro-brand", { scale: 1.18, opacity: 0, duration: .45, ease: "power2.in" })
    .to(".intro-line", { opacity: 0, duration: .3 }, "<")
    .to(intro, { opacity: 0, duration: .65, ease: "power2.inOut", onComplete: revealHero }, "-=.12");
}
