const { spawnSync } = require("child_process"),
  fs = require("fs"),
  os = require("os");
const tmp = fs.mkdtempSync(os.tmpdir() + "/milk-");
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const header =
  require("milkdrop-preset-utils")
    .prepareShader("shader_body { ret=0; }")
    .split("float4 shader_body")[0] +
  Array.from({ length: 32 }, (_, i) => "float q" + (i + 33) + ";").join("\n");
const cache = new Map();
function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 8000000 });
  if (r.status !== 0) throw Error(r.error || r.stdout + r.stderr || r.signal);
  return r.stdout;
}
module.exports = function shader(s) {
  if (cache.has(s)) return cache.get(s);
  let raw = s
    .replace(/\bfloat1\b/g, "float")
    .replace(/normalize\(z.x\)/g, "sign(z.x)")
    .replace(/\bdouble(?=[234]?\b)/g, "float")
    .replace(/\/\/[^\n]*/g, "")
    .trim()
    .replace(/\bsampler(2D)?\s+(\w+)\s*;/g, (_, t, n) =>
      header.includes(" " + n + ";")
        ? ""
        : (n.includes("noisevol") ? "sampler3D " : "sampler2D ") + n + ";",
    );
  let start = raw.search(/shader_body\s*\{/);
  if (start < 0) throw Error("Missing shader_body");
  let depth = 0;
  let globals = raw
    .slice(0, start)
    .replace(
      /([{}])|(^|;)([ \t]*)(float[234]?|int|bool|half[234]?)\s+(?!\w+\s*\()(?=\w)/gm,
      (token, brace, pre, space, type) => {
        if (brace) depth += brace === "{" ? 1 : -1;
        return brace || depth ? token : pre + space + "static " + type + " ";
      },
    );
  let extra = "";
  if (/\bget_fft(_hz)?\s*\(/.test(raw))
    extra +=
      "sampler2D sampler_fft; float get_fft(float x){return tex2D(sampler_fft,float2(saturate(x),.5)).r;}float get_fft_hz(float hz){return get_fft(hz/22050.);}\n";
  if (/\bmouse\b/.test(raw)) extra += "float4 mouse;\n";
  let body = raw
    .slice(raw.indexOf("{", start) + 1, raw.lastIndexOf("}"))
    .replace(/-=\s*-\(lum/g, "+= (float)(lum");
  // DX9 implicitly truncates vectors passed to scalar function arguments.
  for (let name of ["tria", "lavcol", "lavcol2", "col"])
    if (
      new RegExp("float[234]?\\s+" + name + "\\s*\\(float \\w+\\)").test(
        globals,
      )
    ) {
      body = body.replace(
        new RegExp("\\b" + name + "\\s*\\(", "g"),
        name + "((float)",
      );
    }
  body = body.replace(
    /float aspect\s*=\s*aspect.x\s*\/\s*aspect.y;/g,
    "float aspect = texsize.x/texsize.y;",
  );
  if (raw.includes("rot_f3")) extra += "float3x3 rot_f3;\n";
  body = body
    .replace("modran.yx);", "modran.y);")
    .replace("tex2D(snh,tuv0.y)", "tex2D(snh,tuv0.y).x");
  body = body.replace(
    /3\s*\*\s*q22\s*\/\s*cross/g,
    "3*q22/max(cross,0.000001)",
  );
  let locals = "";
  for (const [, type, name] of header.matchAll(/\b(float[234]?)\s+(\w+);/g)) {
    if (new RegExp("\\bfloat[234]?\\s+" + name + "\\s*=").test(body)) {
      body = body.replace(
        new RegExp("\\b" + name + "\\b", "g"),
        "local_" + name,
      );
      continue;
    }
    if (new RegExp("\\b" + name + "(?:\\.\\w+)?\\s*[+*/-]?=(?!=)").test(body)) {
      locals += type + " local_" + name + "=" + name + ";\n";
      body = body.replace(
        new RegExp("\\b" + name + "\\b", "g"),
        "local_" + name,
      );
    }
  }
  let code =
    header +
    "\n" +
    extra +
    "\n" +
    globals +
    "\nfloat4 main(float2 uv:TEXCOORD0):COLOR0 {float3 ret=0;\n" +
    locals +
    body +
    "\nreturn float4(ret,1);}";
  fs.writeFileSync(tmp + "/f", code);

  run("glslangValidator", [
    "-D",
    "--hlsl-dx9-compatible",
    "-V",
    "--auto-map-bindings",
    "--auto-map-locations",
    "-S",
    "frag",
    "-e",
    "main",
    tmp + "/f",
    "-o",
    tmp + "/s",
  ]);
  let gl = run("spirv-cross", [
    tmp + "/s",
    "--es",
    "--version",
    "300",
    "--glsl-emit-ubo-as-plain-uniforms",
  ])
    .replace(/^#version.*\n/, "")
    .replace("precision mediump float", "precision highp float");
  let m = gl.match(/struct _Global\s*\{([\s\S]*?)\};\s*uniform _Global (\w+);/);
  if (m)
    gl = gl
      .replace(
        m[0],
        m[1]
          .replace(/^    /gm, "uniform ")
          .replace(/uniform highp (float (rad|ang)|vec2 uv_orig);/g, ""),
      )
      .replaceAll(m[2] + ".", "");
  gl =
    "in highp vec2 original;\n" +
    gl.replace(
      /void main\(\)\s*\{/,
      "void main(){\nvec2 uv_orig=original; vec2 polar=(original-.5)*aspect.xy;float rad=length(polar)*2.;float ang=atan(polar.y,polar.x);",
    );
  if (!gl.includes("vec4 aspect;")) gl = "uniform highp vec4 aspect;\n" + gl;
  cache.set(s, gl);
  return gl;
};
