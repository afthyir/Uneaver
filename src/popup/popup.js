const masterToggle = document.getElementById("master-toggle");
const siteCard = document.getElementById("site-card");
const siteList = document.getElementById("site-list");
const morePanel = document.getElementById("more-panel");
const moreList = document.getElementById("more-list");
const moreToggle = document.getElementById("more-toggle");
const moreLabel = document.getElementById("more-label");
const statusText = document.getElementById("status");
const versionText = document.getElementById("version");

let settings = UneaverSettings.DEFAULTS;
let moreHint = "Show more";

async function init() {
  versionText.textContent = `v${chrome.runtime.getManifest().version}`;

  settings = await UneaverSettings.load();
  const currentSite = await getCurrentSite();

  renderSites(currentSite);
  render();

  masterToggle.addEventListener("change", () => {
    settings.enabled = masterToggle.checked;
    persist();
  });
  moreToggle.addEventListener("click", () => setMoreOpen(!isMoreOpen()));
}

async function getCurrentSite() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const { hostname, pathname } = new URL(tab.url);
    return UneaverSites.find(hostname, pathname);
  } catch {
    return undefined;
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

function createSiteRow(site, { isCurrentTab = false, enterAt = null } = {}) {
  const item = element("li", "site");
  item.dataset.site = site.id;

  if (enterAt !== null) {
    item.classList.add("is-entering");
    item.style.setProperty("--i", enterAt);
  }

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

// The main list holds the primary sites. If you are on a site from "Show more",
// it joins the top of the main list so you do not have to dig for it.
function renderSites(currentSite) {
  const promoted = currentSite && !currentSite.primary ? [currentSite] : [];
  const visible = [...promoted, ...UneaverSites.list.filter((site) => site.primary)];
  const hidden = UneaverSites.list.filter(
    (site) => !site.primary && site !== currentSite
  );

  siteList.replaceChildren(
    ...visible.map((site, index) =>
      createSiteRow(site, { isCurrentTab: site === currentSite, enterAt: index })
    )
  );
  moreList.replaceChildren(...hidden.map((site) => createSiteRow(site)));

  moreToggle.hidden = hidden.length === 0;
  moreHint = describeMore(hidden);
  setMoreOpen(false);
}

function describeMore(hidden) {
  const MAX_LENGTH = 36;
  const label = (names) => {
    const rest = hidden.length - names.length;
    const tail = rest > 0 ? ` and ${rest} more` : "";
    return `Show more (${names.join(", ")}${tail})`;
  };

  const names = [];
  for (const site of hidden) {
    const next = [...names, site.name];
    if (names.length > 0 && label(next).length > MAX_LENGTH) break;
    names.push(site.name);
  }
  return label(names);
}

function isMoreOpen() {
  return moreToggle.getAttribute("aria-expanded") === "true";
}

function setMoreOpen(open) {
  moreToggle.setAttribute("aria-expanded", String(open));
  morePanel.classList.toggle("is-open", open);
  morePanel.inert = !open;
  moreLabel.textContent = open ? "Show less" : moreHint;
}

function render() {
  masterToggle.checked = settings.enabled;
  siteCard.classList.toggle("is-disabled", !settings.enabled);

  for (const item of document.querySelectorAll(".site[data-site]")) {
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

  const count = UneaverSites.list.filter((site) => settings.sites[site.id]).length;
  if (count === 0) return "On, but no platforms selected";
  if (count === 1) return "Active on 1 platform";
  return `Active on ${count} platforms`;
}

function persist() {
  render();
  UneaverSettings.save(settings);
}

init();
