// Run with: node scripts/check-manifest.js
// Makes sure every site in src/shared/sites.js is also listed in manifest.json.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const source = fs.readFileSync(path.join(root, "src/shared/sites.js"), "utf8");
const { UneaverSites } = vm.runInNewContext(`${source}; ({ UneaverSites })`);

const wanted = UneaverSites.list.flatMap((site) =>
  site.hosts.map((host) => `*://*.${host}/*`)
);
const unique = [...new Set(wanted)];

const places = {
  host_permissions: manifest.host_permissions,
  ...Object.fromEntries(
    manifest.content_scripts.map((script, i) => [`content_scripts[${i}].matches`, script.matches])
  ),
};

let missing = 0;
for (const [place, patterns] of Object.entries(places)) {
  for (const pattern of unique) {
    if (!patterns.includes(pattern)) {
      console.log(`${place} is missing ${pattern}`);
      missing += 1;
    }
  }
}

console.log(missing === 0 ? "manifest covers every site" : `${missing} missing`);
process.exit(missing === 0 ? 0 : 1);
