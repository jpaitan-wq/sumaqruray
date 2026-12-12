/* ========================================
   SUMAQRURAY v2 — Script principal
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Tema claro / oscuro ---
  const themeToggle = document.getElementById('theme-toggle');
  const headerLogo = document.getElementById('header-logo');

  function updateHeaderLogo(theme) {
    if (headerLogo) {
      headerLogo.src = theme === 'dark'
        ? 'assets/images/logo-light.svg'
        : 'assets/images/logo.svg';
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
      );
    }
  }

  updateHeaderLogo(document.documentElement.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('sumaq-theme', next); } catch (e) {}
      updateHeaderLogo(next);
    });
  }

  // --- Carruseles automáticos (servicios y capacitación) ---
  const initCarousel = (viewportId, trackId, prevId, nextId, intervalMs) => {
    const viewport = document.getElementById(viewportId);
    const track = document.getElementById(trackId);
    const prev = document.getElementById(prevId);
    const next = document.getElementById(nextId);

    if (!viewport || !track || !prev || !next) return;

    let timer = null;
    let paused = false;
    let visible = true;

    const getMaxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);

    const getStep = () => {
      const card = track.firstElementChild;
      if (!card) return 0;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return card.getBoundingClientRect().width + gap;
    };

    const moveNext = () => {
      const max = getMaxScroll();
      if (max <= 2) return;
      if (viewport.scrollLeft >= max - 4) {
        viewport.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        viewport.scrollBy({ left: getStep(), behavior: 'smooth' });
      }
    };

    const movePrev = () => {
      const max = getMaxScroll();
      if (max <= 2) return;
      if (viewport.scrollLeft <= 4) {
        viewport.scrollTo({ left: max, behavior: 'smooth' });
      } else {
        viewport.scrollBy({ left: -getStep(), behavior: 'smooth' });
      }
    };

    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const startAuto = () => {
      stopAuto();
      timer = setInterval(() => {
        if (paused || document.hidden || !visible) return;
        moveNext();
      }, intervalMs);
    };

    const pause = () => { paused = true; };
    const resume = () => { paused = false; startAuto(); };

    prev.addEventListener('click', () => {
      movePrev();
      startAuto();
    });

    next.addEventListener('click', () => {
      moveNext();
      startAuto();
    });

    viewport.addEventListener('mouseenter', pause);
    viewport.addEventListener('mouseleave', resume);
    viewport.addEventListener('focusin', pause);
    viewport.addEventListener('focusout', resume);
    viewport.addEventListener('touchstart', pause, { passive: true });
    viewport.addEventListener('touchend', resume, { passive: true });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { visible = entry.isIntersecting; });
      }, { threshold: 0.2 });
      observer.observe(viewport);
    }

    startAuto();
  };

  initCarousel('servicios-viewport', 'servicios-track', 'servicios-prev', 'servicios-next', 6000);
  initCarousel('capacitacion-viewport', 'capacitacion-track', 'capacitacion-prev', 'capacitacion-next', 7000);

  // --- Menú móvil ---
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  const spans = document.querySelectorAll('.mobile-menu-btn span');

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      const active = navLinks.classList.toggle('active');
      mobileBtn.setAttribute('aria-expanded', active);

      // Animar hamburguesa a X
      if (active) {
        spans[0].style.transform = 'translateY(7px) rotate(45deg)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Cerrar menú al hacer clic en un enlace
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileBtn.setAttribute('aria-expanded', 'false');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });
  }

  // --- Manejo de formulario de contacto ---
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const successMessage = document.createElement('div');
    successMessage.className = 'form-success';
    successMessage.innerHTML = `
      <div class="success-content">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
        <h3>¡Mensaje enviado!</h3>
        <p>Gracias por contactarnos. Nos pondremos en contacto pronto o puede escribirnos directamente al WhatsApp.</p>
      </div>
    `;
    successMessage.style.display = 'none';
    contactForm.parentNode.appendChild(successMessage);

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.btn-send');
      const originalBtnHTML = btn.innerHTML;
      btn.innerHTML = 'Enviando...';
      btn.disabled = true;
      setTimeout(() => {
        contactForm.reset();
        successMessage.style.display = 'block';
        btn.innerHTML = originalBtnHTML;
        btn.disabled = false;
      }, 1500);
    });
  }

  // --- Barra de progreso de scroll ---
  const progressBar = document.getElementById('scroll-progress-bar');

  window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (progressBar) {
      progressBar.style.width = scrolled + '%';
    }
  });

  // --- Header scroll effect ---
  const header = document.querySelector('header');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- Scroll suave para enlaces internos ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const headerHeight = document.querySelector('header').offsetHeight;
        window.scrollTo({
          top: target.offsetTop - headerHeight,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- Animaciones al hacer scroll (Intersection Observer) ---
  const revealEls = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -80px 0px'
  });

  revealEls.forEach(el => observer.observe(el));

  // --- Fin de la sección de animaciones reveal ---

});
