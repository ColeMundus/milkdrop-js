const u = require("milkdrop-preset-utils");
function build(s, id, compileModule, shader, errors) {
  let p = u.splitPreset(s),
    v = p.presetVersion,
    out = { base: p.baseVals, waves: [], shapes: [], issues: [] };
  // Preserve values the legacy parser omits when they match its defaults.
  const aliases = {
    frating: "rating",
    fgammaadj: "gammaadj",
    fdecay: "decay",
    fvideoechozoom: "echo_zoom",
    fvideoechoalpha: "echo_alpha",
    nvideoechoorientation: "echo_orient",
    nwavemode: "wave_mode",
    badditivewaves: "additivewave",
    bwavedots: "wave_dots",
    bwavethick: "wave_thick",
    bmodwavealphabyvolume: "modwavealphabyvolume",
    bmaximizewavecolor: "wave_brighten",
    btexwrap: "wrap",
    bdarkencenter: "darken_center",
    bbrighten: "brighten",
    bdarken: "darken",
    bsolarize: "solarize",
    binvert: "invert",
    fwavealpha: "wave_a",
    fwavescale: "wave_scale",
    fwavesmoothing: "wave_smoothing",
    fwaveparam: "wave_mystery",
    fmodwavealphastart: "modwavealphastart",
    fmodwavealphaend: "modwavealphaend",
    fwarpanimspeed: "warpanimspeed",
    fwarpscale: "warpscale",
    fzoomexponent: "zoomexp",
    nmotionvectorsx: "mv_x",
    nmotionvectorsy: "mv_y",
  };
  for (let [, name, value] of s.matchAll(/^(\w+)=([-+.\deE]+)\s*$/gm)) {
    const k = name.toLowerCase();
    if (!/^(shape|wavecode|wave_\d|per_|warp_|comp_)/.test(k))
      out.base[aliases[k] || k] = +value;
  }
  if (/^MD3[12]=/m.test(s)) {
    out.issues.push("Browser interpretation of an MD3-only effect");
    out.interpret = id;
    out.missingWarp = /^MD31=/m.test(s);
  }
  const pools = {},
    functions = {};
  function program(target, name, code) {
    target.pool = name;
    pools[name] = new Set(
      Object.values(code)
        .join(" ")
        .toLowerCase()
        .match(/\b[a-z_]\w*\b/g)
        ?.filter((x) => !/^reg\d\d$/.test(x)) || [],
    );
    for (let [op, src] of Object.entries(code))
      if (src?.trim())
        functions[name + "_" + op] = {
          pool: name,
          code: src
            .replace(
              "memcpy (n*size, (n-1)*size, size)",
              "copyidx=0; loop(size,megabuf(n*size+copyidx)=megabuf((n-1)*size+copyidx);copyidx+=1;)",
            )
            .replace(/\$pi\b/gi, "3.14159265359")
            .replace(/\bgmem\[([^\]]+)\]/gi, "gmegabuf($1)")
            .replace(
              /(\b\w+|\([^()]*\))\[([^\]]*)\]/g,
              (_, a, b) => "megabuf(" + a + "+" + (b || "0") + ")",
            ),
        };
  }
  program(out, "main", {
    init: p.presetInit,
    frame: p.perFrame,
    pixel: p.perVertex,
  });
  for (let k of ["warp", "comp"]) {
    if (!p[k].trim()) continue;
    if (/PRO version/i.test(p[k])) {
      out.laser = id.includes("Water")
        ? 1
        : id.includes("show4")
          ? 2
          : id.includes("Slow")
            ? 3
            : 4;
      if (!out.issues.length) out.issues.push("Browser laser interpretation");
      if (!/ret\s*=/.test(p[k])) continue;
    }
    try {
      out[k] = shader(p[k], k);
    } catch (e) {
      errors.push([id, k, String(e).slice(0, 260)]);
      out.issues.push(k);
    }
  }
  for (let m of s.matchAll(/^(wave|shape)code_(\d+)_enabled=1/gim)) {
    let [, kind, i] = m,
      w = kind === "wave",
      base = {},
      get = (name) =>
        Array.from(
          s.matchAll(
            new RegExp(
              "^" + kind + "_" + i + "_" + name + "_?\\d+\\s*=(.*)",
              "gmi",
            ),
          ),
          (m) => m[1],
        ).join("\n");
    for (let [, k, x] of s.matchAll(
      new RegExp("^" + kind + "code_" + i + "_(\\w+)=(.*)", "gmi"),
    ))
      base[
        {
          bspectrum: "spectrum",
          busedots: "usedots",
          bdrawthick: "thick",
          badditive: "additive",
        }[k.toLowerCase()] || k.toLowerCase()
      ] = +x;
    let sub = { base };
    program(sub, kind + i, {
      init: get("init"),
      frame: get("per_frame"),
      point: w ? get("per_point") : "",
    });
    out[kind + "s"].push(sub);
  }
  function compile(funcs) {
    let bytes = compileModule({ pools, functions: funcs, eelVersion: v });
    new WebAssembly.Module(bytes);
    return btoa(Array.from(bytes, (x) => String.fromCharCode(x)).join(""));
  }
  try {
    out.wasm = compile(functions);
  } catch {
    for (let k of Object.keys(functions)) {
      try {
        compile({ [k]: functions[k] });
      } catch (e) {
        errors.push([id, k, e.message.slice(0, 260)]);
        out.issues.push(k);
        delete functions[k];
      }
    }
    out.wasm = compile(functions);
  }
  return out;
}
module.exports = build;
