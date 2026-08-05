/* ==========================================================================
   KBS COMPUTER — script.js
   Pure vanilla JavaScript. No frameworks, no libraries.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------ */
  /* 1. LOADING SCREEN                                                   */
  /* ------------------------------------------------------------------ */
  const loader = document.getElementById('loader');
  const hideLoader = () => {
    if (!loader) return;
    loader.classList.add('is-hidden');
    // Remove from tab order / DOM flow once hidden
    setTimeout(() => loader.setAttribute('aria-hidden', 'true'), 500);
  };
  // Hide once everything (images, fonts) has loaded, with a small minimum
  // display time so the loader doesn't just flicker on fast connections.
  const minDisplay = new Promise(resolve => setTimeout(resolve, 500));
  const pageLoaded = new Promise(resolve => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  });
  Promise.all([minDisplay, pageLoaded]).then(hideLoader);
  // Safety net in case something hangs
  setTimeout(hideLoader, 4000);


  /* ------------------------------------------------------------------ */
  /* 2. THEME TOGGLE (persisted to localStorage)                        */
  /* ------------------------------------------------------------------ */
  const THEME_KEY = 'kbs-theme';
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  const applyTheme = (theme) => {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
  };

  const storedTheme = safeGetItem(THEME_KEY);
  if (storedTheme) {
    applyTheme(storedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    applyTheme('light');
  }

  themeToggle?.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    applyTheme(next);
    safeSetItem(THEME_KEY, next);
  });

  function safeGetItem(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSetItem(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore (private mode etc.) */ }
  }


  /* ------------------------------------------------------------------ */
  /* 3. STICKY NAVBAR ON SCROLL                                          */
  /* ------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    if (window.scrollY > 40) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });


  /* ------------------------------------------------------------------ */
  /* 4. MOBILE HAMBURGER MENU                                           */
  /* ------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  const closeMenu = () => {
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  const openMenu = () => {
    navMenu.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  navToggle?.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close menu when a link is tapped, or Escape is pressed
  navMenu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });


  /* ------------------------------------------------------------------ */
  /* 5. SCROLL-TRIGGERED REVEAL ANIMATIONS (AOS-like, no dependency)     */
  /* ------------------------------------------------------------------ */
  const aosTargets = document.querySelectorAll('[data-aos]');

  if ('IntersectionObserver' in window) {
    const aosObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.getAttribute('data-aos-delay');
          if (delay) el.style.transitionDelay = `${delay}ms`;
          el.classList.add('aos-visible');
          aosObserver.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    aosTargets.forEach(el => aosObserver.observe(el));
  } else {
    // Fallback: just reveal everything
    aosTargets.forEach(el => el.classList.add('aos-visible'));
  }


  /* ------------------------------------------------------------------ */
  /* 6. ANIMATED COUNTERS                                                */
  /* ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.counter__num');

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1600; // ms
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // ease-out-cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('en-IN') + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toLocaleString('en-IN') + suffix;
      }
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));
  } else {
    counters.forEach(animateCounter);
  }


  /* ------------------------------------------------------------------ */
  /* 7. GALLERY — build 12 placeholder images + lightbox                 */
  /* ------------------------------------------------------------------ */
  const galleryGrid = document.getElementById('galleryGrid');

  // Curated placeholder photos relevant to a computer/repair/print shop.
  // Using direct, fixed Unsplash photo IDs (not the deprecated random-redirect
  // endpoint) so images load reliably every time.
  const galleryImages = [
    { id: '1518770660439-4636190af475', alt: 'Technician performing chip-level motherboard repair' },
    { id: '1517430816045-df4b7de11d1d', alt: 'Laptop being repaired on workshop bench' },
    { id: '1587202372634-32705e3bf49c', alt: 'Custom desktop PC build in progress' },
    { id: '1557324232-b8917d3c3dcb', alt: 'CCTV camera installed for security setup' },
    { id: '1612815154858-60aa4c59eaa6', alt: 'Printer sales and service' },
    { id: '1518349619113-03114f06ac3a', alt: 'Close-up of a circuit board being serviced' },
    { id: '1573164713988-8665fc963095', alt: 'Computer store interior with products on display' },
    { id: '1544197150-b99a580bb7a8', alt: 'WiFi router configuration and networking' },
    { id: '1591405351990-4726e331f141', alt: 'SSD and RAM computer hardware components' },
    { id: '1607435097405-db48f377bff6', alt: 'PVC ID card digital printing' },
    { id: '1517686469429-8bdb88b9f907', alt: 'Sublimation printing on a mug' },
    { id: '1503341504253-dff4815485f1', alt: 'T-shirt printing press in action' }
  ].map(item => ({
    src: `https://images.unsplash.com/photo-${item.id}?auto=format&fit=crop&w=700&h=700&q=70`,
    fallback: `https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&h=700&q=70`,
    alt: item.alt
  }));

  if (galleryGrid) {
    galleryImages.forEach((img, index) => {
      const fig = document.createElement('figure');
      fig.className = 'gallery-item';
      fig.setAttribute('data-aos', 'fade-up');
      fig.setAttribute('data-aos-delay', String((index % 4) * 60));
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', `View larger image: ${img.alt}`);

      const image = document.createElement('img');
      image.src = img.src;
      image.alt = img.alt;
      image.loading = 'lazy';
      image.width = 600;
      image.height = 600;
      image.addEventListener('error', () => { image.src = img.fallback; }, { once: true });

      fig.appendChild(image);
      fig.addEventListener('click', () => openLightbox(index));
      fig.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(index);
        }
      });

      galleryGrid.appendChild(fig);

      // Re-observe newly created AOS elements
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('aos-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
        obs.observe(fig);
      } else {
        fig.classList.add('aos-visible');
      }
    });
  }

  /* ---- Lightbox ---- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentIndex = 0;
  let lastFocusedEl = null;

  function openLightbox(index) {
    if (!galleryImages.length) return;
    currentIndex = index;
    updateLightboxImage();
    lastFocusedEl = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  function updateLightboxImage() {
    const img = galleryImages[currentIndex];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightboxImage();
  }
  function showNext() {
    currentIndex = (currentIndex + 1) % galleryImages.length;
    updateLightboxImage();
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', showPrev);
  lightboxNext?.addEventListener('click', showNext);

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    }
  });


  /* ------------------------------------------------------------------ */
  /* 8. SCROLL TO TOP BUTTON                                             */
  /* ------------------------------------------------------------------ */
  const scrollTopBtn = document.getElementById('scrollTop');

  const toggleScrollTop = () => {
    if (window.scrollY > 500) scrollTopBtn.classList.add('is-visible');
    else scrollTopBtn.classList.remove('is-visible');
  };
  toggleScrollTop();
  window.addEventListener('scroll', toggleScrollTop, { passive: true });

  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ------------------------------------------------------------------ */
  /* 9. SMOOTH SCROLL FOR IN-PAGE ANCHORS (fallback for older browsers)  */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return; // "#" alone
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerOffset = document.getElementById('siteHeader')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  /* ------------------------------------------------------------------ */
  /* 10. ACTIVE NAV LINK ON SCROLL                                       */
  /* ------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.navbar__link');

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(section => navObserver.observe(section));
  }

});
