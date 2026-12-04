const DESTINATIONS = [
  { id: "morsa", name: "MORSA", category: "SPECIALIST SUPPLY", description: "Specialist capability. Carefully sourced.", card: "morsa-card", symbol: "M" },
  { id: "scorpion", name: "Scorpion", category: "AUTOMOTIVE", description: "Purposeful design. Pure performance.", card: "scorpion-card", symbol: "S" }
];
const STORAGE_KEY = "eyefind:dashboard:saved:v1";
const ICONS = {
  grid: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.5"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 5.2c0-.94.76-1.7 1.7-1.7h6.6c.94 0 1.7.76 1.7 1.7v15.1l-5-3.25-5 3.25V5.2Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 4.1 4.1"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12h14m-6-6 6 6-6 6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 2 1.8 7.2L21 12l-7.2 1.8L12 21l-1.8-7.2L3 12l7.2-2.8L12 2Z"/></svg>'
};
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
let saved = readSaved();
let toastTimer;

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter(id => DESTINATIONS.some(item => item.id === id)) : [];
  } catch { return []; }
}
function persistSaved() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch {}
}
function hydrateIcons(scope = document) {
  $$("[data-icon]", scope).forEach(node => {
    const icon = ICONS[node.dataset.icon];
    if (icon) node.innerHTML = icon;
  });
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}
function updateSavedUI() {
  $("#saved-nav-count").textContent = String(saved.length).padStart(2, "0");
  $("#saved-total").textContent = String(saved.length).padStart(2, "0");
  $("#mobile-saved-count").textContent = saved.length;
  $$("[data-save]").forEach(button => {
    const active = saved.includes(button.dataset.save);
    button.classList.toggle("is-saved", active);
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", (active ? "Remove " : "Save ") + (button.dataset.save === "morsa" ? "MORSA" : "Scorpion"));
  });
  const summary = $("#saved-summary-content");
  if (saved.length) {
    summary.classList.add("has-saved");
    summary.innerHTML = '<span class="saved-mini-mark">' + saved.map(id => id === "morsa" ? "M" : "S").join("") + '</span><div><strong>' + saved.length + (saved.length === 1 ? " destination saved" : " destinations saved") + '</strong><span>' + saved.map(id => DESTINATIONS.find(item => item.id === id).name).join(" · ") + '</span></div><button class="icon-button" data-go="saved" aria-label="View saved destinations"><span data-icon="arrow"></span></button>';
    hydrateIcons(summary);
  } else {
    summary.classList.remove("has-saved");
    summary.innerHTML = '<span class="empty-symbol" data-icon="bookmark"></span><div><strong>Your shortlist starts here.</strong><span>Save a destination to keep it close.</span></div><button class="icon-button" data-go="destinations" aria-label="Browse destinations"><span data-icon="arrow"></span></button>';
    hydrateIcons(summary);
  }
  const savedGrid = $("#saved-destinations");
  savedGrid.innerHTML = saved.map(id => destinationCard(id)).join("");
  $("#saved-page-empty").hidden = saved.length > 0;
  $("#saved-page-empty").style.display = saved.length ? "none" : "flex";
  hydrateIcons(savedGrid);
}
function destinationCard(id) {
  const item = DESTINATIONS.find(entry => entry.id === id);
  return '<article class="destination-card ' + item.card + '" data-searchable="' + escapeHTML(item.name + " " + item.category + " " + item.description) + '">' +
    '<div class="card-topline"><span class="destination-symbol ' + (id === "morsa" ? "morsa-symbol" : "scorpion-symbol") + '">' + item.symbol + '</span><button class="save-button is-saved" data-save="' + id + '" aria-label="Remove ' + escapeHTML(item.name) + ' from saved" aria-pressed="true"><span data-icon="bookmark"></span></button></div>' +
    '<div class="card-meta"><span class="meta-dot"></span> ' + item.category + '</div><h3>' + escapeHTML(item.name) + '</h3><p>' + escapeHTML(item.description) + '</p>' +
    '<button class="card-link" data-open="' + id + '">Open destination <span data-icon="arrow"></span></button><span class="card-index">' + (id === "morsa" ? "01" : "02") + '</span></article>';
}
function setView(view) {
  if (!["overview", "destinations", "saved"].includes(view)) view = "overview";
  $$("[data-panel]").forEach(panel => panel.classList.toggle("is-visible", panel.dataset.panel === view));
  $$("[data-view]").forEach(link => link.classList.toggle("is-active", link.dataset.view === view));
  $("#breadcrumb-current").textContent = view.charAt(0).toUpperCase() + view.slice(1);
  history.replaceState(null, "", "#" + view);
  $("#global-search").value = "";
  filterDestinations("");
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function filterDestinations(query) {
  const normalized = query.trim().toLowerCase();
  let visible = 0;
  $$(".destination-grid-page .destination-card").forEach(card => {
    const match = (card.dataset.searchable || "").toLowerCase().includes(normalized);
    card.hidden = !match;
    if (match) visible++;
  });
  const activePanel = $(".view-panel.is-visible");
  if (activePanel?.dataset.panel === "destinations") $("#no-results").hidden = visible !== 0;
}
function toggleSaved(id) {
  if (saved.includes(id)) {
    saved = saved.filter(value => value !== id);
    showToast("Removed from your saved destinations");
  } else {
    saved.push(id);
    showToast("Added to your saved destinations");
  }
  persistSaved();
  updateSavedUI();
}
function openDestination(id) {
  const destination = DESTINATIONS.find(item => item.id === id);
  if (!destination) return;
  showToast(destination.name + " destination selected");
}
function handleClick(event) {
  const saveButton = event.target.closest("[data-save]");
  if (saveButton) { toggleSaved(saveButton.dataset.save); return; }
  const viewButton = event.target.closest("[data-go]");
  if (viewButton) { setView(viewButton.dataset.go); return; }
  const navLink = event.target.closest("[data-view]");
  if (navLink) { event.preventDefault(); setView(navLink.dataset.view); return; }
  const openButton = event.target.closest("[data-open]");
  if (openButton) { openDestination(openButton.dataset.open); return; }
  if (event.target.closest("#profile-button")) showToast("Personal workspace");
}
document.addEventListener("click", handleClick);
$("#global-search").addEventListener("input", event => {
  const query = event.target.value;
  if ($(".view-panel.is-visible")?.dataset.panel !== "destinations") setView("destinations");
  $("#global-search").value = query;
  filterDestinations(query);
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault(); $("#global-search").focus();
  }
  if (event.key === "Escape") { $("#global-search").blur(); $("#global-search").value = ""; filterDestinations(""); }
});
window.addEventListener("hashchange", () => setView(location.hash.slice(1)));
hydrateIcons();
updateSavedUI();
const initialView = location.hash.replace("#", "");
if (["overview", "destinations", "saved"].includes(initialView)) setView(initialView);
else history.replaceState(null, "", "#overview");
