const SEARCH_HISTORY_KEY = "searchHistory";

export function getSearchHistory() {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    const parsed = JSON.parse(raw || "[]");

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addSearchHistory(term) {
  const cleaned = term.trim().toLowerCase();

  if (!cleaned) return getSearchHistory();

  const current = getSearchHistory();

  const updated = [
    cleaned,
    ...current.filter(item => item !== cleaned)
  ].slice(0, 6);

  localStorage.setItem(
    SEARCH_HISTORY_KEY,
    JSON.stringify(updated)
  );

  return updated;
}

export function clearSearchHistory() {
  localStorage.removeItem(SEARCH_HISTORY_KEY);
}