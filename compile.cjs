const fs = require("fs"),
  shader = require("./shader.cjs");
const list = [],
  errors = [],
  dir = "public/",
  read = (f) => fs.readFileSync(dir + f, "latin1").replace(/\r/g, "");
let compileModule;
const make = require("./tools/preset.cjs");
const build = (s, f) => make(s, f, compileModule, shader, errors);
(async () => {
  compileModule = (await import("./tools/eel.mjs")).compileModule;
  for (let f of fs
    .readdirSync(dir + "presets")
    .filter((x) => /\.milk2?$/.test(x))) {
    let s = read("presets/" + f),
      parts = f.endsWith("2")
        ? Array.from(
            s.matchAll(/\[PRESET\d_BEGIN\]([\s\S]*?)\[PRESET\d_END\]/gi),
            (m) => m[1],
          )
        : [s],
      layers = [];
    for (let x of parts) layers.push(build(x, f));
    let id = list.length,
      meta = Object.fromEntries(
        Array.from(s.matchAll(/^(blending_\w+|random_\d)=(.+)/gm), (m) => [
          m[1],
          m[2],
        ]),
      );
    list.push({
      id,
      f,
      meta,
      issues: layers.flatMap((l) => l.issues),
      count: layers.length,
    });
    fs.writeFileSync(dir + "data/" + id + ".json", JSON.stringify(layers));
    if (id % 50 === 0) console.log(id);
  }
  for (let k of ["shapes", "waves"]) {
    let lib = {};
    for (let f of fs.readdirSync(dir + k)) {
      let p = build(
        "[preset00]\n" + read(k + "/" + f).replace("_enabled=0", "_enabled=1"),
        f,
      );
      lib[f] = p;
    }
    fs.writeFileSync(dir + k + ".json", JSON.stringify(lib));
  }
  fs.writeFileSync(
    dir + "sprites.json",
    JSON.stringify(fs.readdirSync(dir + "sprites")),
  );
  fs.writeFileSync(
    dir + "textures.json",
    JSON.stringify(fs.readdirSync(dir + "textures")),
  );
  fs.writeFileSync(dir + "list.json", JSON.stringify(list));
  fs.writeFileSync("errors.json", JSON.stringify(errors, null, 2));
})();
