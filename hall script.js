/* Shared interactions for Autonomy, Opoku Ware II and Atwima Hall pages */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const toast = (message) => {
    let box = $('#toast');
    if (!box) { box = document.createElement('div'); box.id = 'toast'; box.className = 'toast'; box.setAttribute('role','status'); document.body.append(box); }
    box.textContent = message; box.classList.add('show');
    clearTimeout(window.__hallToastTimer);
    window.__hallToastTimer = setTimeout(() => box.classList.remove('show'), 2600);
  };

  // Footer year
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation (Autonomy page)
  const menuBtn = $('#menuBtn'), navLinks = $('#navLinks') || $('#navlinks');
  if (menuBtn && navLinks) menuBtn.addEventListener('click', () => {
    const opened = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(opened));
  });
  $$('#navLinks a, #navlinks a').forEach(a => a.addEventListener('click', () => navLinks?.classList.remove('open')));

  // Tabs: support the three HTML naming conventions
  $$('.tab').forEach(tab => tab.addEventListener('click', () => {
    const targetId = tab.dataset.tab || tab.dataset.panel;
    if (!targetId) return;
    const panel = document.getElementById(targetId);
    if (!panel) return;
    const group = tab.closest('.tabs') || tab.parentElement;
    $$('.tab', group).forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
    tab.classList.add('active'); tab.setAttribute('aria-selected','true');
    const contentRoot = group.parentElement;
    $$('.panel, .tab-panel', contentRoot).forEach(p => p.classList.remove('active'));
    panel.classList.add('active');
  }));

  // Save/favourite controls
  const favouriteButtons = ['#favourite', '#favoriteBtn'];
  favouriteButtons.forEach(selector => {
    const btn = $(selector); if (!btn) return;
    const key = `hall-favourite-${location.pathname}`;
    const saved = localStorage.getItem(key) === 'true';
    btn.classList.toggle('saved', saved); btn.textContent = saved ? '♥' : '♡';
    btn.addEventListener('click', () => {
      const next = localStorage.getItem(key) !== 'true';
      localStorage.setItem(key, String(next)); btn.classList.toggle('saved', next); btn.textContent = next ? '♥' : '♡';
      toast(next ? 'Hall saved to favourites.' : 'Removed from favourites.');
    });
  });

  // Share page
  $('#shareBtn')?.addEventListener('click', async () => {
    const shareData = { title: document.title, text: `Explore ${document.title}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(location.href); toast('Page link copied.'); }
      else toast('Copy this page address from your browser.');
    } catch (err) { if (err.name !== 'AbortError') toast('Unable to share this page.'); }
  });

  // Copy hall location
  $('#copyLocation')?.addEventListener('click', async () => {
    const address = 'Autonomy Hall, Kumasi, Ashanti Region, Ghana';
    try { await navigator.clipboard.writeText(address); $('#copyStatus').textContent = 'Location copied.'; }
    catch { $('#copyStatus').textContent = address; }
  });

  // Photo modal works with Autonomy and Opoku/Atwima gallery markup
  let modal = $('#modal') || $('#photoModal');
  const modalImage = $('#modalImage');
  const photoItems = $$('.photo-grid .photo, .photo-slot, .gallery .photo').filter(el => $('img', el)?.getAttribute('src'));
  let currentPhoto = 0;
  const photoData = photoItems.map(el => ({ src: el.dataset.image || $('img', el)?.getAttribute('src'), alt: $('img', el)?.alt || 'Hall photograph' })).filter(p => p.src);
  const openModal = (index) => {
    if (!modal || !modalImage || !photoData.length) return;
    currentPhoto = (index + photoData.length) % photoData.length;
    modalImage.src = photoData[currentPhoto].src; modalImage.alt = photoData[currentPhoto].alt;
    modal.classList.add('open'); modal.style.display = 'flex'; document.body.style.overflow = 'hidden';
  };
  const closeModal = () => { if (!modal) return; modal.classList.remove('open'); modal.style.display = 'none'; document.body.style.overflow = ''; };
  photoItems.forEach((el, index) => el.addEventListener('click', event => {
    if (event.target.closest('button') && !event.target.closest('.photo, .photo-slot')) return;
    openModal(index);
  }));
  // Atwima overlay buttons and explicit gallery buttons
  $$('[data-photo]').forEach(btn => btn.addEventListener('click', () => openModal(Number(btn.dataset.photo) || 0)));
  ['#viewAll','#photosOpen','#viewPhotos'].forEach(sel => $(sel)?.addEventListener('click', () => openModal(0)));
  ['#closeModal','#modalClose'].forEach(sel => $(sel)?.addEventListener('click', closeModal));
  $('#modalPrev')?.addEventListener('click', () => openModal(currentPhoto - 1));
  $('#modalNext')?.addEventListener('click', () => openModal(currentPhoto + 1));
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (!modal?.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') openModal(currentPhoto - 1);
    if (e.key === 'ArrowRight') openModal(currentPhoto + 1);
  });

  // Reviews: Atwima page currently provides the form and list
  const reviewForm = $('#reviewForm'), reviewList = $('#reviewList');
  let rating = 0;
  $$('#starPicker [data-star]').forEach(star => star.addEventListener('click', () => {
    rating = Number(star.dataset.star);
    $$('#starPicker [data-star]').forEach(item => item.classList.toggle('selected', Number(item.dataset.star) <= rating));
    if ($('#ratingHint')) $('#ratingHint').textContent = `${rating} out of 5 stars`;
  }));
  reviewForm?.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#reviewName')?.value.trim(), message = $('#reviewText')?.value.trim();
    if (!name || !message) return toast('Enter your name and review.');
    if (!rating) return toast('Please select a star rating.');
    if (reviewList) {
      const article = document.createElement('article'); article.className = 'review-item';
      const title = document.createElement('strong'); title.textContent = name;
      const stars = document.createElement('div'); stars.textContent = '★'.repeat(rating) + '☆'.repeat(5-rating); stars.setAttribute('aria-label', `${rating} out of 5 stars`);
      const body = document.createElement('p'); body.textContent = message;
      const date = document.createElement('small'); date.textContent = new Date().toLocaleDateString();
      article.append(title, stars, body, date); reviewList.prepend(article);
    }
    reviewForm.reset(); rating = 0; $$('#starPicker [data-star]').forEach(s => s.classList.remove('selected'));
    if ($('#ratingHint')) $('#ratingHint').textContent = 'Select a rating';
    toast('Thank you. Your review has been added on this device.');
  });
});
