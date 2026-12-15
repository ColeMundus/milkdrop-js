const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const errs = [];
    for (let [width, height] of [
      [1280, 780],
      [390, 844],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        hasTouch: width < 500,
        isMobile: width < 500,
      });
      p.setDefaultTimeout(8500);
      p.on("pageerror", (e) => {
        console.log(e.message);
        errs.push(e.message);
      });
      p.on("response", (r) => {
        if (r.status() >= 400) errs.push(r.url());
      });
      await p.goto(process.env.BASE_URL || "http://localhost:8733/");
      await p.waitForFunction(() =>
        document.querySelector("h1").textContent.includes("starfield sectors"),
      );
      await p.waitForTimeout(600);
      const shot = async (n) => {
        if (process.env.SHOTS)
          await p.screenshot({
            path: process.env.SHOTS + n + width + ".jpg",
            quality: 90,
          });
      };
      await shot("player");
      const initial = await p.locator("#catalog").isVisible();
      for (const restore of ["click", "Escape", "h"]) {
        await p.click("#vizOnly");
        assert.equal(
          await p.evaluate(
            () =>
              !document.fullscreenElement &&
              ["header", "aside", "footer"].every(
                (q) => !document.querySelector(q).getClientRects().length,
              ) &&
              document.querySelector("#screen").clientHeight === innerHeight &&
              document.querySelector("#screen").clientWidth === innerWidth,
          ),
          true,
        );
        if (restore === "click") await p.click("#screen");
        else await p.keyboard.press(restore);
        assert.equal(await p.locator("#catalog").isVisible(), initial);
        assert.equal(await p.locator("footer").isVisible(), true);
      }
      await p.keyboard.press("F1");
      assert.equal(await p.locator("#osd").isVisible(), true);
      await p.keyboard.press("Escape");
      if (!(await p.locator("#catalog").isVisible())) await p.click("#library");
      await p.waitForTimeout(800);
      await shot("gallery");
      assert.equal(await p.locator(".tile").count(), 146);
      if (width > 500) {
        await p.locator(".tile .choose").nth(1).hover();
        await p.waitForSelector(".previewing canvas");
        assert.match(await p.textContent("h1"), /starfield sectors/);
      }
      await p.click(".tile:nth-child(2) .save");
      await p.click("nav button:nth-child(4)");
      assert.equal(await p.locator(".tile").count(), 1);
      await p.click(".tile .choose");
      await p.waitForFunction(
        () => document.querySelector("h1").textContent === "the drain to heaven",
      );
      if (!(await p.locator("#catalog").isVisible())) await p.click("#library");
      await p.click("nav button:first-child");
      await p.fill("#query", "Orbit");
      assert.ok(await p.locator(".tile").count() >= 1);
      await p.click("nav button:nth-child(3)");
      assert.equal(await p.locator(".tile").count(), 1);
      await p.click("#close");
      assert.equal(await p.locator("aside").isVisible(), false);
      console.log("Passed", width);
      await p.close();
    }
    assert.deepEqual(errs, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
