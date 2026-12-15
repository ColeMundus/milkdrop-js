const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 200 },
    });
    let issues = [],
      index = 0;
    page.on("console", (m) => {
      if (m.type() === "error") issues.push([index, m.text().slice(0, 512)]);
    });
    page.on("pageerror", (m) => issues.push([index, m.message]));
    await page.goto(process.env.BASE_URL || "http://127.0.0.1:8733/");
    await page.waitForFunction(
      () => document.querySelector("h1").textContent !== "milkdrop-js",
    );
    await page.keyboard.press("p");
    const count = await page.evaluate(async () => {
      const { Engine } = await import("./src/engine.js"),
        { AudioInput } = await import("./src/audio.js");
      const e = new Engine(document.createElement("canvas")),
        s = new AudioInput();
      e.resize(144);
      window.test = async (i) => {
        const layers = await (await fetch("./data/" + i + ".json")).json();
        e.load(layers, window.playlist[i].meta);
        e.start = performance.now() - 1000;
        await new Promise((r) => setTimeout(r, 20));
        for (let j = 0; j < 12; j++) {
          let time = 2 + j / 30;
          e.render({ ...s.sample(time, 1), time, fps: 30, progress: 0.1 }, s);
        }
        let gl = e.renderer.getContext(),
          px = new Uint8Array(e.w * e.h * 4);
        gl.readPixels(0, 0, e.w, e.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return [gl.getError(), px.some((x, k) => k % 4 !== 3 && x > 5)];
      };
      window.playlist = await (await fetch("./list.json")).json();
      return window.playlist.length;
    });
    let dark = [];
    for (; index < count; index++) {
      try {
        let [error, visible] = await page.evaluate(
          (i) => window.test(i),
          index,
        );
        if (error) issues.push([index, error]);
        if (!visible) dark.push(index);
      } catch (e) {
        issues.push([index, e.message.slice(0, 300)]);
      }
      if (index % 50 === 0) console.log(index, issues.length, dark.length);
    }
    console.log(JSON.stringify({ count, issues, dark }));
    if (issues.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
