import { shims } from "../vendor/eel.js";
const { sin, cos, atan2, hypot } = Math;
const defaults = {
  zoom: 1,
  zoomexp: 1,
  rot: 0,
  warp: 1,
  warpanimspeed: 1,
  warpscale: 1,
  cx: 0.5,
  cy: 0.5,
  sx: 1,
  sy: 1,
  dx: 0,
  dy: 0,
  decay: 0.98,
  gammaadj: 2,
  echo_zoom: 2,
  echo_alpha: 0,
  echo_orient: 0,
  wave_x: 0.5,
  wave_y: 0.5,
  wave_r: 1,
  wave_g: 0,
  wave_b: 0,
  wave_a: 1,
  wave_scale: 1,
  wave_mode: 0,
  wave_mystery: 0,
  wave_smoothing: 0.75,
  wave_brighten: 1,
  wrap: 1,
  mv_x: 12,
  mv_y: 9,
  mv_a: 1,
  mv_l: 0.9,
  mv_r: 1,
  mv_g: 1,
  mv_b: 1,
  mv_dx: 0,
  mv_dy: 0,
  ob_size: 0.01,
  ib_size: 0.01,
  ob_a: 0,
  ib_a: 0,
};
export const qs = Array.from({ length: 64 }, (_, i) => "q" + (i + 1));
// One WebAssembly instance per preset shares registers and gmegabuf across its programs.
export function instantiate(p) {
  const mod = new WebAssembly.Module(
    Uint8Array.from(atob(p.wasm), (c) => c.charCodeAt(0)),
  );
  const imports = { shims };
  for (let { module, name, kind } of WebAssembly.Module.imports(mod)) {
    if (kind === "global")
      (imports[module] ??= {})[name] = new WebAssembly.Global(
        { value: "f64", mutable: true },
        0,
      );
  }
  return { imports, functions: new WebAssembly.Instance(mod, imports).exports };
}
export class Program {
  constructor(p, instance, main = false) {
    this.base = { ...(main ? defaults : {}), ...p.base };
    this.a = Object.create(null);
    this.main = main;
    const pool = instance.imports[p.pool] || {},
      keys = Object.keys(pool);
    for (let k of ["init", "frame", "pixel", "point"]) {
      const fn = instance.functions[p.pool + "_" + k];
      if (!fn) continue;
      const active =
        k === "pixel"
          ? [
              "x",
              "y",
              "rad",
              "ang",
              "zoom",
              "zoomexp",
              "rot",
              "warp",
              "sx",
              "sy",
              "dx",
              "dy",
              "cx",
              "cy",
            ].filter((x) => pool[x])
          : k === "point"
            ? [
                "x",
                "y",
                "sample",
                "value1",
                "value2",
                "r",
                "g",
                "b",
                "a",
              ].filter((x) => pool[x])
            : keys;
      this[k] = (a) => {
        for (let name of active) pool[name].value = a[name] ?? 0;
        fn();
        for (let name of active) a[name] = pool[name].value;
      };
    }
    this.sync = (a) => {
      for (let name of keys) pool[name].value = a[name] ?? 0;
    };
  }
  run(env) {
    let a = Object.assign(this.a, this.base, env);
    if (!this.started) {
      this.started = true;
      this.init?.(a);
      this.reset = Object.fromEntries(
        (this.main ? qs : ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"]).map(
          (k) => [k, a[k] || 0],
        ),
      );
    }
    Object.assign(a, this.reset);
    if (this.frame) this.frame(a);
    else this.sync(a);
    return a;
  }
}
export function deform(geo, prog, a, ax, ay) {
  const attr = geo.attributes,
    src = attr.position.array,
    dst = attr.warpUV.array;
  const t = a.time * a.warpanimspeed,
    k = 1 / (a.warpscale || 1);
  const f0 = 11.68 + 4 * cos(t * 1.413 + 10),
    f1 = 8.77 + 3 * cos(t * 1.113 + 7),
    f2 = 10.54 + 3 * cos(t * 1.233 + 3),
    f3 = 11.49 + 4 * cos(t * 0.933 + 5);
  let p = { ...a };
  for (let i = 0, j = 0; i < src.length; i += 3, j += 2) {
    const x = src[i],
      y = src[i + 1],
      r = hypot(x * ax, y * ay);
    if (prog.pixel) {
      p.x = x * ax * 0.5 + 0.5;
      p.y = y * ay * 0.5 + 0.5;
      p.rad = r;
      p.ang = atan2(y * ay, x * ax);
      p.zoom = a.zoom;
      p.zoomexp = a.zoomexp;
      p.rot = a.rot;
      p.warp = a.warp;
      p.sx = a.sx;
      p.sy = a.sy;
      p.dx = a.dx;
      p.dy = a.dy;
      p.cx = a.cx;
      p.cy = a.cy;
      prog.pixel(p);
    }
    const z = p.zoom ** (p.zoomexp ** (r * 2 - 1)),
      w = p.warp * 0.0035;
    let u = ((x * 0.5 * ax) / z + 0.5 - p.cx) / p.sx,
      v = ((y * 0.5 * ay) / z + 0.5 - p.cy) / p.sy;
    u +=
      w *
      (sin(t * 0.333 + k * (x * f0 + y * f3)) +
        cos(t * 0.753 - k * (x * f1 + y * f2)));
    v +=
      w *
      (cos(t * 0.375 - k * (x * f2 - y * f1)) +
        sin(t * 0.825 + k * (x * f0 - y * f3)));
    let c = cos(p.rot),
      s = sin(p.rot);
    dst[j] = (u * c - v * s + p.cx - p.dx - 0.5) / ax + 0.5;
    dst[j + 1] = (u * s + v * c + p.cy - p.dy - 0.5) / ay + 0.5;
  }
  attr.warpUV.needsUpdate = true;
}
