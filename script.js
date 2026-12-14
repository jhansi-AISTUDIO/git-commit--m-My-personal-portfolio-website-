/* ==========================================================================
   JHANSI PORTFOLIO — INTERACTIVE JAVASCRIPT
   Handles navigation behavior, scroll-spy active links, scroll-reveal
   animations, hero neural canvas, project filtering, and form interactions.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. DOM ELEMENT REFERENCES
  ------------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');
  const backToTopBtn = document.getElementById('backToTop');
  const toastEl = document.getElementById('toast');
  const yearEl = document.getElementById('currentYear');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Keep footer copyright year automatically up to date
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     2. TOAST NOTIFICATION HELPER
     Displays brief, accessible status messages at the bottom of the screen.
  ------------------------------------------------------------------------- */
  let toastTimeout;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     3. MOBILE NAVIGATION DRAWER
     Toggles the mobile menu and ensures it closes cleanly on link click or Esc.
  ------------------------------------------------------------------------- */
  function setMobileMenu(open) {
    if (!navToggle || !navMenu) return;
    navToggle.classList.toggle('open', open);
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      setMobileMenu(!isOpen);
    });

    // Close menu automatically after selecting a section on mobile
    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    // Allow keyboard users to dismiss the drawer with Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        setMobileMenu(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. NAVBAR SCROLL STATE, BACK-TO-TOP & SCROLL-SPY
     Updates header backdrop, back-to-top visibility, and active nav link.
  ------------------------------------------------------------------------- */
  function handleScroll() {
    const scrollY = window.scrollY;

    // Add glassmorphic border/background once user scrolls past top
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 24);
    }

    // Show floating back-to-top button after scrolling down
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', scrollY > 450);
    }

    // Highlight the navigation link matching the section currently in view
    const scrollOffset = scrollY + 140;
    let currentSectionId = 'home';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollOffset >= top && scrollOffset < top + height) {
        currentSectionId = section.getAttribute('id');
      }
    });

    // Ensure the final section (Contact Me) activates at the bottom of the page
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 8 && sections.length > 0) {
      currentSectionId = sections[sections.length - 1].getAttribute('id');
    }

    navLinks.forEach((link) => {
      const targetId = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', targetId === currentSectionId);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Run once on initial load

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SCROLL-REVEAL ANIMATIONS (INTERSECTION OBSERVER)
     Smoothly fades and slides elements into view as the user scrolls.
  ------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('in-view', 'reveal-done'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          // Apply optional stagger delay defined via data-delay attribute
          const delay = Number(entry.target.dataset.delay || 0);
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('in-view');

          // Restore fast hover transitions once the reveal animation finishes
          setTimeout(() => {
            entry.target.style.transitionDelay = '';
            entry.target.classList.add('reveal-done');
          }, delay + 680);

          // Stop observing once revealed for better performance
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. PROJECT CATEGORY FILTERING
     Filters project cards cleanly by 'all', 'aiml', or 'web'.
  ------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedFilter = btn.dataset.filter;

      // Update active button styling and ARIA state
      filterButtons.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-selected', String(isActive));
      });

      // Toggle visibility of matching project cards
      projectCards.forEach((card) => {
        const category = card.dataset.category;
        const shouldShow = selectedFilter === 'all' || category === selectedFilter;
        card.classList.toggle('hidden-card', !shouldShow);
        if (shouldShow) {
          card.style.transitionDelay = '';
          card.classList.add('in-view', 'reveal-done');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. COPY EMAIL TO CLIPBOARD
  ------------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const emailAddressEl = document.getElementById('emailAddress');

  if (copyEmailBtn && emailAddressEl) {
    copyEmailBtn.addEventListener('click', async () => {
      const rawEmail = emailAddressEl.textContent.trim().replace(/^\[|\]$/g, '');

      try {
        await navigator.clipboard.writeText(rawEmail);
        copyEmailBtn.textContent = 'Copied!';
        showToast(`Copied "${rawEmail}" to clipboard.`);
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 2000);
      } catch {
        showToast('Copy failed — please select and copy the email manually.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. RESUME DOWNLOAD CHECK
     Verifies whether assets/Jhansi_Resume.pdf exists before triggering download
     so visitors never hit a dead 404 page if the placeholder PDF isn't added yet.
  ------------------------------------------------------------------------- */
  const resumeDownloadTriggers = document.querySelectorAll('.resume-download-trigger');

  resumeDownloadTriggers.forEach((trigger) => {
    trigger.addEventListener('click', async (event) => {
      const resumeUrl = trigger.getAttribute('href');
      if (!resumeUrl || window.location.protocol === 'file:') return;

      event.preventDefault();
      try {
        const response = await fetch(resumeUrl, { method: 'HEAD' });
        if (response.ok) {
          const tempLink = document.createElement('a');
          tempLink.href = resumeUrl;
          tempLink.download = 'Jhansi_Resume.pdf';
          document.body.appendChild(tempLink);
          tempLink.click();
          tempLink.remove();
          showToast('Downloading Jhansi_Resume.pdf...');
        } else {
          showToast('Placeholder: Save your PDF at assets/Jhansi_Resume.pdf to enable download.');
        }
      } catch {
        showToast('Placeholder: Save your PDF at assets/Jhansi_Resume.pdf to enable download.');
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. CONTACT FORM VALIDATION & SUBMISSION FEEDBACK
     Validates fields client-side. Connect Formspree/EmailJS/backend to send live.
  ------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email || !subject || !message) {
        formFeedback.textContent = 'Please complete all fields before sending your message.';
        formFeedback.className = 'form-feedback error';
        return;
      }

      if (!emailPattern.test(email)) {
        formFeedback.textContent = 'Please enter a valid email address.';
        formFeedback.className = 'form-feedback error';
        return;
      }

      // Simulated success response for static portfolio template
      formFeedback.textContent =
        `Thank you, ${name}! Your message has been validated (demo mode — connect Formspree or an email endpoint to receive submissions live).`;
      formFeedback.className = 'form-feedback success';
      contactForm.reset();
      showToast('Message validated successfully!');
    });
  }

  /* ------------------------------------------------------------------------
     10. HERO NEURAL CONSTELLATION CANVAS
     Renders subtle connected nodes (resembling an AI/ML neural network)
     behind the hero section. Disabled automatically if reduced motion is set.
  ------------------------------------------------------------------------- */
  const canvas = document.getElementById('heroCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrameId = null;

    function resizeCanvas() {
      const heroSection = canvas.parentElement;
      if (!heroSection) return;
      width = canvas.width = heroSection.clientWidth;
      height = canvas.height = heroSection.clientHeight;

      // Scale particle count gently based on viewport width
      const count = Math.min(55, Math.max(22, Math.floor(width / 26)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.8 + 1.1,
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, width, height);

      // Update positions and bounce subtly off edges
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167, 139, 250, 0.55)';
        ctx.fill();

        // Connect nearby nodes with a subtle lavender-purple line
        for (let j = i + 1; j < particles.length; j += 1) {
          const other = particles[j];
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const distance = Math.hypot(dx, dy);
          const maxDistance = 135;

          if (distance < maxDistance) {
            const alpha = (1 - distance / maxDistance) * 0.24;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(192, 132, 252, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    drawParticles();

    window.addEventListener('resize', () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeCanvas();
      drawParticles();
    });
  }
});
