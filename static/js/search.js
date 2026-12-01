window.ArasuSearch = (() => {
  function norm(s = '') {
    return String(s)
      .normalize('NFKC')
      .toLocaleLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  }

  function splitTokens(s = '') {
    return String(s)
      .split(/[\s/()\-.,]+/)
      .map((t) => norm(t))
      .filter(Boolean);
  }

  function compareRank(a, b) {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  }

  function rankProduct(p, q) {
    const query = norm(q);
    if (!query) return [0, 0, 0, 0];
    const candidates = [
      [0, 0, p.tanglish_name || ''],
      [0, 1, p.name_tanglish || ''],
      [1, 0, p.name_en || ''],
      [2, 0, p.name_ta || ''],
    ];
    let best = null;
    const allowSub = query.length >= 2;
    for (const [langRank, srcRank, raw] of candidates) {
      const f = norm(raw);
      if (!f) continue;
      let cand = null;
      if (f === query) {
        cand = [0, langRank, srcRank, 0];
      } else if (f.startsWith(query)) {
        cand = [1, langRank, srcRank, 0];
      } else {
        const tokens = splitTokens(raw);
        const wordIdx = tokens.findIndex((t, i) => i > 0 && t.startsWith(query));
        if (wordIdx !== -1) {
          cand = [2, langRank, srcRank, wordIdx];
        } else if (allowSub && f.includes(query)) {
          cand = [3, langRank, srcRank, f.indexOf(query)];
        }
      }
      if (cand && (!best || compareRank(cand, best) < 0)) {
        best = cand;
      }
    }
    return best;
  }

  function filterAndSort(list, q) {
    const query = norm(q);
    if (!query) return list;
    return list
      .map((p) => ({ p, rank: rankProduct(p, q) }))
      .filter((item) => item.rank !== null)
      .sort((a, b) => compareRank(a.rank, b.rank))
      .map((item) => item.p);
  }

  return { norm, rankProduct, filterAndSort };
})();
