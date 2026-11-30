document.addEventListener("DOMContentLoaded", async () => {
  initMobileNav();
  updateNavBookmarkBadge();

  const experiments = await loadExperiments();

  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resetSearchEmptyBtn = document.getElementById("resetSearchEmptyBtn");
  const searchResultsSection = document.getElementById("searchResultsSection");
  const searchResultsGrid = document.getElementById("searchResultsGrid");
  const searchResultsCount = document.getElementById("searchResultsCount");
  const searchEmptyState = document.getElementById("searchEmptyState");

  const categoryCardsGrid = document.getElementById("categoryCardsGrid");
  const allExperimentsGrid = document.getElementById("allExperimentsGrid");
  const filterPills = document.querySelectorAll(".filter-pill");
  const hintChips = document.querySelectorAll(".hint-chip");

  const CATEGORIES = [
    { name: "Searching", icon: "🔎" },
    { name: "Stack & Queue", icon: "📚" },
    { name: "Linked List", icon: "🔗" },
    { name: "Binary Search Tree", icon: "🌳" },
    { name: "Sorting", icon: "📊" }
  ];

  let activeCategory = "All";

  function renderCategoryCards() {
    categoryCardsGrid.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const items = experiments.filter((e) => e.category === cat.name);
      const card = document.createElement("div");
      card.className = "category-card glass-card";
      card.innerHTML = `
        <div class="cat-card-top">
          <h3 class="cat-card-title"><span>${cat.icon}</span> ${escapeHtml(cat.name)}</h3>
          <span class="cat-count">${items.length} Programs</span>
        </div>
        <ul class="cat-exp-list">
          ${items
            .map(
              (exp) => `
            <li class="cat-exp-item">
              <a href="experiment.html?id=${encodeURIComponent(exp.id)}">
                <span class="mini-q">${escapeHtml(exp.questionNumber)}</span>
                <span>${escapeHtml(exp.title)}</span>
              </a>
            </li>
          `
            )
            .join("")}
        </ul>
      `;
      categoryCardsGrid.appendChild(card);
    });
  }

  function renderAllExperiments(categoryFilter = "All") {
    allExperimentsGrid.innerHTML = "";
    const filtered =
      categoryFilter === "All"
        ? experiments
        : experiments.filter((e) => e.category === categoryFilter);

    filtered.forEach((exp) => {
      const card = createExperimentCard(exp, () => {
        if (!searchResultsSection.classList.contains("hidden")) {
          performSearch(searchInput.value);
        }
      });
      allExperimentsGrid.appendChild(card);
    });
  }

  function performSearch(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      clearSearchBtn.classList.add("hidden");
      searchResultsSection.classList.add("hidden");
      searchResultsGrid.innerHTML = "";
      return;
    }

    clearSearchBtn.classList.remove("hidden");
    searchResultsSection.classList.remove("hidden");

    const matches = experiments.filter((exp) => matchesExperiment(exp, trimmed));
    searchResultsGrid.innerHTML = "";

    if (matches.length === 0) {
      searchResultsCount.textContent = "0 matches";
      searchEmptyState.classList.remove("hidden");
    } else {
      searchResultsCount.textContent = `${matches.length} ${matches.length === 1 ? "experiment" : "experiments"} found`;
      searchEmptyState.classList.add("hidden");
      matches.forEach((exp) => {
        const card = createExperimentCard(exp, () => {
          renderAllExperiments(activeCategory);
        });
        searchResultsGrid.appendChild(card);
      });
    }
  }

  function clearSearch() {
    searchInput.value = "";
    performSearch("");
    searchInput.focus();
  }

  searchInput.addEventListener("input", (e) => performSearch(e.target.value));
  clearSearchBtn.addEventListener("click", clearSearch);
  resetSearchEmptyBtn.addEventListener("click", clearSearch);

  hintChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const q = chip.getAttribute("data-query") || "";
      searchInput.value = q;
      performSearch(q);
      searchInput.focus();
    });
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategory = pill.getAttribute("data-category") || "All";
      renderAllExperiments(activeCategory);
    });
  });

  renderCategoryCards();
  renderAllExperiments(activeCategory);
});

