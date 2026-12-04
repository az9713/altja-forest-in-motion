import fs from "node:fs/promises";
const data = JSON.parse(
    await fs.readFile("artifacts/wildlife-v2/native-motion.json", "utf8"),
  ),
  profiles = {};
for (const asset of data.assets) {
  const c = asset.clips.find((c) => c.name === "walk"),
    n = c.samples.length - 1;
  const feet = [];
  for (let k = 0; k < 4; k++) {
    const minimum = Math.min(...c.samples.map((s) => s[k][1]));
    const contact = Array.from(
      { length: n },
      (_, i) =>
        c.samples[i][k][1] < minimum + 0.009 &&
        c.samples[(i + 1) % n][k][2] - c.samples[(i + n - 1) % n][k][2] < 0,
    );
    let start = 0,
      length = 0;
    for (let i = 0; i < n; i++)
      if (contact[i] && !contact[(i + n - 1) % n]) {
        let size = 0;
        while (size < n && contact[(i + size) % n]) size++;
        if (size > length) {
          start = i;
          length = size;
        }
      }
    if (length < 2) throw Error("No native stance interval");
    feet.push({
      start: start / n,
      end: (start + length) / n,
      local: c.samples[start][k].map((v) => +v.toFixed(7)),
      minimum,
    });
  }
  profiles[asset.slug === "roe-deer" ? "deer" : "fox"] = {
    duration: c.duration,
    authorSpeed: asset.slug === "roe-deer" ? 1.2 : 1,
    feet,
  };
}
await fs.writeFile(
  "src/wildlife-v2-contacts.js",
  "// Generated from decoded pinned native walk clips; CC0 tevy. Run node scripts/build-v2-contacts.mjs.\nexport const CONTACT_PROFILES = " +
    JSON.stringify(profiles, null, 2) +
    ";\n",
);
console.log(JSON.stringify(profiles, null, 2));
