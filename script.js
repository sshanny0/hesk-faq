const cards = document.querySelectorAll('.flip-card');

cards.forEach((card) => {
  const front = card.querySelector('.flip-card-front');
  const backBtn = card.querySelector('.btn-back');

  // Klik FRONT → flip ke BACK
  front.addEventListener('click', () => {
    card.classList.add('is-flipped');
  });

  // Klik tombol BACK → balik ke FRONT
  backBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // penting!
    card.classList.remove('is-flipped');
  });
});

document.querySelectorAll('.faq-item').forEach((item) => {
  item.addEventListener('click', (e) => {
    e.stopPropagation(); // PENTING biar gak bentrok flip-card

    item.classList.toggle('active');
  });
});

/* Search: filter cards by keyword (title, card text, FAQ questions/answers)
   - highlights matches using <mark class="search-hit">
   - if match in FAQ, flips card to back and shows only matching FAQ items
*/
const searchForm = document.querySelector('.search');
if (searchForm) {
  const searchInput = searchForm.querySelector('input[type="search"]');
  const wrappers = document.querySelectorAll('.portfolio_classic_grid_wrapper');

  // store original text for restorations
  function storeOriginals() {
    wrappers.forEach((w) => {
      const title = w.querySelector('.card__title a');
      const excerpt = w.querySelector('.card__excerpt');
      if (title && !title.dataset.original) title.dataset.original = title.textContent.trim();
      if (excerpt && !excerpt.dataset.original)
        excerpt.dataset.original = excerpt.textContent.trim();
      w.querySelectorAll('.faq-question, .faq-answer').forEach((el) => {
        if (!el.dataset.original) el.dataset.original = el.textContent.trim();
      });
    });
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // mark occurrences of one or multiple tokens inside an element
  function markText(el, tokens) {
    if (!el || !el.dataset.original) return;
    const original = el.dataset.original;
    if (!tokens || !tokens.length) {
      el.textContent = original;
      return;
    }
    const escaped = tokens.map((t) => escapeRegExp(t)).join('|');
    const re = new RegExp('(' + escaped + ')', 'ig');
    el.innerHTML = original.replace(re, '<mark class="search-hit">$1</mark>');
  }

  function performSearch(q) {
    const key = (q || '').trim();
    const tokens = key
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => t.toLowerCase());

    wrappers.forEach((w) => {
      // restore originals before evaluating
      const title = w.querySelector('.card__title a');
      const excerpt = w.querySelector('.card__excerpt');
      const faqItems = w.querySelectorAll('.faq-item');

      if (title) markText(title, '');
      if (excerpt) markText(excerpt, '');
      faqItems.forEach((fi) => {
        const qEl = fi.querySelector('.faq-question');
        const aEl = fi.querySelector('.faq-answer');
        if (qEl) markText(qEl, '');
        if (aEl) markText(aEl, '');
        fi.style.display = '';
        fi.classList.remove('active');
      });

      if (!tokens.length) {
        // show all and reset flip state
        w.style.display = '';
        w.classList.remove('is-flipped');
        return;
      }

      let matched = false;

      // combined string for token-everywhere check
      const combinedParts = [];
      if (title && title.dataset.original) combinedParts.push(title.dataset.original);
      if (excerpt && excerpt.dataset.original) combinedParts.push(excerpt.dataset.original);
      faqItems.forEach((fi) => {
        fi.querySelectorAll('.faq-question, .faq-answer').forEach((el) => {
          if (el && el.dataset.original) combinedParts.push(el.dataset.original);
        });
      });
      const combined = combinedParts.join(' ').toLowerCase();

      // require every token to appear somewhere in the combined text
      const allTokensPresent = tokens.every((t) => combined.includes(t));
      if (!allTokensPresent) {
        w.style.display = 'none';
        w.classList.remove('is-flipped');
        return;
      }
      // matched overall
      matched = true;

      // highlight title/excerpt as applicable
      if (title) markText(title, tokens);
      if (excerpt) markText(excerpt, tokens);

      // decide if any FAQ item contains any token
      let anyFaqMatch = false;
      faqItems.forEach((fi) => {
        const qEl = fi.querySelector('.faq-question');
        const aEl = fi.querySelector('.faq-answer');
        const qText = ((qEl && qEl.dataset.original) || '').toLowerCase();
        const aText = ((aEl && aEl.dataset.original) || '').toLowerCase();
        const thisHas = tokens.some((t) => qText.includes(t) || aText.includes(t));
        if (thisHas) {
          anyFaqMatch = true;
          if (qEl) markText(qEl, tokens);
          if (aEl) markText(aEl, tokens);
          fi.style.display = '';
          fi.classList.add('active');
        } else {
          fi.style.display = 'none';
          fi.classList.remove('active');
        }
      });

      if (anyFaqMatch) {
        w.classList.add('is-flipped');
      } else {
        w.classList.remove('is-flipped');
      }

      w.style.display = '';
    });
  }

  // initialize originals
  storeOriginals();

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    performSearch(searchInput.value);
  });

  searchInput.addEventListener('input', (e) => {
    if (!searchInput.value) performSearch('');
  });
}
