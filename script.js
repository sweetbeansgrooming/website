// Fade-up reveal on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('in');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-up').forEach((el) => observer.observe(el));

// Mobile menu: tell screen readers whether it is open, move focus with it, close on Escape
const panel = document.getElementById('mobilePanel');
const menuButton = document.querySelector('[aria-label="Open menu"]');
if (panel && menuButton) {
  menuButton.setAttribute('aria-controls', 'mobilePanel');
  const sync = () => {
    const open = panel.classList.contains('open');
    if (menuButton.getAttribute('aria-expanded') === String(open)) return;
    menuButton.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('[aria-label="Close menu"]')?.focus();
    else if (panel.contains(document.activeElement) || document.activeElement === document.body) menuButton.focus();
  };
  menuButton.setAttribute('aria-expanded', 'false');
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') panel.classList.remove('open'); });
}

// Which email or post brought the visit (?c=name), kept for this browser tab and attached to every analytics event.
// Letters, digits and hyphens only, so nothing personal can ride along.
try {
  const fromUrl = new URLSearchParams(location.search).get('c');
  if (/^[a-z0-9-]{1,40}$/.test(fromUrl || '')) sessionStorage.setItem('sb_campaign', fromUrl);
  const tag = sessionStorage.getItem('sb_campaign');
  if (tag && typeof gtag === 'function') {
    gtag('config', 'G-MSZGER5S0D', { update: true, campaign_tag: tag });   // 'set' is not sent with events
    if (fromUrl === tag) gtag('event', 'campaign_visit', { campaign_tag: tag });
  }
} catch (e) { /* storage blocked: the visit still works, it is just not attributed */ }

// Close mobile panel on link click
document.querySelectorAll('.mobile-panel a').forEach((a) => {
  a.addEventListener('click', () => {
    document.getElementById('mobilePanel')?.classList.remove('open');
  });
});

// Toggle border-on-scroll state for the sticky nav
const navWrap = document.getElementById('navWrap');
window.addEventListener('scroll', () => {
  if (navWrap) {
    navWrap.classList.toggle('scrolled', window.scrollY > 8);
  }
});

// GA4 event tracking
function gtagEvent(name, params) {
  if (typeof gtag === 'function') gtag('event', name, params);
}

// Book button / CTA clicks
document.querySelectorAll('a[href*="booking.html"], a[href*="cal.com"]').forEach((el) => {
  el.addEventListener('click', () => {
    gtagEvent('book_click', { button_text: el.textContent.trim().slice(0, 50) });
  });
});

// Phone number clicks
document.querySelectorAll('a[href^="tel:"]').forEach((el) => {
  el.addEventListener('click', () => gtagEvent('phone_click', {}));
});

// Email clicks
document.querySelectorAll('a[href^="mailto:"]').forEach((el) => {
  el.addEventListener('click', () => gtagEvent('email_click', {}));
});

// A friend's referral code is kept for this visit, so browsing other pages before booking does not lose it.
(function () {
  var ref = (new URLSearchParams(window.location.search).get('ref') || '').toUpperCase();
  if (/^[A-Z0-9]{8}$/.test(ref)) { try { sessionStorage.setItem('sb_ref', ref); } catch (e) {} }
})();
