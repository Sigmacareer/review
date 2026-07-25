/* ==========================================================================
   SIGMA CAREER ACADEMY — REVIEW APP
   Vanilla JS — no framework, no backend. Everything persists in LocalStorage.
   ========================================================================== */

/* ---------------------------------------------------------------------- */
/* 1. DEFAULT DATA                                                        */
/* ---------------------------------------------------------------------- */
const DEFAULT_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJx1j49iYSwDsRQAF1yFG5fyc";

const DEFAULT_REVIEWS = [
  { id: "r1",  category: "tricks",      text: "The running and drill techniques taught here made a real difference — small posture corrections I'd never have found on my own. My timing improved within a few weeks of focused practice." },
  { id: "r2",  category: "faculty",     text: "The sir here doesn't just teach the syllabus, he explains why each topic matters for the exam. Doubts are cleared patiently, even after class hours." },
  { id: "r3",  category: "police",      text: "Joined for police bharti preparation and the ground training schedule was exactly what I needed — structured, disciplined, and honest about where I stood." },
  { id: "r4",  category: "talathi",     text: "Prepared for Talathi here and the current-affairs + reasoning combination they teach is genuinely useful. Mock tests every week kept me on track." },
  { id: "r5",  category: "ssc-gd",      text: "SSC GD physical and written both covered properly. The staff tracks your running times personally, which kept me accountable in a way self-study never did." },
  { id: "r6",  category: "environment", text: "What stood out to me was the atmosphere — everyone is focused, there's no time wasted, and the campus itself feels built for serious preparation." },
  { id: "r7",  category: "motivation",  text: "There were days I wanted to quit. The way the trainers spoke to us on those days is a big part of why I didn't. Small thing, but it mattered a lot." },
  { id: "r8",  category: "faculty",     text: "Girls are given equal attention and separate guidance where needed — I didn't expect that level of thought going in, and it made a real difference to my confidence." },
  { id: "r9",  category: "police",      text: "The written notes they provide are concise and exam-focused, not generic. I could revise the whole syllabus in the last week using just those." },
  { id: "r10", category: "tricks",      text: "Learned shortcut methods for the numerical section that cut my solving time by almost half. Wish I'd joined a few months earlier." },
  { id: "r11", category: "ssc-gd",      text: "Regular practice tests under real exam conditions is what set this place apart for me — by the actual exam day, nothing felt unfamiliar." },
  { id: "r12", category: "talathi",     text: "Time management was my biggest weakness before joining. The structured daily routine here fixed that without me even realizing it was happening." },
  { id: "r13", category: "environment", text: "Clean, quiet, and genuinely built for students who are serious. No shortcuts, no false promises — just consistent effort expected from everyone." },
  { id: "r14", category: "motivation",  text: "Coming from a small village, I wasn't sure I could compete. The confidence I built here, more than the syllabus, is what got me through the interview." },
  { id: "r15", category: "faculty",     text: "Overall experience has been solid — good guidance, fair fees, and staff who remember your name and your weak topics months into the course." }
];

const CATEGORY_LABELS = {
  all: "All", tricks: "Tricks", faculty: "Faculty", police: "Police",
  talathi: "Talathi", "ssc-gd": "SSC GD", environment: "Environment", motivation: "Motivation"
};

/* ---------------------------------------------------------------------- */
/* 2. STATE / STORAGE HELPERS                                             */
/* ---------------------------------------------------------------------- */
const LS = {
  reviews: "sca_reviews",
  favorites: "sca_favorites",
  darkMode: "sca_dark_mode",
  reviewUrl: "sca_review_url",
  logo: "sca_logo",
  adminAuth: "sca_admin_auth"
};

function loadReviews() {
  try {
    const raw = localStorage.getItem(LS.reviews);
    return raw ? JSON.parse(raw) : DEFAULT_REVIEWS.slice();
  } catch { return DEFAULT_REVIEWS.slice(); }
}
function saveReviews(list) { localStorage.setItem(LS.reviews, JSON.stringify(list)); }

function loadFavorites() {
  try { return new Set(JSON.parse(localStorage.getItem(LS.favorites) || "[]")); }
  catch { return new Set(); }
}
function saveFavorites(set) { localStorage.setItem(LS.favorites, JSON.stringify([...set])); }

function getReviewUrl() { return localStorage.getItem(LS.reviewUrl) || DEFAULT_REVIEW_URL; }
function setReviewUrl(url) { localStorage.setItem(LS.reviewUrl, url); }

let reviews = loadReviews();
let favorites = loadFavorites();
let activeCategory = "all";
let searchTerm = "";

/* ---------------------------------------------------------------------- */
/* 3. TOAST                                                                */
/* ---------------------------------------------------------------------- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

/* ---------------------------------------------------------------------- */
/* 4. RIPPLE EFFECT                                                       */
/* ---------------------------------------------------------------------- */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".ripple");
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const circle = document.createElement("span");
  const size = Math.max(rect.width, rect.height);
  circle.className = "ripple-circle";
  circle.style.width = circle.style.height = size + "px";
  circle.style.left = (e.clientX - rect.left - size / 2) + "px";
  circle.style.top = (e.clientY - rect.top - size / 2) + "px";
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 650);
});

/* ---------------------------------------------------------------------- */
/* 5. DARK MODE                                                            */
/* ---------------------------------------------------------------------- */
const darkToggle = document.getElementById("darkToggle");
const iconSun = darkToggle.querySelector(".icon-sun");
const iconMoon = darkToggle.querySelector(".icon-moon");

function applyDarkMode(on) {
  document.documentElement.classList.toggle("dark", on);
  darkToggle.setAttribute("aria-pressed", String(on));
  iconSun.hidden = on; iconMoon.hidden = !on;
  localStorage.setItem(LS.darkMode, on ? "1" : "0");
}
applyDarkMode(localStorage.getItem(LS.darkMode) === "1");
darkToggle.addEventListener("click", () => applyDarkMode(!document.documentElement.classList.contains("dark")));

/* ---------------------------------------------------------------------- */
/* 6. LOGO                                                                  */
/* ---------------------------------------------------------------------- */
const logoImg = document.getElementById("logoImg");
const logoFallback = document.getElementById("logoFallback");
function applyLogo() {
  const stored = localStorage.getItem(LS.logo);
  if (stored) { logoImg.src = stored; logoImg.hidden = false; logoFallback.hidden = true; }
}
applyLogo();

/* ---------------------------------------------------------------------- */
/* 7. QR CODE + REVIEW BUTTON                                              */
/* ---------------------------------------------------------------------- */
const reviewBtn = document.getElementById("reviewBtn");
const qrContainer = document.getElementById("qrcode");
let qrInstance = null;

function renderQR(url) {
  qrContainer.innerHTML = "";
  qrInstance = new QRCode(qrContainer, {
    text: url, width: 172, height: 172,
    colorDark: "#0A0A0A", colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
  reviewBtn.href = url;
}
renderQR(getReviewUrl());

/* ---------------------------------------------------------------------- */
/* 8. CATEGORY CHIPS                                                       */
/* ---------------------------------------------------------------------- */
const chipRow = document.getElementById("chipRow");
function renderChips() {
  chipRow.innerHTML = "";
  Object.keys(CATEGORY_LABELS).forEach((key) => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = CATEGORY_LABELS[key];
    chip.setAttribute("role", "tab");
    chip.setAttribute("aria-selected", String(key === activeCategory));
    chip.addEventListener("click", () => { activeCategory = key; renderChips(); renderCards(); });
    chipRow.appendChild(chip);
  });
}

/* ---------------------------------------------------------------------- */
/* 9. CARD RENDERING                                                       */
/* ---------------------------------------------------------------------- */
const cardGrid = document.getElementById("cardGrid");
const emptyState = document.getElementById("emptyState");

function filteredReviews() {
  return reviews.filter((r) => {
    const matchCat = activeCategory === "all" || r.category === activeCategory;
    const matchSearch = !searchTerm ||
      r.text.toLowerCase().includes(searchTerm) ||
      CATEGORY_LABELS[r.category].toLowerCase().includes(searchTerm);
    return matchCat && matchSearch;
  });
}

function renderCards() {
  const list = filteredReviews();
  cardGrid.innerHTML = "";
  emptyState.hidden = list.length > 0;

  list.forEach((r) => {
    const card = document.createElement("article");
    card.className = "review-card";
    card.dataset.id = r.id;

    const isFav = favorites.has(r.id);

    card.innerHTML = `
      <div class="card-top">
        <span class="stars" aria-hidden="true">★★★★★</span>
        <button class="fav-btn" aria-label="Mark as favorite" aria-pressed="${isFav}">${isFav ? "❤️" : "🤍"}</button>
      </div>
      <span class="card-label">${CATEGORY_LABELS[r.category] || r.category} · example review</span>
      <p class="text">"${escapeHtml(r.text)}"</p>
      <div class="card-actions">
        <button class="btn-secondary copy-btn">📋 Copy</button>
        <button class="btn-secondary share-btn">↗ Share</button>
      </div>
    `;

    card.querySelector(".fav-btn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (favorites.has(r.id)) { favorites.delete(r.id); btn.textContent = "🤍"; btn.setAttribute("aria-pressed", "false"); }
      else { favorites.add(r.id); btn.textContent = "❤️"; btn.setAttribute("aria-pressed", "true"); }
      saveFavorites(favorites);
    });

    card.querySelector(".copy-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(r.text);
        showToast("Copied Successfully!");
      } catch {
        const ta = document.createElement("textarea");
        ta.value = r.text; document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); ta.remove();
        showToast("Copied Successfully!");
      }
    });

    card.querySelector(".share-btn").addEventListener("click", async () => {
      if (navigator.share) {
        try { await navigator.share({ title: "Sigma Career Academy — Review Idea", text: r.text }); }
        catch {}
      } else {
        try { await navigator.clipboard.writeText(r.text); showToast("Copied — paste it anywhere to share!"); }
        catch { showToast("Unable to share on this device."); }
      }
    });

    cardGrid.appendChild(card);
  });
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

/* ---------------------------------------------------------------------- */
/* 10. SEARCH                                                              */
/* ---------------------------------------------------------------------- */
document.getElementById("searchInput").addEventListener("input", (e) => {
  searchTerm = e.target.value.trim().toLowerCase();
  renderCards();
});

/* ---------------------------------------------------------------------- */
/* 11. ADMIN PANEL                                                         */
/* ---------------------------------------------------------------------- */
const ADMIN_PASSWORD = "sigma123";
const adminTrigger = document.getElementById("adminTrigger");
const adminBody = document.getElementById("adminBody");
const adminLogin = document.getElementById("adminLogin");
const adminPanel = document.getElementById("adminPanel");
const adminError = document.getElementById("adminError");

adminTrigger.addEventListener("click", () => {
  const nowOpen = adminBody.hidden;
  adminBody.hidden = !nowOpen;
  adminTrigger.setAttribute("aria-expanded", String(nowOpen));
  if (nowOpen) {
    if (sessionStorage.getItem(LS.adminAuth) === "1") showAdminPanel();
    adminBody.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

document.getElementById("adminLoginBtn").addEventListener("click", () => {
  const val = document.getElementById("adminPass").value;
  if (val === ADMIN_PASSWORD) {
    sessionStorage.setItem(LS.adminAuth, "1");
    adminError.hidden = true;
    showAdminPanel();
  } else {
    adminError.hidden = false;
  }
});

document.getElementById("adminLogoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(LS.adminAuth);
  adminLogin.hidden = false;
  adminPanel.hidden = true;
  document.getElementById("adminPass").value = "";
});

function showAdminPanel() {
  adminLogin.hidden = true;
  adminPanel.hidden = false;
  document.getElementById("reviewUrlInput").value = getReviewUrl();
  renderAdminList();
}

document.getElementById("saveUrlBtn").addEventListener("click", () => {
  const url = document.getElementById("reviewUrlInput").value.trim();
  if (!url) return;
  setReviewUrl(url);
  renderQR(url);
  showToast("Review URL updated!");
});

document.getElementById("logoUpload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    localStorage.setItem(LS.logo, reader.result);
    applyLogo();
    showToast("Logo updated!");
  };
  reader.readAsDataURL(file);
});

const newReviewTextEl = document.getElementById("newReviewText");
const newReviewCategoryEl = document.getElementById("newReviewCategory");
const addReviewBtn = document.getElementById("addReviewBtn");
let editingId = null; // null = add mode, otherwise the id being edited

// A "Cancel edit" button, inserted next to Add — no HTML file changes needed.
const cancelEditBtn = document.createElement("button");
cancelEditBtn.type = "button";
cancelEditBtn.className = "btn-secondary small";
cancelEditBtn.textContent = "Cancel";
cancelEditBtn.style.marginLeft = "8px";
cancelEditBtn.hidden = true;
addReviewBtn.insertAdjacentElement("afterend", cancelEditBtn);

function enterEditMode(review) {
  editingId = review.id;
  newReviewTextEl.value = review.text;
  newReviewCategoryEl.value = review.category;
  addReviewBtn.textContent = "Update";
  cancelEditBtn.hidden = false;
  newReviewTextEl.focus();
  newReviewTextEl.scrollIntoView({ behavior: "smooth", block: "center" });
}

function exitEditMode() {
  editingId = null;
  newReviewTextEl.value = "";
  newReviewCategoryEl.value = "tricks";
  addReviewBtn.textContent = "Add";
  cancelEditBtn.hidden = true;
}

cancelEditBtn.addEventListener("click", exitEditMode);

addReviewBtn.addEventListener("click", () => {
  const text = newReviewTextEl.value.trim();
  const category = newReviewCategoryEl.value;
  if (!text) return;

  if (editingId) {
    const idx = reviews.findIndex((x) => x.id === editingId);
    if (idx !== -1) reviews[idx] = { ...reviews[idx], text, category };
    saveReviews(reviews);
    exitEditMode();
    renderAdminList(); renderCards();
    showToast("Example updated!");
  } else {
    reviews.push({ id: "r" + Date.now(), category, text });
    saveReviews(reviews);
    newReviewTextEl.value = "";
    renderAdminList(); renderCards();
    showToast("Example added!");
  }
});

function renderAdminList() {
  const box = document.getElementById("adminList");
  box.innerHTML = "";
  reviews.forEach((r) => {
    const row = document.createElement("div");
    row.className = "admin-list-item";
    row.innerHTML = `
      <span class="txt">[${CATEGORY_LABELS[r.category] || r.category}] ${escapeHtml(r.text)}</span>
      <span class="admin-list-actions" style="display:flex;gap:10px;flex-shrink:0;">
        <button data-action="edit" style="color:var(--ink-soft);">Edit</button>
        <button data-action="delete">Delete</button>
      </span>
    `;
    row.querySelector('[data-action="edit"]').addEventListener("click", () => enterEditMode(r));
    row.querySelector('[data-action="delete"]').addEventListener("click", () => {
      reviews = reviews.filter((x) => x.id !== r.id);
      saveReviews(reviews);
      if (editingId === r.id) exitEditMode();
      renderAdminList(); renderCards();
    });
    box.appendChild(row);
  });
}

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(reviews, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sigma-review-examples.json";
  a.click();
});

document.getElementById("importInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (Array.isArray(data)) {
        reviews = data;
        saveReviews(reviews);
        renderAdminList(); renderCards();
        showToast("Examples imported!");
      }
    } catch { showToast("Invalid JSON file."); }
  };
  reader.readAsText(file);
});

document.getElementById("resetBtn").addEventListener("click", () => {
  reviews = DEFAULT_REVIEWS.slice();
  saveReviews(reviews);
  renderAdminList(); renderCards();
  showToast("Reset to default examples.");
});

/* ---------------------------------------------------------------------- */
/* 12. PWA — INSTALL PROMPT + SERVICE WORKER                               */
/* ---------------------------------------------------------------------- */
let deferredPrompt = null;
const installBtn = document.getElementById("installBtn");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});
window.addEventListener("appinstalled", () => { installBtn.hidden = true; });

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

/* ---------------------------------------------------------------------- */
/* 13. INIT                                                                 */
/* ---------------------------------------------------------------------- */
renderChips();
renderCards();
