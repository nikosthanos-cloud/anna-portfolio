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

  // GDPR Privacy Modal (native <dialog>)
  const privacyModal = document.getElementById('privacy-modal');
  const openModalTriggers = [
    document.getElementById('open-privacy-modal'),
    document.getElementById('footer-privacy-trigger')
  ].filter(Boolean);
  const closePrivacyBtn = document.getElementById('close-privacy-modal');

  const openPrivacyModal = () => {
    if (!privacyModal || privacyModal.open) return;
    privacyModal.showModal();
  };

  const closePrivacyModal = () => {
    if (!privacyModal || !privacyModal.open) return;
    privacyModal.close();
  };

  openModalTriggers.forEach((trigger) => trigger.addEventListener('click', openPrivacyModal));
  if (closePrivacyBtn) closePrivacyBtn.addEventListener('click', closePrivacyModal);

  if (privacyModal) {
    privacyModal.addEventListener('close', () => {
      privacyModal.returnValue = '';
    });

    // Fallback light-dismiss for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      privacyModal.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, privacyModal);
      });
      privacyModal.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, privacyModal)) privacyModal.close();
      });
    }
  }

  // Contact form AJAX submission (FormSubmit + mailto fallback)
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const submitBtnLabel = submitBtn ? submitBtn.querySelector('.btn-label') : null;
  const formStatus = document.getElementById('form-status');

  const setStatus = (type, nodes) => {
    if (!formStatus) return;
    formStatus.className = type ? `form-status ${type}` : 'form-status';
    formStatus.replaceChildren();
    if (!nodes) return;
    const list = Array.isArray(nodes) ? nodes : [nodes];
    list.forEach((item) => {
      if (typeof item === 'string') {
        formStatus.appendChild(document.createTextNode(item));
      } else if (item instanceof Node) {
        formStatus.appendChild(item);
      }
    });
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

      const originalLabel = submitBtnLabel ? submitBtnLabel.textContent : (submitBtn ? submitBtn.textContent : '');
      if (submitBtn) {
        submitBtn.disabled = true;
        if (submitBtnLabel) submitBtnLabel.textContent = 'Αποστολή…';
        else submitBtn.textContent = 'Αποστολή…';
      }
      setStatus('', null);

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
        const mailtoLink = document.createElement('a');
        mailtoLink.href = buildMailtoLink(payload);
        mailtoLink.textContent = 'εδώ (anna.artec@gmail.com)';
        const phoneStrong = document.createElement('strong');
        phoneStrong.textContent = '6932 886 266';
        setStatus('is-error', [
          'Δεν κατέστη δυνατή η αυτόματη αποστολή αυτή τη στιγμή. Μπορείτε να στείλετε το μήνυμά σας απευθείας μέσω email πατώντας ',
          mailtoLink,
          ' ή καλώντας στο ',
          phoneStrong,
          '.'
        ]);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          if (submitBtnLabel) submitBtnLabel.textContent = originalLabel || 'Αποστολή Μηνύματος';
          else submitBtn.textContent = originalLabel || 'Αποστολή Μηνύματος';
        }
      }
    });
  }
})();
