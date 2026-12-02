const ICONS = {
  instagram: [
    ["rect", { x: 3, y: 3, width: 18, height: 18, rx: 5 }],
    ["circle", { cx: 12, cy: 12, r: 4 }],
    ["path", { d: "M17.5 6.5h.01" }],
  ],
  tiktok: [
    ["path", { d: "M9 18V5l12-2v13" }],
    ["circle", { cx: 6, cy: 18, r: 3 }],
    ["circle", { cx: 18, cy: 16, r: 3 }],
  ],
  youtube: [
    ["path", { d: "M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" }],
    ["path", { d: "m10 15 5-3-5-3z" }],
  ],
};

// adding a site? see "Adding a platform" in the README
const SITES = [
  {
    id: "instagram",
    name: "Instagram Reels",
    description: "Reels keep playing in the background",
    hostname: "instagram.com",
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "Videos keep playing in the background",
    hostname: "tiktok.com",
  },
  {
    id: "youtube",
    name: "YouTube Shorts",
    description: "Shorts keep playing in the background",
    hostname: "youtube.com",
  },
];

const masterToggle = document.getElementById("master-toggle");
const siteList = document.getElementById("site-list");
const statusText = document.getElementById("status");
const versionText = document.getElementById("version");

let settings = UneaverSettings.DEFAULTS;

async function init() {
  versionText.textContent = `v${chrome.runtime.getManifest().version}`;

  settings = await UneaverSettings.load();
  const currentHostname = await getCurrentHostname();

  renderSites(currentHostname);
  render();

  masterToggle.addEventListener("change", () => {
    settings.enabled = masterToggle.checked;
    persist();
  });
}

async function getCurrentHostname() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return new URL(tab.url).hostname;
  } catch {
    return "";
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createIcon(shapes) {
  const svgNs = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");

  for (const [tag, attributes] of shapes) {
    const shape = document.createElementNS(svgNs, tag);
    for (const [name, value] of Object.entries(attributes)) {
      shape.setAttribute(name, value);
    }
    svg.appendChild(shape);
  }
  return svg;
}

function createSiteRow(site, isCurrentTab) {
  const item = element("li", "site");
  item.dataset.site = site.id;

  const icon = element("div", "site-icon");
  icon.appendChild(createIcon(ICONS[site.id]));

  const heading = element("div", "site-heading");
  heading.appendChild(element("span", "site-name", site.name));
  if (isCurrentTab) heading.appendChild(element("span", "badge", "This tab"));

  const text = element("div", "site-text");
  text.appendChild(heading);
  text.appendChild(element("p", "site-description", site.description));

  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("aria-label", `Keep ${site.name} playing`);
  input.addEventListener("change", () => {
    settings.sites[site.id] = input.checked;
    persist();
  });

  const toggle = element("label", "switch");
  toggle.appendChild(input);
  toggle.appendChild(element("span", "switch-track"));

  item.append(icon, text, toggle);
  return item;
}

function renderSites(currentHostname) {
  siteList.replaceChildren();

  for (const site of SITES) {
    const isCurrentTab = currentHostname.endsWith(site.hostname);
    siteList.appendChild(createSiteRow(site, isCurrentTab));
  }
}

function render() {
  masterToggle.checked = settings.enabled;
  siteList.classList.toggle("is-disabled", !settings.enabled);

  for (const item of siteList.children) {
    const input = item.querySelector("input");
    const isOn = settings.sites[item.dataset.site];

    input.checked = isOn;
    input.disabled = !settings.enabled;
    item.classList.toggle("is-off", !isOn);
  }

  statusText.textContent = describeStatus();
}

function describeStatus() {
  if (!settings.enabled) return "Paused. Videos pause as usual.";

  const count = Object.values(settings.sites).filter(Boolean).length;
  if (count === 0) return "On, but no platforms selected";
  if (count === 1) return "Active on 1 platform";
  return `Active on ${count} platforms`;
}

function persist() {
  render();
  UneaverSettings.save(settings);
}

init();
