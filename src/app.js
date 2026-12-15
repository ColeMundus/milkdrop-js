import { gallery } from "./gallery.js";
import { Ink } from "./draw.js";
import { instantiate } from "./equations.js";
import { Engine } from "./engine.js";
import { patterns } from "./mix.js";
import { AudioInput } from "./audio.js";
import icons from "./icons.js";
const $ = (id) => document.getElementById(id),
  one = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const icon = (el, name) => {
  el.innerHTML = "<svg" + icons[name];
  if (el.title) el.setAttribute("aria-label", el.title);
};
all("[data-i]").forEach((el) => icon(el, el.dataset.i));
const aside = one("aside"),
  menu = $("menu"),
  audio = new AudioInput();
let messageTimer;
function notify(msg, ms = 3600) {
  const box = one("output");
  box.textContent = msg;
  box.hidden = false;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => (box.hidden = true), ms);
}
window.addEventListener("unhandledrejection", (e) => notify(e.reason.message));
let engine;
try {
  engine = new Engine($("screen"));
} catch (e) {
  notify(
    "MilkDrop needs WebGL 2. Enable hardware acceleration and reload.",
    600000,
  );
  throw e;
}
const uniforms = engine.mix.uniforms;
const json = async (f) => (await fetch(f + ".json")).json();
const [list, shapes, waves, sprites] = await Promise.all(
  ["list", "shapes", "waves", "sprites"].map(json),
);
const top = (await (await fetch("top100.txt")).text())
  .split(/\r?\n/)
  .map((line) => list.find((x) => line.endsWith(x.f)))
  .filter(Boolean);
const layersOf = (i) => list[i].layers || json("data/" + i);
async function sourceOf(i) {
  if (list[i].text) return list[i].text;
  const bytes = await (
    await fetch("presets/" + encodeURIComponent(list[i].f))
  ).arrayBuffer();
  return new TextDecoder("windows-1252").decode(bytes);
}
function blobDownload(text, name) {
  const url = URL.createObjectURL(new Blob([text]));
  download(url, name);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

for (let item of list) {
  let parts = item.f.replace(/\.milk2?$/, "").split(" - ");
  item.name = parts.pop();
  item.artist = parts.join(" × ") || "MilkDrop 3";
}
const singles = list.filter((x) => x.count === 1 && !x.issues.length);

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const favorites = new Set(
  JSON.parse(localStorage.milkdropJs479Favorites || "[]").filter((i) => list[i]),
);
let index =
    list.find((x) => x.f.endsWith("Information Process3.milk"))?.id ?? 0,
  paused = false,
  stamp = 0,
  time = 0,
  lastChange = 0,
  fps = 60,
  filter = 0,
  history = [],
  forward = [],
  ticket = 0,
  mixing = false,
  current = [],
  mixIds = [],
  custom = [null, null],
  failed = false;
const wide = matchMedia("(min-width: 901px)");
const drawer = gallery({
  area: $("results"),
  list,
  top,
  images: await json("previews/index"),
  favorites,
  layersOf,
  icon,
  select(i) {
    if (!wide.matches) panel();
    load(i);
  },
  toggleFavorite,
});
function toggleFavorite(i) {
  favorites.has(i) ? favorites.delete(i) : favorites.add(i);
  localStorage.milkdropJs479Favorites = JSON.stringify([...favorites]);
  $("favorite").classList.toggle("on", favorites.has(index));
}
function results(reset = false) {
  drawer.render(index, filter, reset);
}
function panel(id, name) {
  if (id) showInterface();
  const wasOpen = !aside.hidden && !$("catalog").hidden;
  const closing = !id || (!aside.hidden && !$(id).hidden);
  const showGallery = !closing && id === "catalog";
  drawer.stop();
  closePopups();
  $("osd").hidden = true;
  $("galleryToggle").setAttribute("aria-expanded", showGallery);
  document.body.classList.toggle("browsing", showGallery);
  $("library").setAttribute("aria-expanded", showGallery);
  if (closing) {
    aside.hidden = true;
    if (wasOpen) $("library").focus({ preventScroll: true });
    return;
  }
  for (let k of ["catalog", "controls", "mixer", "editor", "spritePanel"])
    $(k).hidden = k !== id;
  one("h2").textContent = name;
  aside.hidden = false;
  aside.scrollTop = 0;
  if (showGallery) {
    results();
  }
}
$("query").oninput = () => results(true);
all("nav button").forEach(
  (el, i) =>
    (el.onclick = () => {
      filter = i;
      results(true);
    }),
);
function display(name, artist) {
  $("title").textContent = name;
  $("title").title = name;
  $("artist").textContent = artist;
  $("favorite").classList.toggle("on", favorites.has(index));
  $("favorite").hidden = mixing;
  $("mix").classList.toggle("active", mixing || current.length === 2);
}
async function load(i, record = true) {
  const key = ++ticket,
    item = list[i],
    ps = await layersOf(i);
  if (key !== ticket) return;
  engine.load(ps, item.meta);
  if (item.layers)
    setTimeout(() => {
      if (index === i && !mixing) {
        const c = document.createElement("canvas");
        c.width = 320;
        c.height = 180;
        c.getContext("2d").drawImage($("screen"), 0, 0, 320, 180);
        item.preview = c.toDataURL("image/webp", 0.8);
      }
    }, 1100);
  $("edit").disabled = $("original").disabled = false;
  if (record && i !== index) {
    history.push(index);
    forward = [];
  }
  index = i;
  current = ps;
  failed = false;
  mixing = false;
  lastChange = time;
  custom = [null, null];
  display(item.name, item.artist);
  if (item.issues.length) notify("Partial preset · " + item.issues.join(", "));
  if (!aside.hidden && !$("catalog").hidden) results();
  if (!aside.hidden && (!$("mixer").hidden || !$("editor").hidden)) panel();
  if (paused) {
    engine.start = 0;
    draw();
  }
}
function next() {
  if (filter === 4 && top.length) {
    load(top[(top.findIndex((x) => x.id === index) + 1) % top.length].id);
    return;
  }
  if (forward.length) {
    history.push(index);
    load(forward.pop(), false);
  } else load((index + 1) % list.length);
}
function prev() {
  forward.push(index);
  load(history.pop() ?? (index + list.length - 1) % list.length, false);
}
function random() {
  const pool =
    filter === 4
      ? top
      : filter === 3
        ? list.filter((x) => favorites.has(x.id))
        : filter
          ? list.filter((x) => x.count === filter)
          : list;
  load(pick((pool.length > 1 ? pool : list).filter((x) => x.id !== index)).id);
}
function toggle() {
  paused = !paused;
  icon($("pause"), paused ? "play" : "pause");
  $("pause").title = paused ? "Resume (P)" : "Pause (P)";
  $("pause").setAttribute("aria-label", $("pause").title);
  if (audio.player) paused ? audio.player.pause() : audio.player.play();
}
$("next").onclick = next;
$("prev").onclick = prev;
$("random").onclick = random;
$("pause").onclick = toggle;
$("favorite").onclick = () => {
  toggleFavorite(index);
  if (!aside.hidden && !$("catalog").hidden) results();
};
function closePopups() {
  for (const p of all(".popup")) p.hidden = true;
  for (const b of all("header button")) b.classList.remove("open");
}
for (const [id, pop] of Object.entries({
  fileMenu: "filePanel",
  effects: "fxPanel",
  source: "menu",
})) {
  $(id).onclick = () => {
    const open = $(pop).hidden;
    closePopups();
    $("osd").hidden = true;
    if (!open) return;
    if (!aside.hidden && !$("controls").hidden) panel();
    $(id).classList.add("open");
    $(pop).hidden = false;
    if (id !== "source")
      $(pop).style.left =
        Math.min(
          $(id).getBoundingClientRect().left,
          innerWidth - $(pop).offsetWidth,
        ) + "px";
    for (const b of all("[data-command]"))
      b.disabled = $(b.dataset.command).disabled;
  };
}
for (const b of all("[data-command]"))
  b.onclick = () => {
    closePopups();
    $(b.dataset.command).click();
  };
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("header,.popup")) closePopups();
});
$("library").onclick = $("galleryToggle").onclick = () =>
  panel("catalog", "Presets");
$("settings").onclick = () => panel("controls", "Options");
$("sprites").onclick = () => panel("spritePanel", "Sprites");
$("help").onclick = () => {
  const show = $("osd").hidden;
  closePopups();
  if (!aside.hidden && !document.body.classList.contains("browsing")) panel();
  $("osd").hidden = !show;
};
$("dismiss").onclick = () => ($("osd").hidden = true);
$("close").onclick = () => panel();
function showInterface() {
  document.body.classList.remove("clean", "viz-only");
}
function toggleInterface() {
  if (document.body.classList.contains("clean")) {
    showInterface();
    return;
  }
  clearTimeout(hideTimer);
  drawer.stop();
  closePopups();
  $("osd").hidden = true;
  document.activeElement.blur();
  document.body.classList.add("clean", "viz-only");
}
$("vizOnly").onclick = toggleInterface;
$("screen").onclick = () => {
  if (document.body.classList.contains("clean")) {
    showInterface();
    return;
  }
  if (!wide.matches || !document.body.classList.contains("browsing")) panel();
  $("osd").hidden = true;
  document.body.classList.remove("clean");
};
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
document.onfullscreenchange = () => {
  showInterface();
  if (document.fullscreenElement) panel();
  document.body.classList.remove("clean");
  icon($("full"), document.fullscreenElement ? "minimize" : "maximize");
  wake();
};
$("screen").ondblclick = () => $("full").click();
audio.onend = () => ($("label").textContent = audio.label);
async function source(type, file) {
  closePopups();
  try {
    await audio.start(type, file);
    if (paused) toggle();
  } catch (e) {
    notify(e.message);
  }
  audio.onend();
}
all("[data-source]").forEach(
  (b) =>
    (b.onclick = () => {
      const k = b.dataset.source;
      if (k === "file") $("file").click();
      else source(k);
    }),
);
$("file").onchange = (e) => {
  let file = e.target.files[0];
  if (file) source("file", file);
  e.target.value = "";
};
document.ondragover = (e) => e.preventDefault();
document.ondrop = (e) => {
  e.preventDefault();
  let f = e.dataTransfer.files[0];
  if (f?.type.startsWith("audio/")) source("file", f);
  else notify("Drop an audio file here.");
};
function download(url, name) {
  let a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
$("original").onclick = () =>
  list[index].text
    ? blobDownload(list[index].text, list[index].f)
    : download("presets/" + encodeURIComponent(list[index].f), list[index].f);
$("capture").onclick = () => download($("screen").toDataURL(), "MilkDrop.png");
$("auto").onchange = () => (lastChange = time);
$("hue").oninput = () => {
  uniforms.hue.value = +$("hue").value;
  if (paused) engine.pass(engine.mix, null);
};
$("color").onclick = () => {
  $("hue").value = Math.random() * 6.283;
  $("hue").oninput();
};
function resizeStage() {
  const { clientWidth: w, clientHeight: h } = $("stage");
  if (!w || !h) return;
  engine.resize(+$("quality").value, w, h);
  if (paused) draw();
}
$("quality").onchange = resizeStage;
new ResizeObserver(resizeStage).observe($("stage"));
for (let id of ["first", "second"])
  for (let x of list.filter((x) => x.count === 1))
    $(id).add(new Option(x.f.slice(0, -5), x.id));
for (let k of patterns)
  $("pattern").add(
    new Option(k === "cercle" ? "Circle" : k[0].toUpperCase() + k.slice(1), k),
  );
for (let [id, lib] of [
  ["wave", waves],
  ["shape", shapes],
]) {
  $(id).add(new Option("None", ""));
  for (let k of Object.keys(lib)) $(id).add(new Option(k.split(".")[0], k));
  $(id).onchange = () => {
    custom[id === "wave" ? 0 : 1] = lib[$(id).value] || null;
    refreshMix();
  };
}
function refreshMix() {
  engine.load(current, {
    blending_pattern: $("pattern").value,
    blending_progress: $("amount").value,
    blending_direction: uniforms.direction.value,
  });
  for (let p of custom)
    if (p) {
      let extra = new Ink(p, instantiate(p)),
        ink = engine.layers[0].ink;
      ink.shapes.push(...extra.shapes);
      ink.waves.push(...extra.waves);
      extra.dispose();
    }
  failed = false;
  if (paused) {
    engine.start = 0;
    draw();
  }
}
async function setMix() {
  const key = ++ticket;
  const ids = [+$("first").value, +$("second").value];
  const ps = await Promise.all(ids.map(layersOf));
  if (key !== ticket) return;
  mixIds = ids;
  current = ps.map((p) => p[0]);
  mixing = true;
  $("edit").disabled = $("original").disabled = true;
  refreshMix();
  display(ids.map((i) => list[i].name).join(" + "), "Custom double preset");
}
$("mix").onclick = () => {
  panel("mixer", "Preset mixer");
  if (aside.hidden || mixing) return;
  $("first").value = list[index].count === 1 ? index : pick(singles).id;
  $("second").value = pick(singles).id;
  $("amount").value = 0.5;
  $("pattern").value = "cercle";
  $("shape").value = $("wave").value = "";
  setMix();
};
$("first").onchange = $("second").onchange = setMix;
$("amount").oninput = () => {
  uniforms.amount.value = +$("amount").value;
  if (paused) engine.pass(engine.mix, null);
};
$("pattern").onchange = () => {
  uniforms.pattern.value = patterns.indexOf($("pattern").value);
  if (paused) engine.pass(engine.mix, null);
};
$("flip").onclick = () => {
  uniforms.direction.value *= -1;
  if (paused) engine.pass(engine.mix, null);
};
$("single").onclick = () => load(+$("first").value);
$("saveMix").onclick = async () => {
  if (!mixing) return;
  const source = await Promise.all(
    mixIds.map(
      async (i) =>
        list[i].text ||
        new Uint8Array(
          await (
            await fetch("presets/" + encodeURIComponent(list[i].f))
          ).arrayBuffer(),
        ),
    ),
  );
  const chunks = [
    "Created with milkdrop-js\r\n\r\nblending_pattern=" +
      $("pattern").value +
      "\r\nblending_progress=" +
      uniforms.amount.value +
      "\r\nblending_direction=" +
      uniforms.direction.value +
      "\r\n",
  ];
  [...uniforms.seed.value, Math.random()].forEach((s, i) =>
    chunks.push("random_" + (i + 1) + "=" + s + "\r\n"),
  );
  source.forEach((s, i) =>
    chunks.push(
      "\r\n[PRESET" +
        (i + 1) +
        "_BEGIN]\r\nNAME=" +
        list[mixIds[i]].f.slice(0, -5) +
        "\r\n",
      s,
      "\r\n[PRESET" + (i + 1) + "_END]\r\n",
    ),
  );
  const url = URL.createObjectURL(new Blob(chunks));
  download(url, "Mix.milk2");
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};
let camera;
for (let f of sprites) $("sprite").add(new Option(f.split(".")[0], f));
$("opacity").oninput = () => (engine.opacity = +$("opacity").value);
$("opacity").oninput();
$("sprite").onchange = async () => {
  const name = $("sprite").value;
  camera?.getTracks().forEach((t) => t.stop());
  engine.setOverlay(null);
  if (name === "camera") {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if ($("sprite").value !== "camera") {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      camera = stream;
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      await video.play();
      engine.setOverlay(video);
    } catch (e) {
      $("sprite").value = "";
      notify(e.message);
    }
  } else if (name) engine.setOverlay("sprites/" + encodeURIComponent(name));
};
$("import").onclick = () => $("presetFile").click();
$("presetFile").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > 2000000)
    return notify("The browser editor accepts presets up to 2 MB.");
  await openPreset(await file.text(), file.name);
};
const textArea = one("textarea");
let editing;
$("edit").onclick = async () => {
  editing = index;
  textArea.value = await sourceOf(index);
  panel("editor", "Preset editor");
};
$("apply").onclick = () =>
  openPreset(textArea.value, "Edit - " + list[editing].f, editing);
$("saveText").onclick = () =>
  blobDownload(textArea.value, "Edit - " + list[editing].f);
async function openPreset(text, f, from) {
  const { convert } = await import("../vendor/import.js");
  let source = "",
    compiled = [];
  if (from === undefined) from = list.find((x) => x.f === f)?.id;
  if (from !== undefined) {
    source = await sourceOf(from);
    compiled = await layersOf(from);
  } else {
    for (let [, name] of text.matchAll(/^NAME=(.+)$/gm)) {
      const item = list.find((x) => x.f === name + ".milk");
      if (item) {
        source +=
          "[PRESET1_BEGIN]" + (await sourceOf(item.id)) + "[PRESET1_END]";
        compiled.push((await layersOf(item.id))[0]);
      }
    }
  }
  const { layers, meta, errors } = convert(text, f, source, compiled);
  if (errors.length && from !== undefined)
    return notify(errors[0][1] + " · " + errors[0][2]);
  const id = list.length;
  list.push({
    id,
    f,
    text,
    layers,
    meta,
    name: f.replace(/\.milk2?$/, ""),
    artist: "Local preset",
    count: layers.length,
    issues: layers.flatMap((l) => l.issues),
  });

  if (layers.length === 1)
    for (let k of ["first", "second"]) $(k).add(new Option(f, id));
  panel();
  await load(id);
  if (errors.length) notify("Partial preset · " + errors[0][2]);
}
let hideTimer;
function wake(e) {
  if (e && e.target === $("screen")) {
    const r = $("stage").getBoundingClientRect();
    engine.mouse = [
      (e.clientX - r.left) / r.width,
      (e.clientY - r.top) / r.height,
      e.buttons,
      0,
    ];
  }
  if (
    !document.fullscreenElement ||
    document.body.classList.contains("viz-only")
  )
    return;
  document.body.classList.remove("clean");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (
      aside.hidden &&
      !one(".popup:not([hidden])") &&
      $("osd").hidden &&
      document.fullscreenElement
    )
      document.body.classList.add("clean");
  }, 3500);
}
document.onpointermove = wake;
document.onkeydown = (e) => {
  if (
    document.body.classList.contains("clean") &&
    ["Escape", "h", "H"].includes(e.key)
  ) {
    e.preventDefault();
    showInterface();
    return;
  }
  if (e.key === "F1") showInterface();
  if (e.key === "F1" || (e.altKey && e.key === "Enter")) {
    e.preventDefault();
    $(e.key === "F1" ? "help" : "full").click();
    return;
  }
  if (e.key === "Escape") {
    if (!$("osd").hidden) {
      $("osd").hidden = true;
      return;
    }
    if (one(".popup:not([hidden])")) {
      closePopups();
      return;
    }
    panel();
    document.body.classList.remove("clean");
    return;
  }
  if (
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)
  )
    return;
  if (e.key === " " && e.target.closest("#catalog button")) return;
  const key = e.key.toLowerCase(),
    id = {
      backspace: "prev",
      arrowleft: "prev",
      arrowright: "next",
      " ": "random",
      p: "pause",
      f: "full",
      s: "settings",
      l: "library",
      c: "color",
      f9: "mix",
      a: "prev",
    }[key];
  if (key === "h") {
    toggleInterface();
  }
  if (id) {
    e.preventDefault();
    $(id).click();
  }
};
const meter = $("spectrum").getContext("2d");
function drawSpectrum() {
  meter.clearRect(0, 0, 112, 30);
  for (let i = 0; i < 28; i++) {
    let sample = audio.spectrum[Math.floor(Math.pow(i / 28, 1.8) * 210)] || 0;
    let n = Math.min(10, Math.max(0, Math.round(12 * sample)));
    for (let j = 0; j < n; j++) {
      meter.fillStyle = j > 8 ? "#ff845a" : j > 6 ? "#f2dd62" : "#69e69b";
      meter.fillRect(i * 4, 28 - 3 * j, 3, 2);
    }
  }
}
function draw() {
  const bands = audio.sample(time, +$("gain").value),
    auto = +$("auto").value;
  engine.render(
    {
      ...bands,
      time,
      fps,
      progress: auto > 0 ? (time - lastChange) / auto : 0,
    },
    audio,
  );
  drawSpectrum();
  if (
    !mixing &&
    !paused &&
    (aside.hidden ||
      document.body.classList.contains("browsing") ||
      document.body.classList.contains("clean")) &&
    ((auto > 0 && time - lastChange > auto) ||
      (auto === -1 && time - lastChange > 4 && bands.bass > 1.45))
  ) {
    lastChange = time;
    random();
  }
}
function animate(now) {
  requestAnimationFrame(animate);
  let dt = (now - stamp) / 1000;
  if (dt < 1 / +$("fps").value - 0.001) return;
  stamp = now;
  if (paused || failed) return;
  time += Math.min(dt, 0.1);
  fps = fps * 0.93 + 0.07 / Math.max(dt, 0.001);
  try {
    draw();
  } catch (e) {
    console.error(e);
    failed = true;
    notify("Preset failed to render. Select another preset.");
  }
  if (!aside.hidden)
    $("stats").textContent =
      engine.w +
      " × " +
      engine.h +
      " · " +
      Math.round(fps) +
      " fps · Three.js / WebGL 2";
}
await load(index);
if (wide.matches) panel("catalog", "Presets");
resizeStage();
requestAnimationFrame(animate);
