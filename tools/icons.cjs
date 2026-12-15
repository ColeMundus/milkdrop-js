const fs = require("fs");
let icons = {};
for (let id of "eye-off layout-grid expand audio-lines chevron-down maximize minimize sliders-horizontal library list-music shuffle heart pause play skip-forward skip-back layers x search mic monitor-speaker music upload check timer download lock lock-open camera wand-sparkles palette audio-waveform keyboard circle-alert plus arrow-left".split(
  " ",
)) {
  icons[id] = fs
    .readFileSync("node_modules/lucide-static/icons/" + id + ".svg", "utf8")
    .split("<svg")[1];
}
fs.writeFileSync(
  "public/src/icons.js",
  "export default " + JSON.stringify(icons),
);
