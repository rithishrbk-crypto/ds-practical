let cachedExperiments = null;

async function loadExperiments() {
  if (cachedExperiments) return cachedExperiments;
  try {
    const response = await fetch("data/experiments.json");
    if (!response.ok) throw new Error("Failed to load experiments.json");
    cachedExperiments = await response.json();
    return cachedExperiments;
  } catch (err) {
    console.error("Error loading experiments:", err);
    return [];
  }
}

function normalizeQuery(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[()\-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compactAlnum(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function matchesExperiment(exp, rawQuery) {
  const qNorm = normalizeQuery(rawQuery);
  const qCompact = compactAlnum(rawQuery);
  if (!qNorm) return true;

  const qNoCompact = compactAlnum(exp.questionNumber);
  if (qNoCompact.includes(qCompact) && qCompact.length > 0) return true;

  const searchableText = normalizeQuery([
    exp.questionNumber,
    exp.title,
    exp.category,
    exp.originalQuestion,
    exp.logic,
    exp.definition,
    exp.aim,
    ...(exp.keywords || [])
  ].join(" "));

  if (searchableText.includes(qNorm)) return true;

  const tokens = qNorm.split(" ").filter(Boolean);
  return tokens.every((token) => searchableText.includes(token) || qNoCompact.includes(compactAlnum(token)));
}

function createExperimentCard(exp, onBookmarkChange) {
  const card = document.createElement("article");
  card.className = "exp-card glass-card";

  const bookmarked = isBookmarked(exp.id);

  card.innerHTML = `
    <div>
      <div class="exp-card-top">
        <div>
          <span class="q-badge">${escapeHtml(exp.questionNumber)}</span>
          <span class="cat-badge">${escapeHtml(exp.category)}</span>
        </div>
        <button
          type="button"
          class="bookmark-icon-btn ${bookmarked ? "bookmarked" : ""}"
          aria-label="${bookmarked ? "Remove bookmark" : "Bookmark experiment"}"
          title="${bookmarked ? "Remove bookmark" : "Bookmark experiment"}"
        >
          ${bookmarked ? "★" : "☆"}
        </button>
      </div>
      <h3 class="exp-card-title" style="margin-top:12px;">${escapeHtml(exp.title)}</h3>
      <p class="exp-card-desc">${escapeHtml(exp.originalQuestion)}</p>
    </div>
    <div class="exp-card-footer">
      <span class="complexity-pill">${escapeHtml(exp.complexity)}</span>
      <a href="experiment.html?id=${encodeURIComponent(exp.id)}" class="btn btn-primary btn-sm">Open →</a>
    </div>
  `;

  const bmBtn = card.querySelector(".bookmark-icon-btn");
  bmBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const nowSaved = toggleBookmark(exp.id);
    bmBtn.classList.toggle("bookmarked", nowSaved);
    bmBtn.textContent = nowSaved ? "★" : "☆";
    bmBtn.title = nowSaved ? "Remove bookmark" : "Bookmark experiment";
    if (typeof onBookmarkChange === "function") {
      onBookmarkChange(exp.id, nowSaved);
    }
  });

  return card;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initMobileNav() {
  const btn = document.getElementById("mobileMenuBtn");
  const nav = document.getElementById("mainNav");
  if (!btn || !nav) return;

  btn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
}