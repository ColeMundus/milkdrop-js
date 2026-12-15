import { interpretation } from "./interpret.js";
import * as T from "../vendor/three.module.js";
import { deform, instantiate, Program, qs } from "./equations.js";
import { Ink } from "./draw.js";
import { patterns, mixShader } from "./mix.js";
const { min, max, round, sin, cos, random } = Math;
const vertex = `precision highp float;
in vec3 position;in vec2 warpUV;out vec2 uv,original;
void main(){gl_Position=vec4(position.xy,0.,1.);original=position.xy*.5+.5;uv=warpUV;}`;
const fallbackWarp = `precision highp float; in vec2 uv; uniform sampler2D sampler_main;uniform float decay;out vec4 color;
void main(){color=vec4(texture(sampler_main,uv).rgb*decay,1.);}`;
const fallbackComp = `precision highp float; in vec2 original; uniform sampler2D sampler_main;
uniform float gammaadj,echo_zoom,echo_alpha,echo_orient,brighten,darken,solarize,invert;
out vec4 color;
void main(){
 vec2 d=(original-.5)/max(.01,echo_zoom);
 if(mod(echo_orient,2.)>=1.)d.x=-d.x;if(echo_orient>=2.)d.y=-d.y;
 vec3 c=mix(texture(sampler_main,original).rgb,texture(sampler_main,d+.5).rgb,echo_alpha)*gammaadj;
 if(brighten>.5)c=sqrt(c);if(darken>.5)c*=c;if(solarize>.5)c=4.*c*(1.-c);if(invert>.5)c=1.-c;
 color=vec4(c,1.);
}`;
const seedShader = `precision highp float;
in vec2 original;
out vec4 color;
uniform sampler2D previous;
void main(){color=vec4(texture(previous,vec2(original.x,1.-original.y)).rgb,1.);}`;
const blur = `precision highp float;in vec2 original;uniform sampler2D image;uniform vec2 stepUV;out vec4 color;
void main(){vec4 c=texture(image,original)*4.;
for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)c+=texture(image,original+vec2(i,j)*stepUV);
color=c*.125;}`;
function target(w, h) {
  return new T.WebGLRenderTarget(w, h, {
    depthBuffer: false,
    stencilBuffer: false,
  });
}
function material(fragmentShader, values = {}) {
  const uniforms = {};
  for (let [, name] of fragmentShader.matchAll(
    /uniform\s+(?:highp\s+)?\w+\s+(\w+);/g,
  ))
    uniforms[name] = { value: 0 };
  for (let [key, value] of Object.entries(values)) uniforms[key] = { value };
  return new T.RawShaderMaterial({
    vertexShader: vertex,
    fragmentShader,
    glslVersion: T.GLSL3,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
}
function noise(volume = false) {
  const n = volume ? 32 : 256,
    bytes = new Uint8Array(n * n * (volume ? n : 1) * 4);
  for (let i = 0; i < bytes.length; i++) bytes[i] = random() * 256;
  let t = volume
    ? new T.Data3DTexture(bytes, n, n, n)
    : new T.DataTexture(bytes, n, n);
  t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const rand4 = () => [random(), random(), random(), random()];
const size = (x, y) => [x, y, 1 / x, 1 / y];
const images = new Map();
const files = await fetch("textures.json").then((r) => r.json());
function texture(name) {
  let key = name.replace(/^sampler_([fp][wc]_)?/, "").toLowerCase();
  const f =
    files.find((f) => f.split(".")[0].toLowerCase() === key) ||
    (key.startsWith("rand")
      ? files[Math.floor(random() * files.length)]
      : null);
  if (!f) return null;
  if (!images.has(f)) {
    const t = new T.TextureLoader().load("textures/" + encodeURIComponent(f));
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.flipY = false;
    images.set(f, t);
  }
  return images.get(f);
}
class Layer {
  constructor(engine, p) {
    this.engine = engine;
    const vm = instantiate(p);
    this.prog = new Program(p, vm, true);
    this.ink = new Ink(p, vm);
    this.seed = rand4();
    this.grid = new T.PlaneGeometry(2, 2, 48, 36);
    this.grid.setAttribute(
      "warpUV",
      new T.BufferAttribute(
        new Float32Array(this.grid.attributes.position.count * 2),
        2,
      ),
    );
    const alt = p.interpret && !p.laser ? interpretation(p) : null;
    this.warp = material((p.missingWarp && alt) || p.warp || fallbackWarp);
    this.comp = material((!p.missingWarp && alt) || p.comp || fallbackComp);
    this.read = target(1, 1);
    this.write = target(1, 1);
    this.output = target(1, 1);
    this.blurs = Array.from(
      {
        length: max(
          0,
          ...Array.from(
            ((p.warp || "") + (p.comp || "")).matchAll(/sampler_blur([123])/g),
            (m) => +m[1],
          ),
        ),
      },
      () => target(1, 1),
    );
    this.shared = {};
    this.frame = 0;
    for (let mat of [this.warp, this.comp])
      for (let [k, u] of Object.entries(mat.uniforms)) {
        if (k.startsWith("sampler_")) {
          if (k === "sampler_fft") u.value = engine.fft;
          else if (k.includes("noisevol")) u.value = engine.volume;
          else if (k.includes("noise")) u.value = engine.noise;
          else if (!/_(main|blur\d)$/.test(k))
            u.value = texture(k) || engine.noise;
        }
      }
  }
  render(env, sound) {
    const e = this.engine,
      { w, h } = e,
      ax = min(1, w / h),
      ay = min(1, h / w);
    for (let t of [this.read, this.write, this.output]) t.setSize(w, h);
    if (this.frame === 0 && e.start) {
      e.seed.uniforms.previous.value = e.snapshot;
      e.pass(e.seed, this.read);
    }
    const global = {
      ...env,
      ...this.shared,
      frame: ++this.frame,
      aspectx: 1 / ax,
      aspecty: 1 / ay,
      pixelsx: w,
      pixelsy: h,
      meshx: 48,
      meshy: 36,
    };
    const a = this.prog.run(global);
    deform(this.grid, this.prog, a, ax, ay);
    const values = {
      ...a,
      mouse: e.mouse || [0.5, 0.5, 0, 0],
      rot_f3: new T.Matrix3().makeRotation(a.time * 0.1),
      aspect: [ax, ay, 1 / ax, 1 / ay],
      rand_preset: this.seed,
      rand_frame: rand4(),
      texsize: size(w, h),
      hue_shader: this.seed
        .slice(0, 3)
        .map((x) => 0.65 + 0.35 * sin(x * 6 + a.time)),
    };
    for (let i = 0; i < 8; i++)
      values["_q" + String.fromCharCode(97 + i)] = qs
        .slice(i * 4, i * 4 + 4)
        .map((q) => a[q]);
    for (let k of ["roam", "slow_roam"])
      for (let f of ["sin", "cos"])
        values[k + "_" + f] = [0.329, 1.293, 5.07, 20.051].map(
          (x) => 0.5 + 0.5 * Math[f](x * env.time * (k === "roam" ? 1 : 0.01)),
        );
    for (let i = 1; i <= 3; i++) {
      let low = a["b" + i + "n"] || 0,
        high = a["b" + i + "x"] ?? 1;
      Object.assign(values, {
        ["blur" + i + "_min"]: low,
        ["blur" + i + "_max"]: high,
        ["bias" + i]: low,
        ["scale" + i]: high - low,
      });
    }
    const set = (mat, input) => {
      for (let [k, u] of Object.entries(mat.uniforms)) {
        if (k.endsWith("_main")) u.value = input.texture;
        else if (k.startsWith("sampler_blur"))
          u.value = this.blurs[+k.at(-1) - 1]?.texture;
        else if (k.startsWith("texsize_")) {
          let image = mat.uniforms["sampler_" + k.slice(8)]?.value?.image;
          u.value = size(image?.width || 256, image?.height || 256);
        } else if (!k.startsWith("sampler_")) u.value = values[k] ?? 0;
      }
    };
    this.read.texture.wrapS = this.read.texture.wrapT = a.wrap
      ? T.RepeatWrapping
      : T.ClampToEdgeWrapping;
    set(this.warp, this.read);
    e.pass(this.warp, this.write, this.grid);
    this.ink.draw(
      a,
      global,
      sound,
      this.read.texture,
      (obj) => e.renderer.render(obj, e.camera),
      this.grid,
    );
    let prev = this.write;
    this.blurs.forEach((t, i) => {
      t.setSize(max(1, w >> (i + 1)), max(1, h >> (i + 1)));
      e.blur.uniforms.image.value = prev.texture;
      e.blur.uniforms.stepUV.value = [1 / prev.width, 1 / prev.height];
      e.pass(e.blur, t);
      prev = t;
    });
    set(this.comp, this.write);
    e.pass(this.comp, this.output);
    [this.read, this.write] = [this.write, this.read];
    return this.output.texture;
  }
  dispose() {
    for (let t of [
      this.read,
      this.write,
      this.output,
      ...this.blurs,
      this.ink,
      this.grid,
      this.warp,
      this.comp,
    ])
      t.dispose();
  }
}
export class Engine {
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    this.renderer.autoClear = false;
    this.camera = new T.Camera();
    this.quad = new T.PlaneGeometry(2, 2);
    this.quad.setAttribute("warpUV", this.quad.attributes.uv);
    this.mesh = new T.Mesh(this.quad);
    this.mesh.frustumCulled = false;
    this.fft = new T.DataTexture(new Uint8Array(512), 512, 1, T.RedFormat);
    this.fft.magFilter = T.LinearFilter;
    this.fft.minFilter = T.LinearFilter;
    this.volume = noise(true);
    this.noise = noise();
    this.seed = material(seedShader, { previous: null });
    this.blur = material(blur, { image: null, stepUV: [0, 0] });
    this.mix = material(mixShader, {
      layerA: null,
      layerB: null,
      previous: null,
      amount: 0,
      direction: 1,
      blend: 1,
      hue: 0,
      pattern: 0,
      seed: rand4(),
    });
    this.layers = [];
    this.overlay = null;
    this.snapshot = new T.FramebufferTexture(1, 1);
    this.resize();
  }
  resize(limit = 1600, width = innerWidth, height = innerHeight) {
    const scale = min(devicePixelRatio, limit / max(width, height));
    this.w = round(width * scale);
    this.h = round(height * scale);
    this.renderer.setSize(this.w, this.h, false);
    this.snapshot.dispose();
    this.snapshot = new T.FramebufferTexture(this.w, this.h);
    this.mix.uniforms.previous.value = this.snapshot;
  }
  pass(mat, t, geo = this.quad) {
    this.mesh.geometry = geo;
    this.mesh.material = mat;
    this.renderer.setRenderTarget(t);
    this.renderer.render(this.mesh, this.camera);
  }
  setOverlay(source) {
    this.overlay?.dispose();
    this.overlay =
      source instanceof HTMLVideoElement
        ? new T.VideoTexture(source)
        : source
          ? new T.TextureLoader().load(source)
          : null;
  }
  load(ps, meta = {}) {
    const next = ps.map((p) => new Layer(this, p));
    if (this.layers.length) {
      this.renderer.setRenderTarget(null);
      this.renderer.copyFramebufferToTexture(this.snapshot);
      this.start = performance.now();
    }
    this.layers.forEach((l) => l.dispose());
    this.layers = next;
    let m = this.mix.uniforms;
    m.amount.value = +(meta.blending_progress ?? 0.5);
    m.direction.value = +(meta.blending_direction || 1);
    m.pattern.value = max(0, patterns.indexOf(meta.blending_pattern));
    m.seed.value = meta.random_1
      ? [1, 2, 3, 4].map((i) => +meta["random_" + i])
      : rand4();
  }
  render(env, sound) {
    let m = this.mix.uniforms;
    for (let i = 0; i < 512; i++)
      this.fft.image.data[i] = min(255, sound.spectrum[i] * 255);
    this.fft.needsUpdate = true;
    let [a, b] = this.layers.map((l) => l.render(env, sound));
    m.layerA.value = a;
    m.layerB.value = b || a;
    m.blend.value = this.start
      ? min(1, (performance.now() - this.start) / 850)
      : 1;
    m.overlay.value = this.overlay || this.noise;
    m.overlayOpacity.value = this.overlay ? this.opacity : 0;
    m.overlayAspect.value =
      this.w /
      this.h /
      (this.overlay?.image?.videoWidth / this.overlay?.image?.videoHeight ||
        this.overlay?.image?.width / this.overlay?.image?.height ||
        1);
    this.pass(this.mix, null);
  }
}
