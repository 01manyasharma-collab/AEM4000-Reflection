const LENS_COPY = {
  assumption: {
    research:
      'An interviewee’s first reaction to a price point is a fixed verdict on whether the concept has value.',
    judgment:
      'Strong analysis uncovers an application with minimal flaws, making the final recommendation easy to defend.',
    teamwork:
      'Dividing tasks around each person’s clear strength is the cleanest way to stay organized and share polished work.',
    sdgs:
      'A patented dual-chamber mechanism naturally translates into market innovation and clearer sustainability benefits.',
  },
  changed: {
    research:
      'When an unfamiliar concept becomes visual and tangible, stated interest can shift—and my own explanation shapes what I am observing.',
    judgment:
      'Credible judgment means recommending the strongest available options while explicitly naming what still has to be tested, such as whether separate chambers outperform premixing.',
    teamwork:
      'Working across roles and sharing rough, unfinished observations earlier helps the whole team synthesize evidence and avoid duplicated work.',
    sdgs:
      'Innovation relies on manufacturing feasibility and partnerships (SDG 9), and potential sustainability benefits must be measured rather than assumed (SDG 12).',
  },
};

function initAboutDisclosure() {
  const trigger = document.getElementById('about-toggle');
  const panel = document.getElementById('about-panel');
  if (!trigger || !panel) return;

  trigger.addEventListener('click', () => {
    const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    trigger.setAttribute('aria-expanded', String(nextState));
    panel.hidden = !nextState;
  });
}

function initReflectiveLens() {
  const tabAssumption = document.getElementById('tab-assumption');
  const tabChanged = document.getElementById('tab-changed');
  const panel = document.getElementById('lens-panel');
  if (!tabAssumption || !tabChanged || !panel) return;

  const tabs = [tabAssumption, tabChanged];
  const fields = panel.querySelectorAll('[data-lens-key]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let switchTimer = null;

  function applyMode(mode) {
    const copy = LENS_COPY[mode];
    if (!copy) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) {
        panel.setAttribute('aria-labelledby', tab.id);
      }
    });

    if (switchTimer) {
      window.clearTimeout(switchTimer);
      switchTimer = null;
    }

    if (prefersReducedMotion) {
      fields.forEach((el) => {
        const key = el.getAttribute('data-lens-key');
        if (key && copy[key]) {
          el.textContent = copy[key];
        }
      });
      return;
    }

    panel.classList.add('is-switching');
    switchTimer = window.setTimeout(() => {
      fields.forEach((el) => {
        const key = el.getAttribute('data-lens-key');
        if (key && copy[key]) {
          el.textContent = copy[key];
        }
      });
      panel.classList.remove('is-switching');
    }, 95);
  }

  tabAssumption.tabIndex = 0;
  tabChanged.tabIndex = -1;

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      applyMode(tab.dataset.mode);
    });

    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const nextIndex = (index + 1) % tabs.length;
        const nextTab = tabs[nextIndex];
        nextTab.focus();
        applyMode(nextTab.dataset.mode);
      }
    });
  });
}

function initCommitments() {
  const triggers = Array.from(document.querySelectorAll('.commitment-trigger'));
  const toggleAllBtn = document.getElementById('toggle-all-commitments');
  if (!triggers.length) return;

  function syncToggleAllLabel() {
    if (!toggleAllBtn) return;
    const allExpanded = triggers.every(
      (btn) => btn.getAttribute('aria-expanded') === 'true'
    );
    toggleAllBtn.textContent = allExpanded ? 'Collapse all' : 'Expand all';
  }

  function setItemExpanded(trigger, expanded) {
    const targetId = trigger.getAttribute('aria-controls');
    const detail = targetId ? document.getElementById(targetId) : null;
    trigger.setAttribute('aria-expanded', String(expanded));
    if (detail) {
      detail.hidden = !expanded;
    }
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      setItemExpanded(trigger, !isExpanded);
      syncToggleAllLabel();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const allExpanded = triggers.every(
        (btn) => btn.getAttribute('aria-expanded') === 'true'
      );
      const nextState = !allExpanded;
      triggers.forEach((trigger) => setItemExpanded(trigger, nextState));
      syncToggleAllLabel();
    });
  }
}

function initReadingProgressAndNav() {
  const progressBar = document.getElementById('reading-progress');
  const navLinks = Array.from(document.querySelectorAll('.site-nav .nav-link'));
  const subLinks = Array.from(document.querySelectorAll('.sub-rail-nav a'));

  const trackedSections = ['about-section', 'what', 'so-what', 'now-what']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const trackedSubSections = [
    'insight-research',
    'insight-judgment',
    'insight-teamwork',
    'insight-sdgs',
  ]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let ticking = false;

  function getPageTop(element) {
    return element.getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
  }

  function updateOnScroll() {
    ticking = false;
    const scrollTop = window.scrollY || window.pageYOffset;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar && docHeight > 0) {
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    const offset = scrollTop + 140;

    let activeId = trackedSections[0]?.id || '';
    for (const section of trackedSections) {
      if (getPageTop(section) <= offset) {
        activeId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${activeId}`);
    });

    let activeSubId = '';
    for (const sub of trackedSubSections) {
      if (getPageTop(sub) <= offset) {
        activeSubId = sub.id;
      }
    }

    subLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${activeSubId}`);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', updateOnScroll, { passive: true });
  updateOnScroll();
}

function initEssayPage() {
  initAboutDisclosure();
  initReflectiveLens();
  initCommitments();
  initReadingProgressAndNav();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEssayPage);
} else {
  initEssayPage();
}
