
const BOOKMARKS_KEY = "ds_practical_hub_bookmarks";

function getBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveBookmarks(ids) {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error("Failed to save bookmarks:", err);
  }
}

function isBookmarked(id) {
  return getBookmarks().includes(id);
}

function toggleBookmark(id) {
  const current = getBookmarks();
  const exists = current.includes(id);
  const updated = exists ? current.filter((item) => item !== id) : [...current, id];
  saveBookmarks(updated);
  updateNavBookmarkBadge();
  return !exists;
}

function clearAllBookmarks() {
  saveBookmarks([]);
  updateNavBookmarkBadge();
}

function updateNavBookmarkBadge() {
  const badge = document.getElementById("navBookmarkCount");
  if (badge) {
    badge.textContent = String(getBookmarks().length);
  }
}
