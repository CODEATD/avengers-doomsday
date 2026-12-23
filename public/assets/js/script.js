const select = selector => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const header = select(".header");
const menu = select(".menu-toggle");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  menu.querySelector("img").src = open ? "assets/icons/close-line.svg" : "assets/icons/menu-line.svg";
  header.classList.toggle("menu-open", open);
}
menu.onclick = () => toggleMenu(menu.getAttribute("aria-expanded") !== "true");
document.querySelectorAll(".navigation a").forEach(link => {
  link.addEventListener("click", () => toggleMenu(false));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") toggleMenu(false);
});
const art = select(".artwork-inner");
let pointerFrame = 0;
document.addEventListener("pointermove", event => {
  if (reduced.matches || event.pointerType !== "mouse") return;
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    art.style.transform = `translate(${(event.clientX / innerWidth - .5)*16}px,${(event.clientY / innerHeight - .5)*12}px)`;
    pointerFrame = 0;
  });
});
const sparks = select(".sparks");
const sparkCount = innerWidth <= 740 ? 22 : 38;
for (let i = 0; i < sparkCount; i++) {
  const spark = document.createElement("i");
  spark.style.left = Math.random()*100 + "%";
  spark.style.top = Math.random()*100 + "%";
  spark.style.animationDelay = -Math.random()*7 + "s";
  sparks.append(spark);
}
