const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    args: [
      "--enable-unsafe-swiftshader",
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 720, height: 550 } }),
      issues = [];
    p.setDefaultTimeout(10000);
    p.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text().slice(0, 240));
    });
    p.on("pageerror", (e) => issues.push(e.message));
    await p.goto(process.env.BASE_URL||"http://127.0.0.1:8733");
    await p.waitForFunction(() =>
      document.querySelector("#title").textContent.startsWith("Information"),
    );
    await p.click("#source");
    await p.click("[data-source=mic]");
    await p.waitForFunction(
      () => document.querySelector("#label").textContent === "Microphone",
    );
    await p.click("#source");
    await p.click("[data-source=demo]");
    await p.click("#sprites");
    await p.selectOption("#sprite", "camera");
    await p.waitForTimeout(600);
    await p.selectOption("#sprite", { index: 2 });
    await p.waitForTimeout(300);
    await p.click("#settings");
    await p.click("#edit");
    await p.waitForSelector("textarea");
    await p.click("#apply");
    await p.waitForTimeout(1100);
    console.log(
      "editor",
      await p.textContent("#title"),
      await p.textContent("output"),
      issues,
    );
    assert.match(await p.textContent("#title"), /Edit/);
    await p.click("#mix");
    await p.waitForSelector("#saveMix");
    await p.waitForTimeout(500);
    await p.selectOption("#shape", { index: 1 });
    await p.selectOption("#wave", { index: 1 });
    const downloaded = p.waitForEvent("download");
    await p.click("#saveMix");
    let f = await downloaded;
    assert.equal(f.suggestedFilename(), "Mix.milk2");
    await p.click("#single");
    await p.waitForTimeout(500);
    await p.click("#library");
    await p.setInputFiles("#presetFile", {
      name: "Mix.milk2",
      mimeType: "text/plain",
      buffer: require("fs").readFileSync(await f.path()),
    });
    await p.waitForTimeout(1000);
    console.log(
      "import",
      await p.textContent("#title"),
      await p.textContent("output"),
      issues,
    );
    assert.equal(await p.textContent("#title"), "Mix");
    await p.click("#favorite");
    await p.click("#pause");
    await p.click("#next");
    await p.waitForTimeout(400);
    await p.click("#pause");
    await p.click("#library");
    await p.click("nav button:last-child");
    console.log("playlist", await p.locator("#results .choose").count());
    assert.equal(await p.locator("#results .choose").count(), 100);
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
