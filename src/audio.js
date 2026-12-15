export class AudioInput {
  constructor() {
    this.left = new Float32Array(512);
    this.right = new Float32Array(512);
    this.spectrum = new Float32Array(512);
    this.bands = [0.18, 0.12, 0.07];
    this.smooth = [1, 1, 1];
    this.label = "Demo signal";
  }
  stop() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.player?.pause();
    if (this.url) URL.revokeObjectURL(this.url);
    this.source?.disconnect();
    this.source = null;
    this.player = null;
    this.label = "Demo signal";
  }
  async start(type, file) {
    if (type === "demo") {
      this.stop();
      return;
    }
    const ctx = (this.ctx ??= new AudioContext());
    await ctx.resume();
    let stream;
    if (type === "mic")
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    if (type === "tab") {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      if (!stream.getAudioTracks().length) {
        stream.getTracks().forEach((t) => t.stop());
        throw Error("Select a tab and enable “Share tab audio”.");
      }
    }
    this.stop();
    if (file) {
      this.player = new Audio((this.url = URL.createObjectURL(file)));
      this.player.loop = true;
      this.source = ctx.createMediaElementSource(this.player);
      this.source.connect(ctx.destination);
      this.label = file.name;
      await this.player.play();
    } else {
      this.stream = stream;
      this.source = ctx.createMediaStreamSource(stream);
      this.label = type === "mic" ? "Microphone" : "Tab audio";
      for (let t of stream.getTracks())
        t.onended = () => {
          if (this.stream === stream) {
            this.stop();
            this.onend?.();
          }
        };
    }
    let split = ctx.createChannelSplitter(2);
    this.source.connect(split);
    this.nodes = [0, 1].map((i) => {
      let n = ctx.createAnalyser();
      n.fftSize = 1024;
      n.smoothingTimeConstant = 0.55;
      split.connect(n, i);
      return n;
    });
  }
  sample(t, gain) {
    let { left: l, right: r, spectrum: s } = this;
    let bands;
    if (!this.source) {
      let pulse = Math.exp(-6 * ((t * 1.84) % 1)),
        snare = Math.exp(-8 * ((t * 0.92 + 0.5) % 1));
      bands = [
        0.12 + 0.22 * pulse,
        0.1 + 0.06 * Math.sin(t * 3) + 0.09 * snare,
        0.065 + 0.04 * Math.cos(t * 5) + 0.1 * snare,
      ];
      for (let i = 0; i < 512; i++) {
        let x = i * 0.038 + t * 3;
        l[i] =
          (0.26 + pulse * 0.4) * Math.sin(x) +
          0.12 * Math.cos(3.1 * x + t) +
          0.08 * Math.sin(x * 9 - t);
        r[i] =
          0.32 * Math.cos(x * 1.5 + t) +
          0.17 * Math.sin(2 * x - t) +
          0.12 * snare * Math.sin(10 * x);
        s[i] =
          (0.5 + 0.4 * Math.sin(t * 5 + i * 0.09) + pulse * 0.4) *
          Math.exp(-i / 110);
      }
    } else {
      let [a, b] = this.nodes;
      a.getFloatTimeDomainData(l);
      b.getFloatTimeDomainData(r);
      a.getFloatFrequencyData(s);
      if (!r.some((x) => x)) r.set(l);
      for (let i = 0; i < 512; i++) s[i] = Math.max(0, 1 + s[i] / 88);
      bands = [
        [1, 6],
        [6, 48],
        [48, 256],
      ].map(
        ([lo, hi]) => s.subarray(lo, hi).reduce((x, y) => x + y, 0) / (hi - lo),
      );
    }
    const env = {};
    ["bass", "mid", "treb"].forEach((k, i) => {
      this.bands[i] = 0.985 * this.bands[i] + 0.015 * bands[i];
      env[k] = Math.min(5, (gain * bands[i]) / Math.max(0.025, this.bands[i]));
      env[k + "_att"] = this.smooth[i] = 0.86 * this.smooth[i] + 0.14 * env[k];
    });
    env.vol = (env.bass + env.mid + env.treb) / 3;
    env.vol_att = this.smooth.reduce((a, b) => a + b) / 3;
    return env;
  }
}
