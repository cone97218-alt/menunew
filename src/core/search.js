// Fast search filter & contextual snippet highlighter

function extractSnippets(text, query, maxSnippets = 3) {
  const hits = [];
  if (!text || !query) return hits;

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const qLen = lowerQuery.length;
  let pos = 0;

  while (pos < lowerText.length && hits.length < maxSnippets) {
    const found = lowerText.indexOf(lowerQuery, pos);
    if (found === -1) break;

    const start = Math.max(0, found - 22);
    const end = Math.min(text.length, found + qLen + 28);
    let snippet = text.slice(start, end).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ');
    if (start > 0) snippet = '…' + snippet;
    if (end < text.length) snippet = snippet + '…';

    hits.push({
      charIndex: found,
      snippet,
    });

    pos = found + Math.max(qLen, 1);
  }

  return hits;
}

function highlightQueryHtml(text, query) {
  if (!query) return escapeHtml(text);
  const safe = escapeHtml(text);
  const re = new RegExp(escapeRegExp(escapeHtml(query)), 'gi');
  return safe.replace(re, (m) => `<mark class="stc-mark">${m}</mark>`);
}

// Search text is the lowercased whole message — building it for every floor on
// every reindex was pure waste until someone actually types a query.
function ensureSearchText(items) {
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.searchText !== undefined) continue;
    const title = it.hasCustomTitle ? it.title : '';
    it.searchText = `${it.mesId} ${it.name || ''} ${title} ${it.fullText || ''}`.toLowerCase();
  }
}

function filterItems(items, { query, activeTab, floorFilter, sortOrder, bookmarkOnly, predicate }) {
  const q = (query || '').trim().toLowerCase();
  const out = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    if (predicate && !predicate(item)) continue;

    // Bookmark-only mode (orthogonal to tabs/floors)
    if (bookmarkOnly && !item.__bookmarked) continue;

    // Tab filter (catalog mode)
    if (activeTab && activeTab !== '__all__') {
      if (activeTab === '__uncat__') {
        if (item.tab) continue;
      } else if (item.tab !== activeTab) {
        continue;
      }
    }

    // Role / visibility filter (floors mode)
    if (floorFilter && floorFilter !== 'all') {
      if (floorFilter === 'hidden' && !item.isHidden) continue;
      if (floorFilter === 'ai' && item.role !== 'ai') continue;
      if (floorFilter === 'user' && item.role !== 'user') continue;
    }

    // Search filter
    if (q) {
      if (!(item.searchText || '').includes(q)) continue;
    }

    out.push(item);
  }

  if (sortOrder === 'desc') {
    out.sort((a, b) => b.mesId - a.mesId);
  } else {
    out.sort((a, b) => a.mesId - b.mesId);
  }

  return out;
}
