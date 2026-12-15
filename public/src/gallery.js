import { Engine } from "./engine.js";
import { AudioInput } from "./audio.js";

// A single low-resolution renderer moves between cards. No preview touches
// the player's capture devices, history, feedback textures or clock.
function createPreview(layersOf) {
  let engine, signal, timer, frame, target;
  const canvas = document.createElement("canvas");
  canvas.className = "motion";
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    target?.classList.remove("previewing");
    target = null;
    canvas.remove();
  }
  function start(tile, item) {
    if (target === tile) return;
    stop();
    target = tile;
    timer = setTimeout(async () => {
      try {
        const data = await layersOf(item.id);
        if (target !== tile) return;
        if (!engine) {
          engine = new Engine(canvas);
          engine.resize(288, 288, 162);
          signal = new AudioInput();
        }
        engine.load(data, item.meta);
        engine.start = 0;
        let last = 0,
          steps = 0;
        function animate(now) {
          if (target !== tile || !tile.isConnected) return;
          frame = requestAnimationFrame(animate);
          if (now - last < 50) return;
          last = now;
          const time = 4.1 + (item.id % 13) * 0.7 + steps++ * 0.05;
          engine.render(
            { ...signal.sample(time, 1), time, fps: 20, progress: 0.25 },
            signal,
          );
          if (steps === 4) {
            tile.querySelector(".art").append(canvas);
            tile.classList.add("previewing");
          }
        }
        frame = requestAnimationFrame(animate);
      } catch {
        stop();
      }
    }, 190);
  }
  return { start, stop };
}

export function gallery({
  area,
  list,
  top,
  images,
  favorites,
  layersOf,
  select,
  toggleFavorite,
  icon,
}) {
  const motion = createPreview(layersOf);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const count = document.getElementById("count");
  const query = document.getElementById("query");
  const tabs = [...document.querySelectorAll("#catalog nav button")];
  const first = [5, 69, 54, 47, 30, 13, 56, 7, 64, 42, 12, 65, 53, 115, 75, 61];
  const rank = new Map(first.map((id, i) => [id, i]));
  area.addEventListener("scroll", motion.stop, { passive: true });
  function render(index, filter, reset = false) {
    motion.stop();
    const position = reset ? 0 : area.scrollTop;
    const q = query.value.trim().toLowerCase();
    const items = (filter === 4 ? top : list).filter(
      (item) =>
        (!q || item.f.toLowerCase().includes(q)) &&
        (filter !== 3 || favorites.has(item.id)) &&
        (filter === 0 || filter > 2 || item.count === filter),
    );
    if (!q && filter === 0)
      items.sort(
        (a, b) =>
          (rank.get(images[a.f]) ?? 100) - (rank.get(images[b.f]) ?? 100),
      );
    tabs.forEach((tab, i) => {
      tab.classList.toggle("active", i === filter);
      tab.setAttribute("aria-pressed", i === filter);
    });
    count.textContent = items.length;
    const cards = document.createDocumentFragment();
    for (const item of items) {
      const card = document.createElement("article");
      card.className = "tile";
      const open = document.createElement("button");
      open.className = "choose";
      open.title =
        item.f + (item.issues.length ? " · " + item.issues.join(", ") : "");
      open.setAttribute("aria-current", String(item.id === index));
      open.innerHTML =
        '<span class="art"></span><span class="caption"></span><span class="byline"></span>';
      const art = open.firstChild;
      const file = images[item.f];
      if (item.preview || file !== undefined) {
        const image = new Image();
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.src = item.preview || "previews/" + file + ".webp";
        art.append(image);
      } else icon(art, "audio-waveform");
      open.children[1].textContent = item.name;
      open.children[2].textContent = item.artist;
      if (item.id === index || item.count === 2 || item.issues.length) {
        const badge = document.createElement("i");
        badge.className = "badge";
        icon(
          badge,
          item.id === index
            ? "audio-lines"
            : item.issues.length
              ? "circle-alert"
              : "layers",
        );
        badge.title =
          item.id === index
            ? "Current preset"
            : item.issues.length
              ? item.issues.join(", ")
              : "Double preset";
        art.append(badge);
      }
      const heart = document.createElement("button");
      heart.className = "save";
      function refresh() {
        const saved = favorites.has(item.id);
        heart.setAttribute("aria-pressed", saved);
        heart.title = (saved ? "Unfavorite " : "Favorite ") + item.name;
        icon(heart, "heart");
      }
      refresh();
      heart.onclick = () => {
        toggleFavorite(item.id);
        if (filter === 3) render(index, filter);
        else refresh();
      };
      open.onclick = () => select(item.id);
      open.onpointerenter = (e) => {
        if (e.pointerType === "mouse" && !reduce.matches)
          motion.start(card, item);
      };
      open.onpointerleave = motion.stop;
      open.onfocus = () => {
        if (open.matches(":focus-visible") && !reduce.matches)
          motion.start(card, item);
      };
      open.onblur = motion.stop;
      card.append(open, heart);
      cards.append(card);
    }
    if (!items.length) {
      const empty = document.createElement("p");
      empty.textContent = q
        ? "No matches. Try another name."
        : "Select a heart to save a favorite here.";
      cards.append(empty);
    }
    area.replaceChildren(cards);
    area.scrollTop = position;
  }
  return { render, stop: motion.stop };
}
