import * as T from "../vendor/three.module.js";
import { Program, qs } from "./equations.js";
const { PI, sin, cos, min, max } = Math;
const tau = 2 * PI;
// Stream triangles, line strips and point sprites into the feedback buffer.
export class Ink {
  constructor(p, vm) {
    this.waves = p.waves.map((x) => new Program(x, vm));
    this.shapes = p.shapes.map((x) => new Program(x, vm));
    this.pool = [];
    this.laser = p.laser;
  }
  emit(type, pts, add, thick, tex = false) {
    if (!pts.length) return;
    let slot = this.pool[this.index++];
    if (slot && (slot.type !== type || slot.buf.length < pts.length)) {
      slot.dispose();
      slot = null;
    }
    if (!slot) {
      const geo = new T.BufferGeometry(),
        buf = new Float32Array(2 ** Math.ceil(Math.log2(pts.length))),
        data = new T.InterleavedBuffer(buf, 8).setUsage(T.DynamicDrawUsage);
      for (let [key, n, i] of [
        ["position", 2, 0],
        ["rgba", 4, 2],
        ["uv", 2, 6],
      ])
        geo.setAttribute(key, new T.InterleavedBufferAttribute(data, n, i));
      const mat = new T.RawShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
        uniforms: {
          size: { value: 1 },
          image: { value: null },
          useTex: { value: false },
        },
        vertexShader:
          "precision highp float; attribute vec2 position,uv;attribute vec4 rgba;varying vec4 color;varying vec2 coord;uniform float size;void main(){color=rgba;coord=uv;gl_Position=vec4(position*2.-1.,0.,1.);gl_PointSize=size;}",
        fragmentShader:
          "precision highp float;varying vec4 color;varying vec2 coord;uniform sampler2D image;uniform bool useTex; void main(){gl_FragColor=clamp(color,0.,1.)*(useTex?texture2D(image,coord):vec4(1.));}",
      });
      geo.boundingSphere = new T.Sphere(new T.Vector3(), 2);
      const obj = new type(geo, mat);
      obj.frustumCulled = false;
      slot = this.pool[this.index - 1] = {
        type,
        geo,
        mat,
        buf,
        data,
        obj,
        dispose() {
          geo.dispose();
          mat.dispose();
        },
      };
    }
    const { geo, mat, buf, data, obj } = slot;
    for (let i = 0; i < pts.length; i++)
      buf[i] = Number.isFinite(pts[i]) ? pts[i] : 0;
    data.needsUpdate = true;
    geo.setDrawRange(0, pts.length / 8);
    mat.blending = add ? T.AdditiveBlending : T.NormalBlending;
    mat.uniforms.size.value = thick ? 3 : 1.4;
    mat.uniforms.image.value = this.tex;
    mat.uniforms.useTex.value = !!tex;
    this.render(obj);
  }
  draw(a, env, sound, tex, render, grid) {
    this.index = 0;
    this.render = render;
    this.tex = tex;
    const { left, right, spectrum } = sound;
    const common = { ...env };
    for (let q of qs) common[q] = a[q];
    let ax = env.aspectx,
      ay = env.aspecty;
    if (this.laser) {
      const pts = [],
        t = a.time * (this.laser === 3 ? 0.28 : 1),
        n = [0, 18, 6, 8, 24][this.laser];
      for (let j = 0; j < n; j++) {
        const b = t * 0.9 + (j * tau) / n,
          x = 0.5 + 0.32 * cos(t * 0.35),
          y = this.laser === 1 ? 0.48 : 0.5 + 0.23 * sin(t * 0.7);
        const c = [
          0.5 + 0.5 * sin(b),
          0.5 + 0.5 * sin(b + 2),
          0.5 + 0.5 * sin(b + 4),
          min(0.92, 0.32 + 0.28 * env.bass),
          0,
          0,
        ];
        for (let k = 0; k < 3; k++) {
          let theta = b + 0.8 * sin(t + j) + k * 0.0025;
          let px = x + 1.4 * cos(theta),
            py = y + 1.4 * sin(theta);
          if (this.laser === 1) py = -0.1;
          pts.push(x, y, ...c, px, py, ...c);
          if (this.laser === 1) pts.push(x, 1 - y, ...c, px, 1 - py, ...c);
        }
      }
      this.emit(T.LineSegments, pts, true, false);
    }
    if (a.mv_a > 0 && a.mv_l > 0) {
      const pts = [],
        nx = min(64, a.mv_x | 0),
        ny = min(48, a.mv_y | 0),
        uv = grid.attributes.warpUV.array;
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          let x = (i + 0.5) / nx + a.mv_dx,
            y = (j + 0.5) / ny - a.mv_dy;
          if (x < 0 || x > 1 || y < 0 || y > 1) continue;
          const gx = Math.round(x * 48),
            gy = Math.round(y * 36),
            index = 2 * ((36 - gy) * 49 + gx);
          let dx = (uv[index] - gx / 48) * a.mv_l,
            dy = (uv[index + 1] - gy / 36) * a.mv_l;
          const c = [a.mv_r, a.mv_g, a.mv_b, a.mv_a, 0, 0];
          pts.push(x, y, ...c, x + dx, y + dy, ...c);
        }
      this.emit(T.LineSegments, pts, false, false);
    }
    for (let shape of this.shapes) {
      let count = min(1024, shape.base.num_inst || 1),
        fill = [],
        edge = [],
        v;
      for (let i = 0; i < count; i++) {
        v = shape.run({ ...common, instance: i });
        const n = min(500, max(3, v.sides | 0));
        const vertex = (j) => {
          let ang = (tau * j) / n + PI / 4,
            theta = ang + v.ang;
          return [
            v.x + 0.5 * v.rad * cos(theta) * ax,
            1 - v.y - 0.5 * v.rad * sin(theta) * ay,
            v.r2,
            v.g2,
            v.b2,
            v.a2,
            0.5 + (0.5 * cos(ang + v.tex_ang)) / v.tex_zoom,
            0.5 - (0.5 * sin(ang + v.tex_ang)) / v.tex_zoom,
          ];
        };
        let last = vertex(0);
        for (let j = 1; j <= n; j++) {
          let next = vertex(j);
          if (v.a || v.a2)
            fill.push(
              v.x,
              1 - v.y,
              v.r,
              v.g,
              v.b,
              v.a,
              0.5,
              0.5,
              ...last,
              ...next,
            );
          if (v.border_a)
            for (let p of [last, next])
              edge.push(
                p[0],
                p[1],
                v.border_r,
                v.border_g,
                v.border_b,
                v.border_a,
                0,
                0,
              );
          last = next;
        }
      }
      if (v) {
        this.emit(T.Mesh, fill, v.additive, false, v.textured);
        this.emit(T.LineSegments, edge, v.additive, v.thickoutline);
      }
    }
    for (let wave of this.waves) {
      let v = wave.run(common),
        n = min(1024, max(2, (v.samples || 512) | 0)),
        pts = [],
        colors = [v.r, v.g, v.b, v.a],
        l = 0,
        r = 0;
      for (let i = 0; i < n; i++) {
        let u = i / (n - 1),
          sep = min(511, max(0, v.sep | 0)),
          j = Math.floor(u * (511 - sep)),
          smooth = v.smoothing * 0.6;
        l = l * smooth + (1 - smooth) * (v.spectrum ? spectrum[j] : left[j]);
        r =
          r * smooth +
          (1 - smooth) * (v.spectrum ? spectrum[j + sep] : right[j + sep]);
        v.sample = u;
        v.value1 = l * v.scaling;
        v.value2 = r * v.scaling;
        v.x = u;
        v.y = 0.5 + v.value1;
        [v.r, v.g, v.b, v.a] = colors;
        wave.point?.(v);
        pts.push(v.x, 1 - v.y, v.r, v.g, v.b, v.a, 0, 0);
      }
      this.emit(v.usedots ? T.Points : T.Line, pts, v.additive, v.thick);
    }
    const mode = Math.abs(Math.round(a.wave_mode)) % 16;
    if (a.wave_a > 0) {
      let amp = a.wave_scale * 0.25,
        bright = a.wave_brighten
          ? 1 / max(0.001, a.wave_r, a.wave_g, a.wave_b)
          : 1;
      let alpha = a.wave_a;
      if (a.modwavealphabyvolume)
        alpha *= max(
          0,
          min(
            1,
            (env.vol - a.modwavealphastart) /
              (a.modwavealphaend - a.modwavealphastart),
          ),
        );
      for (let side = 0; side < ([7, 10, 13].includes(mode) ? 2 : 1); side++) {
        let pts = [],
          m = a.wave_mystery,
          t = a.time;
        for (let i = 0; i < 512; i++) {
          let u = i / 511,
            l = left[i] * amp,
            r = right[i] * amp,
            s = spectrum[i] * amp,
            b = u * tau + t * 0.3,
            d = 0.2 + l,
            x = u - 0.5,
            y = l;
          switch (mode) {
            case 0:
              x = d * cos(b);
              y = d * sin(b);
              break;
            case 1:
              x = d * cos(b + r * 4);
              y = d * sin(b + r * 4);
              break;
            case 2:
            case 3:
              x = l;
              y = right[(i + 32) % 512] * amp;
              break;
            case 4:
              x += r * 0.1;
              break;
            case 5:
              x = (l * l - r * r) * 2;
              y = l * r * 4;
              break;
            case 6:
            case 7:
              y = (side ? r : l) + (mode === 7 ? (side ? -0.1 : 0.1) : 0);
              x *= 1.5;
              [x, y] = [x * cos(m) - y * sin(m), x * sin(m) + y * cos(m)];
              break;
            case 8:
              y = s;
              break;
            case 9:
              x = (0.2 + s) * cos(b);
              y = (0.2 + s) * sin(b);
              break;
            case 10:
              y = (side ? -1 : 1) * s;
              break;
            case 11:
              x = d * u * cos(b * 4);
              y = d * u * sin(b * 4);
              break;
            case 12:
              x = l;
              y = u - 0.5;
              break;
            case 13:
              x = d * cos(b);
              y = (side ? -1 : 1) * d * sin(b * 2);
              break;
            case 14:
              x = l + sin(b) * 0.25;
              y = r + cos(3 * b) * 0.25;
              break;
            case 15:
              x = s * cos(5 * b);
              y = s * sin(5 * b);
          }
          pts.push(
            a.wave_x + x * (mode < 4 || mode > 8 ? ax : 1),
            1 - a.wave_y - y * ay,
            a.wave_r * bright,
            a.wave_g * bright,
            a.wave_b * bright,
            alpha,
            0,
            0,
          );
        }
        this.emit(
          a.wave_dots ? T.Points : T.Line,
          pts,
          a.additivewave,
          a.wave_thick,
        );
      }
    }
    let gap = 0;
    for (let k of ["ob_", "ib_"]) {
      let d = a[k + "size"] * 0.5;
      if (d > 0 && a[k + "a"] > 0) {
        let pts = [];
        for (let i = 0; i < 4; i++)
          for (let [x, y] of [
            [gap, gap],
            [1 - gap, gap],
            [gap, gap + d],
            [gap, gap + d],
            [1 - gap, gap],
            [1 - gap, gap + d],
          ]) {
            for (let j = 0; j < i; j++) [x, y] = [1 - y, x];
            pts.push(
              x,
              y,
              a[k + "r"],
              a[k + "g"],
              a[k + "b"],
              a[k + "a"],
              0,
              0,
            );
          }
        this.emit(T.Mesh, pts, false, false);
      }
      gap += d || 0;
    }
  }
  dispose() {
    this.pool.forEach((x) => x.dispose());
  }
}
