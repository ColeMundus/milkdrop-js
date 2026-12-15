const { chromium } = require("playwright"),
  fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 180 },
    });
    page.on("pageerror", (e) => console.error(e.message));
    await page.goto(process.env.BASE_URL || "http://127.0.0.1:8733/");
    await page.waitForFunction(
      () => document.querySelector("h1").textContent !== "milkdrop-js",
    );
    await page.keyboard.press("p");
    const list = await page.evaluate(async () => {
      const { Engine } = await import("./src/engine.js"),
        { AudioInput } = await import("./src/audio.js");
      let e = new Engine(document.createElement("canvas")),
        s = new AudioInput(),
        thumb = document.createElement("canvas");
      thumb.width = 64;
      thumb.height = 36;
      const ctx = thumb.getContext("2d", { willReadFrequently: true });
      e.resize(320);
      window.preview = async (item) => {
        const p = await (await fetch("./data/" + item.id + ".json")).json();
        e.load(p, item.meta);
        e.start = 0;
        const w = 320;
        e.resize(w, w, (w * 9) / 16);
        await new Promise((r) => setTimeout(r, 30));
        let best = -1,
          src;

        for(let j=0;j<26;j++){
          const time=3.5+(item.id%13)*.73+j*.05;
          e.render({...s.sample(time,1),time,fps:30,progress:.25},s);
          if(![6,13,25].includes(j))continue;
          ctx.drawImage(e.renderer.domElement, 0, 0, 64, 36);
          const data = ctx.getImageData(0, 0, 64, 36).data;
          let sum = 0,
            sum2 = 0,
            sat = 0;
          for (let i = 0; i < data.length; i += 4) {
            let r = data[i],
              g = data[i + 1],
              b = data[i + 2],
              v = (r + g + b) / 3;
            sum += v;
            sum2 += v * v;
            sat += Math.max(r, g, b) - Math.min(r, g, b);
          }
          const n = data.length / 4,
            score =
              Math.sqrt(Math.max(0, sum2 / n - (sum / n) ** 2)) +
              (0.32 * sat) / n;
          if (score > best) {
            src = e.renderer.domElement.toDataURL("image/webp", 0.84);
            best = score;
          }
          if (j >= 13 && best > 24) break;
        }
        return { best, src };
      };
      return await (await fetch("list.json")).json();
    });
    fs.mkdirSync("public/previews", { recursive: true });
    let ids = process.argv.slice(2).map(Number);
    for (let x of list) {
      if (process.env.SHARDS && x.id % Number(process.env.SHARDS)!==Number(process.env.SHARD))continue;
      if (ids.length && !ids.includes(x.id)) continue;
      const { best, src } = await page.evaluate(
        (item) => window.preview(item),
        x,
      );
      console.log(x.id, Math.round(best), x.f);
      fs.writeFileSync(
        "public/previews/" + x.id + ".webp",
        Buffer.from(src.split(",")[1], "base64"),
      );
    }
    fs.writeFileSync(
      "public/previews/index.json",
      JSON.stringify(Object.fromEntries(list.map((x) => [x.f, x.id]))),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
