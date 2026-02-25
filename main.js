/**
 * =============================================
 * VISAGLOBAL — MAIN JAVASCRIPT
 * Funcionalidades:
 *  1. Header scroll effect
 *  2. Mobile menu toggle
 *  3. Smooth scroll
 *  4. Scroll reveal (IntersectionObserver)
 *  5. Counter animation
 *  6. Active nav link highlight
 *  7. Lazy loading images fallback
 *  8. Footer year
 *  9. WhatsApp float visibility
 * =============================================
 */

/* ============================================
   UTILITIES
============================================ */

/**
 * Debounce — limita chamadas de função em eventos de scroll/resize
 * @param {Function} fn
 * @param {number} delay
 */
function debounce(fn, delay = 100) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * $ — Atalho para querySelector
 * @param {string} sel
 * @param {Element} ctx
 */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================
   1. HEADER SCROLL EFFECT
   Adiciona classe .scrolled quando o usuário rola a página
============================================ */
(function initHeaderScroll() {
  const header = $('#site-header');
  if (!header) return;

  const THRESHOLD = 60; // px antes de aplicar efeito

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > THRESHOLD);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // estado inicial
})();


/* ============================================
   2. MOBILE MENU TOGGLE
   Abre/fecha nav mobile com animação e acessibilidade
============================================ */
(function initMobileMenu() {
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobile-nav');
  if (!hamburger || !mobileNav) return;

  let isOpen = false;

  function openMenu() {
    isOpen = true;
    hamburger.classList.add('is-open');
    mobileNav.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileNav.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    isOpen = false;
    hamburger.classList.remove('is-open');
    mobileNav.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    isOpen ? closeMenu() : openMenu();
  }

  // Toggle no clique do hamburger
  hamburger.addEventListener('click', toggleMenu);

  // Fecha ao clicar nos links do menu mobile
  $$('.mobile-link', mobileNav).forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Fecha ao clicar fora do menu
  document.addEventListener('click', (e) => {
    if (isOpen && !hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      closeMenu();
    }
  });

  // Fecha ao pressionar Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });

  // Fecha ao redimensionar para desktop
  window.addEventListener('resize', debounce(() => {
    if (window.innerWidth > 1024 && isOpen) closeMenu();
  }, 200));
})();


/* ============================================
   3. SMOOTH SCROLL
   Scroll suave para âncoras com offset do header fixo
============================================ */
(function initSmoothScroll() {
  const HEADER_HEIGHT = 80; // px — altura aproximada do header

  function scrollToTarget(targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;

    const offsetTop = target.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT;
    window.scrollTo({ top: offsetTop, behavior: 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (href === '#') return;

    const targetId = href.slice(1); // remove o '#'
    if (!targetId) return;

    e.preventDefault();
    scrollToTarget(targetId);
  });
})();


/* ============================================
   4. SCROLL REVEAL
   Anima elementos com [data-reveal] ao entrar na viewport
============================================ */
(function initScrollReveal() {
  const elements = $$('[data-reveal]');
  if (!elements.length) return;

  // Aplica delay de transição via atributo data-reveal-delay
  elements.forEach(el => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) {
      el.style.transitionDelay = `${delay}ms`;
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Para de observar após a animação para evitar re-trigger
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
})();


/* ============================================
   5. COUNTER ANIMATION
   Anima os números de estatística no Hero quando entram na tela
============================================ */
(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  /**
   * Anima um valor numérico de 0 até target
   * @param {HTMLElement} el
   * @param {number} target
   * @param {number} duration — ms
   */
  function animateCounter(el, target, duration = 1800) {
    const startTime = performance.now();
    const isLarge = target >= 1000; // Para números grandes (15000), formata com 'k'

    function updateValue(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing: easeOutExpo
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(ease * target);

      // Formato para exibição
      if (isLarge) {
        el.textContent = current >= 1000
          ? (current / 1000).toFixed(current % 1000 === 0 ? 0 : 1)
          : current;
        // Atualiza sufixo dinamicamente
        const suffix = el.nextElementSibling;
        if (suffix && current >= 1000) suffix.textContent = 'k+';
      } else {
        el.textContent = current;
      }

      if (progress < 1) {
        requestAnimationFrame(updateValue);
      } else {
        // Valor final preciso
        if (isLarge) {
          el.textContent = (target / 1000).toFixed(0);
          const suffix = el.nextElementSibling;
          if (suffix) suffix.textContent = 'k+';
        } else {
          el.textContent = target;
        }
      }
    }

    requestAnimationFrame(updateValue);
  }

  // Trigger quando os counters entram na viewport
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          if (!isNaN(target)) {
            animateCounter(el, target);
          }
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(counter => observer.observe(counter));
})();


/* ============================================
   6. ACTIVE NAV LINK HIGHLIGHT
   Marca o link ativo no menu de acordo com a seção visível
============================================ */
(function initActiveNav() {
  const navLinks = $$('.desktop-nav a[href^="#"]');
  if (!navLinks.length) return;

  const sectionIds = navLinks
    .map(link => link.getAttribute('href').slice(1))
    .filter(id => !!document.getElementById(id));

  function getActiveSection() {
    const offset = 120;
    for (let i = sectionIds.length - 1; i >= 0; i--) {
      const section = document.getElementById(sectionIds[i]);
      if (!section) continue;
      if (section.getBoundingClientRect().top <= offset) {
        return sectionIds[i];
      }
    }
    return null;
  }

  function updateActiveLink() {
    const activeId = getActiveSection();
    navLinks.forEach(link => {
      const href = link.getAttribute('href').slice(1);
      if (href === activeId) {
        link.style.color = 'var(--gold-light)';
        link.setAttribute('aria-current', 'page');
      } else {
        link.style.color = '';
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', debounce(updateActiveLink, 80), { passive: true });
  updateActiveLink();
})();


/* ============================================
   7. LAZY LOADING — FALLBACK
   Fallback para navegadores sem suporte a loading="lazy"
============================================ */
(function initLazyLoadFallback() {
  // Navegadores modernos suportam loading="lazy" nativamente
  // Este bloco ativa o fallback via IntersectionObserver apenas quando necessário
  if ('loading' in HTMLImageElement.prototype) return;

  const lazyImages = $$('img[loading="lazy"]');
  if (!lazyImages.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          const src = img.getAttribute('data-src') || img.src;
          if (src) img.src = src;
          observer.unobserve(img);
        }
      });
    },
    { rootMargin: '300px' }
  );

  lazyImages.forEach(img => observer.observe(img));
})();


/* ============================================
   8. FOOTER — ANO ATUAL
   Injeta o ano atual no footer automaticamente
============================================ */
(function initFooterYear() {
  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();


/* ============================================
   9. WHATSAPP FLOAT VISIBILITY
   Esconde o botão flutuante quando o usuário está no CTA final
   (evita duplicação visual de CTAs)
============================================ */
(function initWppFloatVisibility() {
  const wppFloat = $('#wppFloat');
  const ctaSection = $('#contato');
  if (!wppFloat || !ctaSection) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        // Esconde o float quando o CTA final é visível em >50%
        wppFloat.style.opacity = entry.isIntersecting ? '0' : '1';
        wppFloat.style.pointerEvents = entry.isIntersecting ? 'none' : 'auto';
      });
    },
    { threshold: 0.5 }
  );

  observer.observe(ctaSection);
})();


/* ============================================
   10. HERO PARALLAX (sutil)
   Movimento leve das strips ao rolar para profundidade
============================================ */
(function initHeroParallax() {
  const strips = $('#site-header') ? document.querySelector('.hero-strips') : null;
  if (!strips) return;

  // Só ativa em desktop para performance mobile
  if (window.innerWidth < 768) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const offset = scrollY * 0.15;
    strips.style.transform = `skewX(-10deg) translateX(35%) scaleY(1.1) translateY(${offset}px)`;
  }, { passive: true });
})();


/* ============================================
   LOG AMBIENTE
============================================ */
console.info(
  '%c VisaGlobal %c v1.0 ',
  'background:#0B1F3A;color:#C8A84B;font-weight:bold;padding:4px 8px;border-radius:4px 0 0 4px;',
  'background:#C8A84B;color:#0B1F3A;font-weight:bold;padding:4px 8px;border-radius:0 4px 4px 0;'
);
