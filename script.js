/* ============================================================
   Soak City Mobile Auto Detailing – Main JavaScript
   ============================================================ */

'use strict';

/* ---------- Helpers ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   1. Dynamic copyright year
   ============================================================ */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ============================================================
   2. Sticky header — add 'scrolled' class after scroll
   ============================================================ */
const header = $('#header');

function handleHeaderScroll() {
  if (!header) return;
  if (window.scrollY > 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll(); // run once on load

/* ============================================================
   3. Mobile navigation toggle
   ============================================================ */
const hamburger  = $('#hamburger');
const navList    = $('#navList');

function openNav() {
  navList.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeNav() {
  navList.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (hamburger && navList) {
  hamburger.addEventListener('click', () => {
    const isOpen = navList.classList.contains('open');
    isOpen ? closeNav() : openNav();
  });

  // Close when a nav link is clicked
  $$('.nav__link, .btn--nav', navList).forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navList.classList.contains('open')) {
      closeNav();
      hamburger.focus();
    }
  });

  // Close when clicking outside
  document.addEventListener('click', e => {
    if (navList.classList.contains('open') &&
        !navList.contains(e.target) &&
        !hamburger.contains(e.target)) {
      closeNav();
    }
  });
}

/* ============================================================
   4. Smooth scroll for anchor links
   ============================================================ */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = $(targetId);
    if (!target) return;
    e.preventDefault();

    const headerHeight = header ? header.offsetHeight : 80;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   5. Active nav link highlighting on scroll
   ============================================================ */
const sections     = $$('section[id], div[id]');
const navLinks     = $$('.nav__link');

function setActiveNav() {
  const headerHeight = header ? header.offsetHeight + 20 : 100;
  let currentId = '';

  sections.forEach(sec => {
    const top = sec.getBoundingClientRect().top;
    if (top <= headerHeight) {
      currentId = sec.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentId}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', setActiveNav, { passive: true });
setActiveNav();

/* ============================================================
   6. Back-to-top button
   ============================================================ */
const backToTop = $('#backToTop');

if (backToTop) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   7. Scroll-reveal animations (IntersectionObserver)
   ============================================================ */
function initRevealAnimations() {
  // Add reveal classes to target elements
  const targets = [
    { selector: '.service-card',       delays: true },
    { selector: '.testimonial-card',   delays: true },
    { selector: '.why-us__item',       delays: true },
    { selector: '.gallery__item',      delays: true },
    { selector: '.section__header',    delays: false },
    { selector: '.contact__info',      delays: false },
    { selector: '.contact__form',      delays: false },
    { selector: '.hero__stat',         delays: true },
    { selector: '.cta-banner__content', delays: false },
  ];

  targets.forEach(({ selector, delays }) => {
    $$(selector).forEach((el, idx) => {
      el.classList.add('reveal');
      if (delays) {
        const delayClass = `reveal-delay-${Math.min(idx + 1, 5)}`;
        el.classList.add(delayClass);
      }
    });
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  $$('.reveal').forEach(el => observer.observe(el));
}

if ('IntersectionObserver' in window) {
  initRevealAnimations();
} else {
  // Fallback: just show everything
  $$('.reveal').forEach(el => el.classList.add('in-view'));
}

/* ============================================================
   8. Contact form handling (client-side demo)
   ============================================================ */
const contactForm   = $('#contactForm');
const formSuccess   = $('#formSuccess');

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setFieldError(field, hasError) {
  if (hasError) {
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.classList.remove('error');
    field.removeAttribute('aria-invalid');
  }
}

function validateForm(form) {
  let valid = true;

  const firstName = form.firstName;
  const lastName  = form.lastName;
  const email     = form.email;
  const service   = form.service;

  setFieldError(firstName, !firstName.value.trim());
  if (!firstName.value.trim()) valid = false;

  setFieldError(lastName, !lastName.value.trim());
  if (!lastName.value.trim()) valid = false;

  const emailValid = email.value.trim() && validateEmail(email.value.trim());
  setFieldError(email, !emailValid);
  if (!emailValid) valid = false;

  setFieldError(service, !service.value);
  if (!service.value) valid = false;

  return valid;
}

if (contactForm && formSuccess) {
  // Clear errors on input
  $$('input, select, textarea', contactForm).forEach(field => {
    field.addEventListener('input', () => setFieldError(field, false));
  });

  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    if (!validateForm(contactForm)) {
      // Scroll to the first error
      const firstError = $('.error', contactForm);
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
      return;
    }

    // Simulate form submission
    const submitBtn = $('button[type="submit"]', contactForm);
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation:spin .8s linear infinite" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke-opacity=".25"/><path d="M12 2a10 10 0 0110 10" stroke-opacity="1"/></svg>
      Sending…
    `;

    // After a brief delay, show success
    setTimeout(() => {
      contactForm.style.display = 'none';
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }, 1200);
  });
}

/* ============================================================
   9. CSS keyframe for spinner (injected once)
   ============================================================ */
(function injectSpinnerCSS() {
  if ($('#spinner-style')) return;
  const style = document.createElement('style');
  style.id = 'spinner-style';
  style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(style);
})();

/* ============================================================
   10. Active nav link style injection
   ============================================================ */
(function injectActiveNavStyle() {
  if ($('#active-nav-style')) return;
  const style = document.createElement('style');
  style.id = 'active-nav-style';
  style.textContent = `
    .header.scrolled .nav__link.active {
      color: var(--color-primary);
      background: rgba(14,165,233,.08);
    }
    .nav__link.active {
      color: var(--color-white);
      background: rgba(255,255,255,.15);
    }
  `;
  document.head.appendChild(style);
})();
