const collage = select("#collage");
const portraits = [
  "thor", "steve-rogers", "spider-man-rain", "doom", "cyclops", "gambit",
  "sam-wilson", "xavier", "shuri", "reed", "sue-storm", "spider-man",
  "reed-alternativo", "yelena", "namor", "magneto", "sue-alternativa", "bucky", "sentry", "ghost"
];
const positions = [
  [0, -2], [-1, -1], [1, -1], [0, 0], [2, 0],
  [-1, 1], [1, 1], [0, 2], [2, -2], [2, 2]
];
const eagerTiles = new Set([1, 2, 3, 5, 6]);

function portraitImage(index, lazy = false) {
  const image = new Image();
  const base = "assets/images/characters/" + portraits[index];
  image.alt = "";
  image.width = 720;
  image.height = 720;
  image.loading = lazy ? "lazy" : "eager";
  image.decoding = "async";
  image.sizes = "(max-width: 740px) min(52vw, 275px), max(23vw, 35vh)";
  image.srcset = base + "-small.webp 360w, " + base + ".webp 720w";
  image.src = base + ".webp";
  return image;
}

const tiles = positions.map(([x, y], index) => {
  const tile = document.createElement("div");
  tile.className = "portrait";
  tile.style.translate = `calc(-50% + ${x * 52}%) calc(-50% + ${y * 52}%)`;
  const image = portraitImage(index, !eagerTiles.has(index));
  if (index === 3) image.fetchPriority = "high";
  tile.append(image);
  collage.append(tile);
  return tile;
});

const initialPortraits = Promise.allSettled([
  ...[...eagerTiles].map(index => tiles[index].firstElementChild.decode()),
  select(".logo-base").decode(),
  select(".logo-light").decode()
]);

const controls = select(".scene-controls");
let timer;
let random = false;
let paused = reduced.matches;
let transitioning = false;
let offset = 0;

function scheduleCycle() {
  clearInterval(timer);
  if (!paused) timer = setInterval(cycle, 5000);
}

async function cycle() {
  if (paused || transitioning || document.hidden) return;
  transitioning = true;
  offset = (offset + 1) % portraits.length;
  const order = portraits.map((_, index) => index);
  const useRandom = random;
  if (useRandom) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }

  try {
    await Promise.all(tiles.map(async (tile, index) => {
      const [x, y] = positions[index];
      const next = useRandom ? order[index] : (index + offset) % portraits.length;
      const image = portraitImage(next);
      try {
        await image.decode();
      } catch {
        return;
      }
      if (paused || document.hidden) return;
      if (reduced.matches) {
        tile.replaceChildren(image);
        return;
      }
      const delay = useRandom ? order[index] * 90 : Math.hypot(x, y) * 250;
      const fadeOut = tile.animate(
        [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .88 }],
        { duration: 360, delay, easing: "ease-in", fill: "forwards" }
      );
      await fadeOut.finished;
      tile.replaceChildren(image);
      fadeOut.cancel();
      await tile.animate(
        [{ opacity: 0, scale: .88 }, { opacity: 1, scale: 1 }],
        { duration: 540, easing: "ease-out" }
      ).finished;
    }));
  } finally {
    transitioning = false;
  }
}

function updateControl(button, label, icon) {
  button.querySelector("img").src = "assets/icons/" + icon + ".svg";
  button.querySelector("span").textContent = label;
}

function control(label, icon, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "text-button";
  const image = document.createElement("img");
  image.className = "icon";
  image.alt = "";
  image.width = 18;
  image.height = 18;
  button.append(image, document.createElement("span"));
  updateControl(button, label, icon);
  button.onclick = action;
  controls.append(button);
  return button;
}

const mode = control("Desde el centro", "repeat-line", () => {
  random = !random;
  updateControl(mode, random ? "Orden aleatorio" : "Desde el centro", random ? "shuffle-line" : "repeat-line");
  if (!paused) {
    scheduleCycle();
    cycle();
  }
});

const play = control(paused ? "Reproducir" : "Pausar", paused ? "play-line" : "pause-line", () => {
  paused = !paused;
  document.body.classList.toggle("paused", paused);
  updateControl(play, paused ? "Reproducir" : "Pausar", paused ? "play-line" : "pause-line");
  collage.getAnimations({ subtree: true }).forEach(animation => paused ? animation.pause() : animation.play());
  scheduleCycle();
});

document.body.classList.toggle("paused", paused);
document.addEventListener("intro:complete", scheduleCycle, { once: true });

