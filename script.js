(() => {
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  // Sticky header shadow
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // Mobile navigation toggle
  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  // Active nav highlight on scroll
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Scroll reveal animations
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Portfolio category filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      filterButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(/\s+/);
        const visible = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  // GDPR Privacy Modal
  const privacyModal = document.getElementById('privacy-modal');
  const openModalTriggers = [
    document.getElementById('open-privacy-modal'),
    document.getElementById('footer-privacy-trigger')
  ].filter(Boolean);
  const closeModalTriggers = [
    document.getElementById('close-privacy-modal'),
    document.getElementById('accept-privacy-modal')
  ].filter(Boolean);

  let lastFocusedElement = null;

  const openPrivacyModal = () => {
    if (!privacyModal) return;
    lastFocusedElement = document.activeElement;
    privacyModal.hidden = false;
    const closeBtn = document.getElementById('close-privacy-modal');
    if (closeBtn) closeBtn.focus();
  };

  const closePrivacyModal = () => {
    if (!privacyModal) return;
    privacyModal.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  openModalTriggers.forEach((trigger) => trigger.addEventListener('click', openPrivacyModal));
  closeModalTriggers.forEach((trigger) => trigger.addEventListener('click', closePrivacyModal));

  if (privacyModal) {
    privacyModal.addEventListener('click', (event) => {
      if (event.target === privacyModal) closePrivacyModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !privacyModal.hidden) closePrivacyModal();
    });
  }

  // Contact form AJAX submission (FormSubmit + mailto fallback)
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formStatus = document.getElementById('form-status');

  const setStatus = (type, html) => {
    if (!formStatus) return;
    formStatus.className = `form-status ${type}`;
    formStatus.innerHTML = html;
  };

  const buildMailtoLink = (data) => {
    const subject = encodeURIComponent(`[Αίτημα από anna.advisorai.gr] ${data.service || 'Επικοινωνία'} — ${data.name}`);
    const body = encodeURIComponent(
      `Ονοματεπώνυμο: ${data.name}\nEmail: ${data.email}\nΤηλέφωνο: ${data.phone || '-'}\nΥπηρεσία: ${data.service}\n\nΜήνυμα:\n${data.message}`
    );
    return `mailto:anna.artec@gmail.com?subject=${subject}&body=${body}`;
  };

  if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const honeypot = contactForm.querySelector('input[name="_honey"]');
      if (honeypot && honeypot.value.trim() !== '') {
        return;
      }

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        service: String(formData.get('service') || '').trim(),
        message: String(formData.get('message') || '').trim(),
        _subject: String(formData.get('_subject') || 'Νέο μήνυμα από anna.advisorai.gr'),
        _template: 'table'
      };

      const originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Αποστολή…';
      }
      setStatus('', '');

      try {
        const response = await fetch('https://formsubmit.co/ajax/anna.artec@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === 'false' || result.success === false) {
          throw new Error(result.message || 'Αποτυχία αποστολής φόρμας');
        }

        setStatus(
          'is-success',
          'Το μήνυμά σας εστάλη επιτυχώς στην Άννα Μιχαηλίδη. Θα επικοινωνήσει μαζί σας το συντομότερο δυνατό.'
        );
        contactForm.reset();
      } catch (err) {
        const mailtoHref = buildMailtoLink(payload);
        setStatus(
          'is-error',
          `Δεν κατέστη δυνατή η αυτόματη αποστολή αυτή τη στιγμή. Μπορείτε να στείλετε το μήνυμά σας απευθείας μέσω email πατώντας <a href="${mailtoHref}">εδώ (anna.artec@gmail.com)</a> ή καλώντας στο <strong>6932 886 266</strong>.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel || 'Αποστολή Μηνύματος';
        }
      }
    });
  }
})();
