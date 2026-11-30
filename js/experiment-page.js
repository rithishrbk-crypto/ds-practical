document.addEventListener("DOMContentLoaded", async () => {
  initMobileNav();
  updateNavBookmarkBadge();

  const params = new URLSearchParams(window.location.search);
  const expId = params.get("id");

  const experiments = await loadExperiments();
  const idx = experiments.findIndex((e) => e.id.toLowerCase() === String(expId || "").toLowerCase());

  const layout = document.getElementById("experimentLayout");
  const notFound = document.getElementById("experimentNotFound");

  if (idx === -1) {
    layout.classList.add("hidden");
    notFound.classList.remove("hidden");
    return;
  }

  const exp = experiments[idx];
  document.title = `${exp.questionNumber} — ${exp.title} | DS Practical Hub`;

  // Populate Header & Details
  document.getElementById("expQNo").textContent = exp.questionNumber;
  document.getElementById("expCategory").textContent = exp.category;
  document.getElementById("expTitle").textContent = exp.title;
  document.getElementById("expQuestion").textContent = exp.originalQuestion;
  document.getElementById("expLogic").textContent = exp.logic;
  document.getElementById("expComplexity").textContent = exp.complexity;

  // Populate Theory
  document.getElementById("expDefinition").textContent = exp.definition;
  document.getElementById("expNeed").textContent = exp.whyWeNeedIt;
  document.getElementById("expExample").textContent = exp.realTimeExample;

  const appsList = document.getElementById("expApplications");
  appsList.innerHTML = exp.applications.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  const advList = document.getElementById("expAdvantages");
  advList.innerHTML = exp.advantages.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  const disList = document.getElementById("expDisadvantages");
  disList.innerHTML = exp.disadvantages.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  // Populate Aim & Algorithm
  document.getElementById("expAim").textContent = exp.aim;
  const algList = document.getElementById("expAlgorithm");
  algList.innerHTML = exp.algorithm.map((step) => `<li>${escapeHtml(step)}</li>`).join("");

  // Populate C Code safely (preserve angle brackets)
  const codeEl = document.getElementById("expCode");
  codeEl.textContent = exp.code;
  if (window.Prism) {
    Prism.highlightElement(codeEl);
  }

  // Copy Code Feature
  const copyBtn = document.getElementById("copyCodeBtn");
  const copyStatus = document.getElementById("copyStatus");
  let copyTimer = null;

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(exp.code);
    } catch (err) {
      const ta = document.createElement("textarea");
      ta.value = exp.code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }

    copyStatus.classList.remove("hidden");
    copyBtn.textContent = "✓ COPIED";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyStatus.classList.add("hidden");
      copyBtn.textContent = "📋 COPY CODE";
    }, 2200);
  });

  // Populate Output & Result
  document.getElementById("expOutput").textContent = exp.sampleOutput;
  document.getElementById("expResult").textContent = exp.result;

  // Populate Viva Accordion
  const vivaAccordion = document.getElementById("vivaAccordion");
  vivaAccordion.innerHTML = "";
  exp.vivaQuestions.forEach((v, i) => {
    const item = document.createElement("div");
    item.className = "viva-item";
    item.innerHTML = `
      <button type="button" class="viva-question-btn" aria-expanded="false">
        <span>Q${i + 1}. ${escapeHtml(v.q)}</span>
        <span class="viva-chevron">▼</span>
      </button>
      <div class="viva-answer">${escapeHtml(v.a)}</div>
    `;
    const btn = item.querySelector(".viva-question-btn");
    btn.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
    vivaAccordion.appendChild(item);
  });

  const toggleAllVivaBtn = document.getElementById("toggleAllVivaBtn");
  let allExpanded = false;
  toggleAllVivaBtn.addEventListener("click", () => {
    allExpanded = !allExpanded;
    vivaAccordion.querySelectorAll(".viva-item").forEach((item) => {
      item.classList.toggle("open", allExpanded);
      item.querySelector(".viva-question-btn").setAttribute("aria-expanded", String(allExpanded));
    });
    toggleAllVivaBtn.textContent = allExpanded ? "Collapse All" : "Expand All";
  });

  // Bookmark Button
  const bookmarkBtn = document.getElementById("bookmarkToggleBtn");
  function syncBookmarkBtn() {
    const saved = isBookmarked(exp.id);
    bookmarkBtn.textContent = saved ? "★ Bookmarked" : "☆ Bookmark";
    bookmarkBtn.classList.toggle("bookmarked", saved);
  }
  syncBookmarkBtn();
  bookmarkBtn.addEventListener("click", () => {
    toggleBookmark(exp.id);
    syncBookmarkBtn();
  });

  // Prev / Next Navigation
  const prevExp = idx > 0 ? experiments[idx - 1] : null;
  const nextExp = idx < experiments.length - 1 ? experiments[idx + 1] : null;

  const topPrev = document.getElementById("topPrevBtn");
  const topNext = document.getElementById("topNextBtn");
  const botPrev = document.getElementById("bottomPrevLink");
  const botNext = document.getElementById("bottomNextLink");

  if (prevExp) {
    const url = `experiment.html?id=${encodeURIComponent(prevExp.id)}`;
    topPrev.href = url;
    botPrev.href = url;
    document.getElementById("bottomPrevTitle").textContent = `${prevExp.questionNumber} — ${prevExp.title}`;
  } else {
    topPrev.classList.add("hidden");
    botPrev.classList.add("disabled");
    document.getElementById("bottomPrevTitle").textContent = "Start of List";
  }

  if (nextExp) {
    const url = `experiment.html?id=${encodeURIComponent(nextExp.id)}`;
    topNext.href = url;
    botNext.href = url;
    document.getElementById("bottomNextTitle").textContent = `${nextExp.questionNumber} — ${nextExp.title}`;
  } else {
    topNext.classList.add("hidden");
    botNext.classList.add("disabled");
    document.getElementById("bottomNextTitle").textContent = "End of List";
  }

  // Sidebar Active Highlight on Click / Scroll
  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  sidebarLinks.forEach((link) => {
    link.addEventListener("click", () => {
      sidebarLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  });
});