/**
 * MAIN ENGINE & CONTROLLER
 * Joseph Varghese — Robotics & Automation Engineering Portfolio
 */

import { RobotArmController } from './robot-arm.js';
import { JVBot } from './jv-bot.js';
import { EngineeringTerminal } from './terminal.js';
import { ProjectModalController } from './project-modal.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Real-Time Clock
  initLiveClock();

  // 2. Initialize Navigation & Active Link Tracker
  initNavigation();

  // 3. Initialize 3D Robotic Arm
  try {
    new RobotArmController('armCanvasContainer', 'armCanvas');
  } catch (err) {
    console.warn('3D Robotic Arm initialization fallback:', err);
  }

  // 4. Initialize JV-BOT Mascot
  const jvBot = new JVBot();

  // 5. Initialize Engineering Terminal
  new EngineeringTerminal('terminalWindow', 'termInput', 'termOutput');

  // 6. Initialize Project Detail Modals
  new ProjectModalController('projectModalBackdrop', 'projectModalDialog');

  // 7. Initialize Project Category Filter
  initProjectFilter();

  // 8. Initialize Skills Filter / Search
  initSkillsFilter();

  // 9. Initialize Resume Placeholder Modal & Triggers
  initResumeModal();

  // 10. Initialize Contact Form & Clipboard
  initContactFeatures();

  // 11. Initialize Scroll Reveal Animations
  initScrollReveal();
});

/**
 * Live System Clock (IST / UTC)
 */
function initLiveClock() {
  const clockEl = document.getElementById('sidebarClock');
  const update = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    if (clockEl) {
      clockEl.textContent = `${hours}:${mins}:${secs} IST`;
    }
  };
  update();
  setInterval(update, 1000);
}

/**
 * Navigation ScrollSpy & Mobile Drawer
 */
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const mobileToggle = document.getElementById('mobileNavToggle');
  const mobileDrawer = document.getElementById('mobileNavDrawer');

  // Mobile Drawer Toggle
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
      mobileToggle.innerHTML = mobileDrawer.classList.contains('open') ? '&times;' : '&#9776;';
    });

    // Close mobile drawer when clicking any link
    const drawerLinks = mobileDrawer.querySelectorAll('a');
    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.innerHTML = '&#9776;';
      });
    });
  }

  // IntersectionObserver for active section highlight
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((sec) => observer.observe(sec));
}

/**
 * Project Category Filter
 */
function initProjectFilter() {
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('.project-card');

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.getAttribute('data-filter');

      cards.forEach((card) => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/**
 * Skills Search & Filtering
 */
function initSkillsFilter() {
  const searchInput = document.getElementById('skillsSearchInput');
  const skillPills = document.querySelectorAll('.skill-pill');

  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();

    skillPills.forEach((pill) => {
      const text = pill.textContent.toLowerCase();
      if (!query || text.includes(query)) {
        pill.style.display = 'inline-flex';
        pill.style.opacity = '1';
      } else {
        pill.style.opacity = '0.25';
      }
    });
  });
}

/**
 * Resume Download Modal (Placeholder Handler)
 */
function initResumeModal() {
  const backdrop = document.getElementById('resumeModalBackdrop');
  const triggerBtns = document.querySelectorAll('[data-trigger-resume]');
  const closeBtn = document.getElementById('resumeModalClose');

  if (!backdrop) return;

  const openModal = (e) => {
    e.preventDefault();
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  triggerBtns.forEach(btn => btn.addEventListener('click', openModal));

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeModal();
    }
  });
}

/**
 * Contact Features: Clipboard & Simulated Transmission
 */
function initContactFeatures() {
  // Copy Email button
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = 'josephvarghese1621@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        const origText = copyBtn.textContent;
        copyBtn.textContent = 'COPIED!';
        copyBtn.style.color = '#B7F36B';
        setTimeout(() => {
          copyBtn.textContent = origText;
          copyBtn.style.color = '';
        }, 2200);
      });
    });
  }

  // Engineering Message Form
  const form = document.getElementById('engineeringContactForm');
  const statusMsg = document.getElementById('formStatusMsg');

  if (form && statusMsg) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const origHtml = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.textContent = 'TRANSMITTING TELEMETRY...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        statusMsg.className = 'form-status-msg success';
        statusMsg.innerHTML = `
          <strong>TRANSMISSION LOGGED:</strong> Message packet received. Standby for direct response from Joseph Varghese.
        `;
        form.reset();

        setTimeout(() => {
          statusMsg.classList.remove('success');
        }, 6000);
      }, 1200);
    });
  }
}

/**
 * Scroll Reveal Observer
 */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.section-header, .tech-card, .project-card, .timeline-item, .skill-category-card, .terminal-window, .contact-card-info, .contact-card-form'
  );
  if (!targets.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    return;
  }

  targets.forEach((el) => el.classList.add('reveal-on-scroll'));

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => observer.observe(el));
}

