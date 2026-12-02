const ICONS = {
  instagram: `
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17.5 6.5h.01" />`,
  tiktok: `
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />`,
  youtube: `
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />`,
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

function renderSites(currentHostname) {
  siteList.innerHTML = "";

  for (const site of SITES) {
    const isCurrentTab = currentHostname.endsWith(site.hostname);

    const item = document.createElement("li");
    item.className = "site";
    item.dataset.site = site.id;
    item.innerHTML = `
      <div class="site-icon">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[site.id]}</svg>
      </div>
      <div class="site-text">
        <div class="site-heading">
          <span class="site-name">${site.name}</span>
          ${isCurrentTab ? '<span class="badge">This tab</span>' : ""}
        </div>
        <p class="site-description">${site.description}</p>
      </div>
      <label class="switch">
        <input type="checkbox" aria-label="Keep ${site.name} playing" />
        <span class="switch-track"></span>
      </label>
    `;

    item.querySelector("input").addEventListener("change", (event) => {
      settings.sites[site.id] = event.target.checked;
      persist();
    });

    siteList.appendChild(item);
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
