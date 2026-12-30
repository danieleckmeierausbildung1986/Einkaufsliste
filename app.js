"use strict";

const STORAGE_KEY = "einkaufsliste.v1";

const CATEGORIES = [
  "Fleisch", "Gemüse", "Milchprodukte", "Brot", "Nudeln & Teigwaren",
  "Soßen", "Getränke", "Backzutaten", "Sonstiges"
];

const DISHES = [
  { id: "burger", name: "Burger" },
  { id: "braten", name: "Schweinebraten" },
  { id: "pflanzerl", name: "Pflanzerl & Kartoffelsalat" },
  { id: "spaetzle", name: "Käsespätzle" },
  { id: "bolognese", name: "Nudeln Bolognese" },
  { id: "ofen", name: "Ofenkartoffeln" },
  { id: "pfann", name: "Pfannkuchen" },
  { id: "biskoff", name: "Biskoff Dessert" }
];

// [Name, Menge, Kategorie, [Gerichte]]
const SEED = [
  ["Burger Buns", "6 Stück", "Brot", ["burger"]],
  ["Hackfleisch Rind", "600 g", "Fleisch", ["burger"]],
  ["Burger-Käsescheiben", "6 Scheiben", "Milchprodukte", ["burger"]],
  ["Bacon", "150 g", "Fleisch", ["burger"]],
  ["Salatblätter", "1 Kopf", "Gemüse", ["burger"]],
  ["Rote Zwiebeln", "2 Stück", "Gemüse", ["burger"]],
  ["Tomaten", "2 Stück", "Gemüse", ["burger"]],

  ["Schweineschulter mit Schwarte", "1,2 kg", "Fleisch", ["braten"]],
  ["Zwiebeln", "5 Stück", "Gemüse", ["braten"]],
  ["Knoblauch", "1 Knolle", "Gemüse", ["braten"]],
  ["Karotten", "2 Stück", "Gemüse", ["braten"]],
  ["Sellerie", "1/2 Knolle", "Gemüse", ["braten"]],
  ["Lauch", "1 Stange", "Gemüse", ["braten"]],
  ["Tomatenmark", "1 Tube", "Sonstiges", ["braten"]],
  ["Dunkles Bier", "0,5 l", "Getränke", ["braten"]],
  ["Knödelbrot", "300 g", "Brot", ["braten"]],
  ["Petersilie", "1 Bund", "Gemüse", ["braten"]],
  ["Kartoffeln", "2,5 kg", "Gemüse", ["braten", "ofen"]],
  ["Sahne-Meerrettich", "1 Glas", "Soßen", ["braten"]],

  ["Gehacktes gemischt", "1,1 kg", "Fleisch", ["pflanzerl", "bolognese"]],
  ["Altbackene Brötchen", "2 Stück", "Brot", ["pflanzerl"]],
  ["Semmelbrösel", "1 Packung", "Sonstiges", ["pflanzerl"]],
  ["Gemüsebrühe", "250 ml", "Sonstiges", ["pflanzerl"]],
  ["Essig", "1 Flasche", "Sonstiges", ["pflanzerl"]],
  ["Öl neutral", "1 Flasche", "Sonstiges", ["pflanzerl"]],
  ["Schnittlauch", "1 Bund", "Gemüse", ["pflanzerl", "ofen"]],

  ["Spätzle", "600 g", "Nudeln & Teigwaren", ["spaetzle"]],
  ["Bergkäse gerieben", "300 g", "Milchprodukte", ["spaetzle", "bolognese"]],
  ["Röstzwiebeln fertig", "1 Packung", "Sonstiges", ["spaetzle"]],
  ["Butter", "170 g", "Milchprodukte", ["spaetzle", "biskoff"]],

  ["Quark für Kräuterquark", "500 g", "Milchprodukte", ["ofen"]],

  ["Mehl", "300 g", "Backzutaten", ["pfann"]],
  ["Eier", "4 Stück", "Sonstiges", ["pfann"]],
  ["Milch", "740 ml", "Milchprodukte", ["pfann", "biskoff"]],

  ["Karamellkekse (Lotus)", "200 g + Menge für die Creme", "Backzutaten", ["biskoff"]],
  ["Gezuckerte Kondensmilch", "360 g", "Milchprodukte", ["biskoff"]],
  ["Mascarpone", "500 g", "Milchprodukte", ["biskoff"]],
  ["Sahne", "400 ml", "Milchprodukte", ["biskoff"]],
  ["Puderzucker", "80 g", "Backzutaten", ["biskoff"]],
  ["Vanillezucker", "1 Prise", "Backzutaten", ["biskoff"]]
];

let seq = 0;
function newId() {
  return Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);
}

function seedItems() {
  return SEED.map(([name, qty, cat, dishes]) => ({
    id: newId(), name, qty, cat, done: false, dishes: [...dishes]
  }));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data;
    }
  } catch (e) { /* kaputte Daten -> Startzustand */ }
  return seedItems();
}

let items = load();
let activeTab = "all";
let editingId = null;

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); syncChanged(); } catch (e) { /* Speicher voll/gesperrt */ }
}

const $ = (id) => document.getElementById(id);
const dishName = (id) => (DISHES.find((d) => d.id === id) || {}).name || id;

function el(tag, props = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of children) n.append(c);
  return n;
}

function visibleItems() {
  return activeTab === "all" ? items : items.filter((i) => i.dishes.includes(activeTab));
}

function render() {
  const recipes = activeTab === "recipes";
  renderTabs();
  for (const id of ["progress-text", "bar", "share", "share-status", "clear-done", "reset", "add", "sync-setup", "sync-status"]) $(id).hidden = recipes;
  if (recipes) renderRecipes();
  else { renderProgress(); renderList(); }
}

/* ---------- Rezepte ---------- */
// Zutaten eines Gerichts wieder auf "offen" setzen, gelöschte Startartikel neu anlegen
function addDishToList(dishId) {
  for (const s of seedItems().filter((i) => i.dishes.includes(dishId))) {
    if (!items.some((i) => i.name === s.name)) items.push(s);
  }
  for (const i of items) if (i.dishes.includes(dishId)) i.done = false;
  save();
  activeTab = dishId;
  render();
  window.scrollTo({ top: 0 });
}

function renderRecipes() {
  const root = $("list");
  root.replaceChildren();
  for (const d of DISHES) {
    const r = RECIPES[d.id];
    if (!r) continue;
    root.append(el("details", { class: "recipe" },
      el("summary", {}, el("span", { text: d.name }), el("small", { text: r.time })),
      el("h3", { text: `Zutaten (${r.servings || "ca. 4 Personen"})` }),
      el("ul", {}, ...r.ingredients.map((t) => el("li", { text: t }))),
      el("p", { class: "extra", text: "Nicht auf der Einkaufsliste: " + r.extra }),
      el("h3", { text: "Zubereitung" }),
      el("ol", {}, ...r.steps.map((t) => el("li", { text: t }))),
      el("button", { class: "btn primary", type: "button", text: "Zutaten auf die Liste setzen", onclick: () => addDishToList(d.id) })
    ));
  }
}

function renderTabs() {
  const nav = $("tabs");
  nav.replaceChildren();
  const mk = (id, label, count) => {
    const b = el("button", {
      class: "tab", type: "button", role: "tab",
      "aria-selected": String(activeTab === id),
      onclick: () => { activeTab = id; render(); window.scrollTo({ top: 0 }); }
    }, label, el("small", { text: String(count) }));
    nav.append(b);
  };
  mk("all", "Gesamt", items.length);
  mk("recipes", "Rezepte", DISHES.length);
  for (const d of DISHES) mk(d.id, d.name, items.filter((i) => i.dishes.includes(d.id)).length);
  const sel = nav.querySelector('[aria-selected="true"]');
  if (sel) sel.scrollIntoView({ inline: "center", block: "nearest" });
}

function renderProgress() {
  const list = visibleItems();
  const done = list.filter((i) => i.done).length;
  $("progress-text").textContent = `${done} von ${list.length} erledigt`;
  const pct = list.length ? Math.round((done / list.length) * 100) : 0;
  $("bar-fill").style.width = pct + "%";
  $("bar").setAttribute("aria-valuenow", String(pct));
  $("clear-done").disabled = !items.some((i) => i.done);
}

function renderList() {
  const root = $("list");
  root.replaceChildren();
  const list = visibleItems();
  if (!list.length) {
    root.append(el("p", { class: "empty", text: "Keine Artikel. Mit + einen hinzufügen." }));
    return;
  }
  const cats = [...CATEGORIES, ...new Set(list.map((i) => i.cat).filter((c) => !CATEGORIES.includes(c)))];
  for (const cat of cats) {
    const inCat = list.filter((i) => i.cat === cat);
    if (!inCat.length) continue;
    const group = el("section", { class: "group" }, el("h2", { text: cat }));
    for (const it of inCat) group.append(itemRow(it));
    root.append(group);
  }
}

function itemRow(it) {
  const cb = el("input", { type: "checkbox" });
  cb.checked = it.done;
  cb.addEventListener("change", () => {
    it.done = cb.checked;
    save();
    render();
  });
  const meta = [it.qty, activeTab === "all" && it.dishes.length ? it.dishes.map(dishName).join(", ") : ""]
    .filter(Boolean).join(" · ");
  const txt = el("span", { class: "txt" }, el("span", { class: "name", text: it.name }));
  if (meta) txt.append(el("span", { class: "meta", text: meta }));
  return el("div", { class: "item" + (it.done ? " done" : "") },
    el("label", {}, cb, txt),
    el("button", { class: "edit", type: "button", "aria-label": `${it.name} bearbeiten`, text: "✎", onclick: () => openEdit(it.id) })
  );
}

/* ---------- Dialog ---------- */
const dlg = $("dlg");

function buildFormOptions() {
  $("f-cat").replaceChildren(...CATEGORIES.map((c) => el("option", { value: c, text: c })));
  $("f-dishes").replaceChildren(...DISHES.map((d) => {
    const cb = el("input", { type: "checkbox", value: d.id });
    return el("label", { class: "chip" }, cb, el("span", { text: d.name }));
  }));
}

function openEdit(id) {
  editingId = id;
  const it = id ? items.find((i) => i.id === id) : null;
  $("dlg-title").textContent = it ? "Artikel bearbeiten" : "Neuer Artikel";
  $("f-name").value = it ? it.name : "";
  $("f-qty").value = it ? it.qty : "";
  const catSel = $("f-cat");
  if (it && !CATEGORIES.includes(it.cat)) catSel.append(el("option", { value: it.cat, text: it.cat }));
  catSel.value = it ? it.cat : "Sonstiges";
  const preset = it ? it.dishes : (activeTab !== "all" ? [activeTab] : []);
  for (const cb of $("f-dishes").querySelectorAll("input")) cb.checked = preset.includes(cb.value);
  $("f-del").style.display = it ? "" : "none";
  dlg.showModal();
  if (!it) $("f-name").focus();
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("f-name").value.trim();
  if (!name) return;
  const data = {
    name,
    qty: $("f-qty").value.trim(),
    cat: $("f-cat").value,
    dishes: [...$("f-dishes").querySelectorAll("input:checked")].map((c) => c.value)
  };
  if (editingId) Object.assign(items.find((i) => i.id === editingId), data);
  else items.push({ id: newId(), done: false, ...data });
  save();
  dlg.close();
  render();
});

$("f-cancel").addEventListener("click", () => dlg.close());
$("f-del").addEventListener("click", async () => {
  const it = items.find((i) => i.id === editingId);
  if (!it) return;
  dlg.close();
  if (await ask(`„${it.name}“ löschen?`)) {
    items = items.filter((i) => i.id !== editingId);
    save();
    render();
  }
});
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
$("add").addEventListener("click", () => openEdit(null));

/* ---------- Bestätigen ---------- */
function ask(text) {
  const c = $("confirm");
  $("confirm-text").textContent = text;
  return new Promise((resolve) => {
    c.addEventListener("close", () => resolve(c.returnValue === "yes"), { once: true });
    c.returnValue = "no";
    c.showModal();
  });
}

/* ---------- Teilen ---------- */
// Text der gerade sichtbaren Liste (Gesamt oder ein Gericht)
function shareText() {
  const list = visibleItems();
  const line = (i) => `- ${i.name}${i.qty ? ` (${i.qty})` : ""}`;
  const open = list.filter((i) => !i.done);
  const done = list.filter((i) => i.done);
  const title = activeTab === "all" ? "Einkaufsliste" : `Einkaufsliste: ${dishName(activeTab)}`;
  return [
    title,
    `\nOffen (${open.length}):`, ...open.map(line),
    `\nErledigt (${done.length}):`, ...done.map(line)
  ].join("\n");
}

$("share").addEventListener("click", async () => {
  const status = $("share-status");
  const text = shareText();
  status.textContent = "";
  try {
    if (navigator.share) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
      status.textContent = "Liste kopiert";
    }
  } catch (e) {
    if (e.name !== "AbortError") status.textContent = "Teilen hat nicht geklappt";
  }
});

$("clear-done").addEventListener("click", async () => {
  const n = items.filter((i) => i.done).length;
  if (!n) return;
  if (await ask(`${n} erledigte Artikel endgültig löschen?`)) {
    items = items.filter((i) => !i.done);
    save();
    render();
  }
});

$("reset").addEventListener("click", async () => {
  if (await ask("Alle Änderungen verwerfen und die Startdaten wiederherstellen?")) {
    items = seedItems();
    save();
    render();
  }
});

// Änderungen aus einem anderen Tab/Fenster übernehmen
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) { items = load(); render(); }
});

// Einmalig: Biskoff Dessert in eine schon gespeicherte Liste übernehmen
function addBiskoffOnce() {
  if (localStorage.getItem("einkaufsliste.biskoff")) return;
  for (const s of seedItems().filter((i) => i.dishes.includes("biskoff"))) {
    const hit = items.find((i) => i.name.toLowerCase() === s.name.toLowerCase());
    if (hit) {
      hit.qty = s.qty;
      hit.done = false;
      if (!hit.dishes.includes("biskoff")) hit.dishes.push("biskoff");
    } else {
      items.push(s);
    }
  }
  save();
  localStorage.setItem("einkaufsliste.biskoff", "1");
}

buildFormOptions();
addBiskoffOnce();
render();
setupSync();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
