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
  initThemeColorPicker();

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

function initThemeColorPicker() {
  const picker = document.getElementById("themeColorPicker");
  if (!picker) return;

  const storageKey = "ds_practical_hub_theme_color";
  let savedColor = "#e879f9";
  try {
    const storedColor = localStorage.getItem(storageKey);
    if (storedColor && /^#[\da-f]{6}$/i.test(storedColor)) {
      savedColor = storedColor;
    }
  } catch (err) {
    console.error("Failed to load theme color:", err);
  }

  picker.value = savedColor;
  applyThemeColor(savedColor);

  picker.addEventListener("input", () => {
    applyThemeColor(picker.value);
    try {
      localStorage.setItem(storageKey, picker.value);
    } catch (err) {
      console.error("Failed to save theme color:", err);
    }
  });
}

function applyThemeColor(hex) {
  const rgb = hex.match(/[\da-f]{2}/gi).map((part) => parseInt(part, 16) / 255);
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  const delta = max - min;
  let hue = 0;
  let saturation = 0;
  const lightness = (max + min) / 2;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === rgb[0]) hue = ((rgb[1] - rgb[2]) / delta) % 6;
    else if (max === rgb[1]) hue = (rgb[2] - rgb[0]) / delta + 2;
    else hue = (rgb[0] - rgb[1]) / delta + 4;
    hue = (hue * 60 + 360) % 360;
  }

  const primaryLightness = Math.min(0.7, Math.max(0.5, lightness));
  const primarySaturation = Math.max(0.55, saturation);
  const secondaryHue = (hue + 26) % 360;
  const secondaryLightness = Math.min(0.76, primaryLightness + 0.06);
  const secondarySaturation = Math.max(0.55, saturation);
  const root = document.documentElement;

  root.style.setProperty("--neon-purple", `hsl(${hue} ${primarySaturation * 100}% ${primaryLightness * 100}%)`);
  root.style.setProperty("--neon-blue", `hsl(${secondaryHue} ${secondarySaturation * 100}% ${secondaryLightness * 100}%)`);
  root.style.setProperty("--electric-indigo", `hsl(${hue} ${primarySaturation * 100}% 42%)`);
  root.style.setProperty("--accent-primary-rgb", hslToRgb(hue, primarySaturation, primaryLightness).join(", "));
  root.style.setProperty("--accent-secondary-rgb", hslToRgb(secondaryHue, secondarySaturation, secondaryLightness).join(", "));
}

function hslToRgb(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const hueSegment = hue / 60;
  const secondary = chroma * (1 - Math.abs((hueSegment % 2) - 1));
  let channels;

  if (hueSegment < 1) channels = [chroma, secondary, 0];
  else if (hueSegment < 2) channels = [secondary, chroma, 0];
  else if (hueSegment < 3) channels = [0, chroma, secondary];
  else if (hueSegment < 4) channels = [0, secondary, chroma];
  else if (hueSegment < 5) channels = [secondary, 0, chroma];
  else channels = [chroma, 0, secondary];

  const match = lightness - chroma / 2;
  return channels.map((channel) => Math.round((channel + match) * 255));
}