'use strict';

(() => {
  // ===== Utility =====
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const on = (el, ev, fn, opt) => el.addEventListener(ev, fn, opt);
  const css = (el, styles) => Object.assign(el.style, styles);
  const raf = (fn) => requestAnimationFrame(fn);

  // Easing helpers
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  // ===== Loading Screen =====
  const initLoadingScreen = () => {
    const loader = $('.loader-screen');
    if (!loader) return;

    const hide = () => {
      loader.style.opacity = '0';
      loader.style.pointerEvents = 'none';
      setTimeout(() => loader.remove(), 600);
    };

    if (document.readyState === 'complete') {
      hide();
    } else {
      on(window, 'load', hide, { once: true });
      setTimeout(hide, 4000);
    }
  };

  // ===== Smooth Scroll =====
  const initSmoothScroll = () => {
    $$('a[href^="#"]').forEach((anchor) => {
      on(anchor, 'click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = $(targetId);
        if (!target) return;

        e.preventDefault();
        const navHeight = $('nav')?.getBoundingClientRect().height || 0;
        const targetPos = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;

        const start = window.pageYOffset;
        const distance = targetPos - start;
        const duration = 800;
        let startTime = null;

        const animate = (currentTime) => {
          if (!startTime) startTime = currentTime;
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const ease = easeOutCubic(progress);

          window.scrollTo(0, start + distance * ease);

          if (progress < 1) {
            raf(animate);
          } else {
            updateActiveNav();
          }
        };

        raf(animate);
      });
    });
  };

  // ===== Navbar Scroll Effect =====
  const initNavbarScroll = () => {
    const nav = $('nav');
    if (!nav) return;

    let lastScroll = 0;
    const threshold = 80;

    const update = () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll > threshold) {
        nav.classList.add('nav-scrolled');
        nav.classList.remove('nav-transparent');
      } else {
        nav.classList.remove('nav-scrolled');
        nav.classList.add('nav-transparent');
      }

      if (currentScroll > lastScroll && currentScroll > 200) {
        nav.style.transform = 'translateX(-50%) translateY(-120%)';
      } else {
        nav.style.transform = 'translateX(-50%) translateY(0)';
      }

      lastScroll = currentScroll;
    };

    on(window, 'scroll', update, { passive: true });
    update();
  };

  // ===== Scroll Progress Bar =====
  const initScrollProgress = () => {
    const bar = $('.scroll-progress-bar');
    if (!bar) return;

    const update = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${progress}%`;
    };

    on(window, 'scroll', update, { passive: true });
    update();
  };

  // ===== Back To Top =====
  const initBackToTop = () => {
    const btn = $('.back-to-top');
    if (!btn) return;

    const update = () => {
      if (window.pageYOffset > 500) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    };

    on(btn, 'click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    on(window, 'scroll', update, { passive: true });
    update();
  };

  // ===== Reveal Animation =====
  const initReveal = () => {
    const elements = $$('.reveal, .reveal-up, .reveal-fade');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  };

  // ===== Fade Animation =====
  const initFadeAnimation = () => {
    const fadeElements = $$('.fade-in');
    if (!fadeElements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    fadeElements.forEach((el) => observer.observe(el));
  };

  // ===== Timeline Animation =====
  const initTimeline = () => {
    const timeline = $('.timeline-modern');
    if (!timeline) return;

    const items = $$('.timeline-item-modern');
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            const delay = index * 150;
            setTimeout(() => entry.target.classList.add('visible'), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -60px 0px' }
    );

    items.forEach((el) => observer.observe(el));

    const line = timeline.querySelector('.timeline-line');
    if (!line) return;

    const timelineObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) timeline.classList.add('active');
        });
      },
      { threshold: 0.1 }
    );

    timelineObserver.observe(timeline);
  };

  // ===== Active Navbar Indicator =====
  const initActiveNav = () => {
    const navLinks = $$('.nav-links a[href^="#"]');
    const sections = $$('section[id], div[id]');

    if (!navLinks.length || !sections.length) return;

    const update = () => {
      let current = '';
      const navHeight = $('nav')?.getBoundingClientRect().height || 0;
      const scrollPos = window.pageYOffset + navHeight + 100;

      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach((link) => {
        link.classList.remove('nav-active');
        if (link.getAttribute('href') === `#${current}`) link.classList.add('nav-active');
      });
    };

    on(window, 'scroll', update, { passive: true });
    update();
  };

  const updateActiveNav = initActiveNav;

  // ===== Cursor Glow Effect =====
  const initCursorGlow = () => {
    const glow = $('.cursor-glow');
    if (!glow || window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = 0, mouseY = 0, currentX = 0, currentY = 0;

    on(document, 'mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const animate = () => {
      currentX += (mouseX - currentX) * 0.08;
      currentY += (mouseY - currentY) * 0.08;
      css(glow, { left: `${currentX - 150}px`, top: `${currentY - 150}px` });
      raf(animate);
    };

    raf(animate);
  };

  // ===== Parallax Hero =====
  const initParallax = () => {
    const heroVisual = $('.hero-visual');
    if (!heroVisual) return;

    const update = () => {
      const scrollY = window.pageYOffset;
      const speed = 0.3;

      if (scrollY < window.innerHeight) {
        css(heroVisual, {
          transform: `translateY(${scrollY * speed}px)`,
          opacity: 1 - scrollY / (window.innerHeight * 0.8),
        });
      }
    };

    on(window, 'scroll', update, { passive: true });
    update();
  };

  // ===== Card Tilt Effect =====
  const initCardTilt = () => {
    const cards = $$('.card, .hero-card');
    if (!cards.length || window.matchMedia('(pointer: coarse)').matches) return;

    cards.forEach((card) => {
      on(card, 'mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        css(card, {
          transform: `perspective(1000px) rotateX(${((y - rect.height / 2) / (rect.height / 2)) * -4}deg) rotateY(${((x - rect.width / 2) / (rect.width / 2)) * 4}deg) translateY(-6px)`,
          transition: 'transform 0.1s ease',
        });
      });

      on(card, 'mouseleave', () => {
        css(card, {
          transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        });
      });
    });
  };

  // ===== Stats Counter =====
  const initCounters = () => {
    const counters = $$('.stat-number');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            const finalValue = parseInt(target.getAttribute('data-count'), 10);
            const startTime = performance.now();

            const update = (currentTime) => {
              const progress = Math.min((currentTime - startTime) / 2000, 1);
              const current = Math.floor(easeOutQuart(progress) * finalValue);
              target.textContent = current.toLocaleString('id-ID');

              if (progress < 1) raf(update);
              else target.textContent = finalValue.toLocaleString('id-ID');
            };

            raf(update);
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  };

  // ===== Magnetic Button =====
  const initMagneticButtons = () => {
    const buttons = $$('.btn-magnetic');
    if (!buttons.length || window.matchMedia('(pointer: coarse)').matches) return;

    buttons.forEach((btn) => {
      on(btn, 'mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        css(btn, { transform: `translate(${(e.clientX - rect.left - rect.width / 2) * 0.2}px, ${(e.clientY - rect.top - rect.height / 2) * 0.2}px)` });
      });

      on(btn, 'mouseleave', () => {
        css(btn, { transform: 'translate(0px, 0px)', transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)' });
      });

      on(btn, 'mouseenter', () => {
        css(btn, { transition: 'transform 0.1s ease' });
      });
    });
  };

  // ===== Typewriter Effect =====
  const initTypewriter = () => {
    const elements = $$('.typewriter');
    if (!elements.length) return;

    elements.forEach((el) => {
      const text = el.textContent;
      el.textContent = '';
      el.style.borderRight = '2px solid var(--color-primary)';
      let index = 0;

      const type = () => {
        if (index < text.length) {
          el.textContent += text.charAt(index++);
          setTimeout(type, 50 + Math.random() * 40);
        } else {
          setTimeout(() => el.style.borderRight = 'none', 2000);
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setTimeout(type, 500);
            observer.disconnect();
          }
        },
        { threshold: 0.5 }
      );

      observer.observe(el);
    });
  };

  // ===== Video Play Buttons =====
  const initVideoPlayButtons = () => {
    // Video sudah embedded, tidak perlu aksi khusus
    // Tombol tetap ada sebagai bagian dari desain
  };

  const initFilmPlayButton = () => {
    const btn = $('#filmPlayBtn');
    if (!btn) return;

    on(btn, 'click', () => {
      const video = $('#filmVideo');
      if (video) {
        video.play();
      }
    });
  };

  // ===== Hamburger Menu =====
  const initHamburgerMenu = () => {
    const navToggle = $('.nav-toggle');
    const navLinks = $('.nav-links');

    if (!navToggle || !navLinks) return;

    on(navToggle, 'click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    $$('.nav-links a').forEach((link) => {
      on(link, 'click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  };

  // ===== Initialize All =====
  const init = () => {
    initLoadingScreen();
    initSmoothScroll();
    initNavbarScroll();
    initScrollProgress();
    initBackToTop();
    initReveal();
    initFadeAnimation();
    initTimeline();
    initActiveNav();
    initCursorGlow();
    initParallax();
    initCardTilt();
    initCounters();
    initMagneticButtons();
    initTypewriter();
    initVideoPlayButtons();
    initFilmPlayButton();
    initHamburgerMenu();
    document.body.classList.add('js-ready');
  };

  if (document.readyState === 'loading') {
    on(document, 'DOMContentLoaded', init);
  } else {
    init();
  }
})();
