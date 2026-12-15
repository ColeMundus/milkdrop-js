// tools/eel/src/shims.ts
var EPSILON = 0.00001;
var shims = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  atan2: Math.atan2,
  rand: (a) => Math.random() * a,
  randint: (a) => Math.floor(Math.random() * a),
  pow: Math.pow,
  log: Math.log,
  log10: Math.log10,
  exp: Math.exp,
  sigmoid: function(x, y) {
    const t = 1 + Math.exp(-x * y);
    return Math.abs(t) > EPSILON ? 1 / t : 0;
  },
  fmod: (a, b) => b === 0 ? 0 : a % b,
  invsqrt: (a) => a <= 0 ? 0 : 1 / Math.sqrt(a),
  smoothstep: function(e0, e1, v) {
    if (e0 === e1) {
      return v < e0 ? 0 : 1;
    }
    const t = Math.min(Math.max((v - e0) / (e1 - e0), 0), 1);
    return t * t * (3 - 2 * t);
  }
};
var shims_default = shims;
export {
  shims_default as shims
};
