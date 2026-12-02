// Add UTM tags to every outbound link on the /dj pages, so partners and platforms can see the
// traffic came from the Formerly Casper site. Runs on links in the HTML and on links that the
// page scripts add later (partner cards, mix fallbacks). Links that already carry utm_ tags are left alone.
(() => {
  const campaign = location.pathname.startsWith('/dj/partners') ? 'dj-partners' : 'dj';
  const tag = a => {
    let url;
    try { url = new URL(a.href, location.href); } catch { return; }
    if (!/^https?:$/.test(url.protocol) || url.hostname === location.hostname) return;
    if ([...url.searchParams.keys()].some(k => k.startsWith('utm_'))) return;
    url.searchParams.set('utm_source', 'formerlycasper');
    url.searchParams.set('utm_medium', 'referral');
    url.searchParams.set('utm_campaign', campaign);
    // Name the spot on the page the link sits in, e.g. the partner card or section.
    const spot = a.closest('[data-utm]')?.dataset.utm || a.closest('section[id]')?.id || 'footer';
    url.searchParams.set('utm_content', spot);
    a.href = url.toString();
  };
  const tagAll = root => root.querySelectorAll?.('a[href]').forEach(tag);
  tagAll(document);
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.matches('a[href]')) tag(n);
    tagAll(n);
  }))).observe(document.body, { childList: true, subtree: true });
})();
