import build from "./preset.cjs";
import { compileModule } from "./eel/src/index.ts";
import utils from "milkdrop-preset-utils";
function split(s) {
  s = s.replace(/\r/g, "");
  return s.includes("[PRESET1_BEGIN]")
    ? Array.from(
        s.matchAll(/\[PRESET\d_BEGIN\]([\s\S]*?)\[PRESET\d_END\]/gi),
        (m) => m[1],
      )
    : [s];
}
export function convert(source, name, original = "", compiled = []) {
  const errors = [],
    stages = new Map();
  split(original).forEach((s, i) => {
    if (!compiled[i]) return;
    let p = utils.splitPreset(s);
    for (let k of ["warp", "comp"])
      if (p[k]) stages.set(p[k].trim(), compiled[i][k]);
  });
  let parts = split(source);
  if (
    !parts.length ||
    parts.length > 2 ||
    parts.some((s) => !s.includes("[preset00]"))
  )
    throw Error("Expected a MilkDrop preset with a [preset00] section.");
  const layers = parts.map((s) =>
    build(
      s,
      name,
      compileModule,
      (code) => {
        let known = stages.get(code.trim());
        if (!known) throw Error("New HLSL requires the offline compiler");
        return known;
      },
      errors,
    ),
  );
  const meta = Object.fromEntries(
    Array.from(source.matchAll(/^(blending_\w+|random_\d)=(.+)/gm), (m) => [
      m[1],
      m[2],
    ]),
  );
  return { layers, meta, errors };
}
