"use strict";

// Sichert den Stand als stand.json in ein privates GitHub-Repo und holt neue Artikel aus neu.json.
const SYNC_URL = "https://api.github.com/repos/danieleckmeierausbildung1986/Einkaufsliste-Stand/contents/stand.json";
const TOKEN_KEY = "einkaufsliste.token";
const DIRTY_KEY = "einkaufsliste.dirty";

let syncTimer = null;
let syncRunning = false;

const syncToken = () => localStorage.getItem(TOKEN_KEY) || "";

function syncStatus(text) {
  document.getElementById("sync-status").textContent = text;
}

// Wird bei jeder Änderung aufgerufen
function syncChanged() {
  localStorage.setItem(DIRTY_KEY, String(Date.now()));
  scheduleSync(2000);
}

function scheduleSync(delay) {
  if (!syncToken()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, delay);
}

function syncPayload() {
  const slim = (i) => ({ name: i.name, menge: i.qty, gerichte: i.dishes.map(dishName) });
  return JSON.stringify({
    gesichert: new Date().toISOString(),
    offen: items.filter((i) => !i.done).map(slim),
    erledigt: items.filter((i) => i.done).map(slim)
  }, null, 2);
}

function toBase64(text) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)));
}

async function syncNow() {
  const token = syncToken();
  const dirty = localStorage.getItem(DIRTY_KEY);
  if (!token || !dirty) return;
  if (syncRunning) return scheduleSync(2000);
  syncRunning = true;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" };
  try {
    const cur = await fetch(SYNC_URL, { headers, cache: "no-store" });
    if (!cur.ok && cur.status !== 404) throw new Error(String(cur.status));
    const sha = cur.ok ? (await cur.json()).sha : undefined;
    const res = await fetch(SYNC_URL, {
      method: "PUT",
      headers,
      body: JSON.stringify({ message: "Stand", content: toBase64(syncPayload()), sha })
    });
    if (!res.ok) throw new Error(String(res.status));
    // Nur als erledigt markieren, wenn währenddessen nichts Neues kam
    if (localStorage.getItem(DIRTY_KEY) === dirty) localStorage.removeItem(DIRTY_KEY);
    else scheduleSync(2000);
    syncStatus("Gesichert um " + new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
  } catch (e) {
    const msg = {
      "401": "Schlüssel ungültig oder abgelaufen",
      "403": "Schlüssel hat kein Schreibrecht",
      "404": "Repo nicht gefunden oder Schlüssel nicht dafür freigegeben"
    }[e.message];
    syncStatus("Nicht gesichert: " + (msg || "wird später erneut versucht"));
    if (!msg) scheduleSync(30000);
  } finally {
    syncRunning = false;
  }
}

const INBOX_URL = SYNC_URL.replace("stand.json", "neu.json");
const APPLIED_KEY = "einkaufsliste.applied";
let pulling = false;

// Jeder Eintrag in neu.json wird genau einmal übernommen (Merkliste über die id)
async function pullInbox() {
  const token = syncToken();
  if (!token || pulling) return;
  pulling = true;
  try {
    const res = await fetch(INBOX_URL, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw+json" },
      cache: "no-store"
    });
    if (!res.ok) return; // 404 = noch nichts da
    const applied = new Set(JSON.parse(localStorage.getItem(APPLIED_KEY) || "[]"));
    const fresh = (await res.json()).filter((e) => e && e.id && e.name && !applied.has(e.id));
    if (!fresh.length) return;
    for (const e of fresh) {
      const hit = items.find((i) => i.name.toLowerCase() === e.name.toLowerCase());
      if (hit) {
        hit.done = false;
        if (e.menge) hit.qty = e.menge;
      } else {
        items.push({ id: newId(), name: e.name, qty: e.menge || "", cat: e.kategorie || "Sonstiges", done: false, dishes: [] });
      }
      applied.add(e.id);
    }
    save();
    localStorage.setItem(APPLIED_KEY, JSON.stringify([...applied]));
    render();
    syncStatus(`${fresh.length} neue Artikel übernommen`);
  } catch (e) { /* offline: beim nächsten Mal */ } finally {
    pulling = false;
  }
}

function setupSync() {
  const dlg = document.getElementById("sync-dlg");
  const input = document.getElementById("sync-token");
  document.getElementById("sync-setup").addEventListener("click", () => {
    input.value = "";
    document.getElementById("sync-off").hidden = !syncToken();
    dlg.showModal();
  });
  document.getElementById("sync-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const token = input.value.trim();
    if (!token) return;
    localStorage.setItem(TOKEN_KEY, token);
    input.value = "";
    dlg.close();
    syncStatus("Sichere …");
    syncChanged();
    pullInbox();
  });
  document.getElementById("sync-cancel").addEventListener("click", () => dlg.close());
  document.getElementById("sync-off").addEventListener("click", () => {
    localStorage.removeItem(TOKEN_KEY);
    clearTimeout(syncTimer);
    dlg.close();
    syncStatus("");
  });
  window.addEventListener("online", () => { pullInbox(); scheduleSync(500); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { pullInbox(); scheduleSync(500); } });
  pullInbox();
  scheduleSync(500);
}
