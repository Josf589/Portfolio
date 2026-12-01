/**
 * JV-BOT — SIGNATURE ROBOT MASCOT
 * Autonomous Interactive Assistant for Joseph Varghese Portfolio
 */

export class JVBot {
  constructor() {
    this.container = null;
    this.robotEl = null;
    this.speechEl = null;
    this.dockedPill = null;

    this.state = 'IDLE'; // 'IDLE' | 'WALKING' | 'PAUSING' | 'WAVING'
    this.facing = 'left'; // 'left' | 'right'
    this.posX = 30; // distance from right in px
    this.isMuted = false;
    this.isMinimized = false;
    this.walkTimer = null;
    this.blinkTimer = null;
    this.speechTimeout = null;

    // Check reduced motion
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.init();
  }

  init() {
    this.createDOM();
    this.bindEvents();
    this.startBlinkCycle();

    if (!this.prefersReducedMotion && window.innerWidth > 768) {
      this.startAutonomousBehavior();
      // Greet visitor after a short delay
      setTimeout(() => {
        this.say(
          "Greetings! I am JV-BOT. Welcome to Joseph Varghese's Engineering OS.",
          [
            { label: "Projects", action: () => this.guideTo('projects') },
            { label: "Terminal", action: () => this.guideTo('terminal') }
          ],
          7000
        );
      }, 1800);
    } else {
      // On mobile or reduced motion, start docked or simplified
      if (window.innerWidth <= 768) {
        this.minimize();
      }
    }

    this.setupScrollWatcher();
  }

  createDOM() {
    // 1. Minimized pill
    this.dockedPill = document.createElement('button');
    this.dockedPill.className = 'jv-bot-docked-pill';
    this.dockedPill.id = 'jvBotDockedPill';
    this.dockedPill.innerHTML = `
      <span class="pulse-dot"></span>
      <span>JV-BOT: ONLINE</span>
    `;
    document.body.appendChild(this.dockedPill);

    // 2. Main container
    this.container = document.createElement('div');
    this.container.className = 'jv-bot-container';
    this.container.id = 'jvBotContainer';

    // 3. Speech bubble
    this.speechEl = document.createElement('div');
    this.speechEl.className = 'jv-bot-speech';
    this.speechEl.style.display = 'none';
    this.container.appendChild(this.speechEl);

    // 4. Character element
    this.robotEl = document.createElement('div');
    this.robotEl.className = 'jv-bot-character';
    this.robotEl.title = 'Click JV-BOT to interact!';

    // Detailed SVG robot rigging
    this.robotEl.innerHTML = `
      <svg viewBox="0 0 100 120" width="100%" height="100%">
        <!-- Antenna -->
        <g id="botAntenna">
          <line x1="50" y1="26" x2="50" y2="12" stroke="#7B8A92" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="50" cy="10" r="4.5" class="bot-antenna-light"/>
        </g>

        <!-- Left Leg -->
        <g id="botLegL" class="bot-leg-l">
          <rect x="32" y="76" width="10" height="22" rx="4" class="bot-chassis-dark"/>
          <path d="M28 98 H46 V104 C46 106 44 108 42 108 H28 V98 Z" class="bot-chassis-shell"/>
          <circle cx="37" cy="103" r="2" fill="#B7F36B"/>
        </g>

        <!-- Right Leg -->
        <g id="botLegR" class="bot-leg-r">
          <rect x="58" y="76" width="10" height="22" rx="4" class="bot-chassis-dark"/>
          <path d="M54 98 H72 V104 C72 106 70 108 68 108 H54 V98 Z" class="bot-chassis-shell"/>
          <circle cx="63" cy="103" r="2" fill="#B7F36B"/>
        </g>

        <!-- Torso / Chassis -->
        <g id="botTorso">
          <rect x="25" y="44" width="50" height="34" rx="8" class="bot-chassis-shell"/>
          <!-- Core reactor chest plate -->
          <rect x="34" y="52" width="32" height="18" rx="4" class="bot-chassis-dark"/>
          <circle cx="50" cy="61" r="5" fill="#B7F36B" opacity="0.85"/>
          <circle cx="50" cy="61" r="2.5" fill="#FFFFFF"/>
          <!-- Industrial panel seams -->
          <line x1="26" y1="64" x2="33" y2="64" stroke="#7B8A92" stroke-width="1"/>
          <line x1="67" y1="64" x2="74" y2="64" stroke="#7B8A92" stroke-width="1"/>
        </g>

        <!-- Left Arm -->
        <g id="botArmL" class="bot-arm-l">
          <circle cx="21" cy="50" r="4.5" class="bot-chassis-dark"/>
          <rect x="16" y="54" width="8" height="20" rx="3" class="bot-chassis-shell"/>
          <path d="M14 74 C14 78 22 78 22 74" stroke="#7B8A92" stroke-width="2.5" fill="none"/>
        </g>

        <!-- Right Arm (articulated for waving) -->
        <g id="botArmR" class="bot-arm-r">
          <circle cx="79" cy="50" r="4.5" class="bot-chassis-dark"/>
          <rect x="76" y="54" width="8" height="20" rx="3" class="bot-chassis-shell"/>
          <path d="M78 74 C78 78 86 78 86 74" stroke="#7B8A92" stroke-width="2.5" fill="none"/>
        </g>

        <!-- Head & Visor -->
        <g id="botHead">
          <rect x="28" y="22" width="44" height="26" rx="7" class="bot-chassis-shell"/>
          <!-- Digital screen visor -->
          <rect x="33" y="26" width="34" height="17" rx="4" class="bot-visor-screen"/>
          
          <!-- Eyes -->
          <g id="botEyes">
            <ellipse id="botEyeL" cx="42" cy="34" rx="3.5" ry="4" class="bot-eye-glow"/>
            <ellipse id="botEyeR" cx="58" cy="34" rx="3.5" ry="4" class="bot-eye-glow"/>
          </g>
        </g>
      </svg>
    `;

    // 5. Quick toolbar (minimize / dismiss)
    const toolbar = document.createElement('div');
    toolbar.className = 'bot-quick-toolbar';
    toolbar.innerHTML = `
      <button class="bot-tool-btn" id="botWaveBtn" title="Wave">👋</button>
      <button class="bot-tool-btn" id="botMinBtn" title="Minimize">_</button>
    `;

    this.container.appendChild(this.robotEl);
    this.container.appendChild(toolbar);
    document.body.appendChild(this.container);
  }

  bindEvents() {
    // Click robot to wave & say hello
    this.robotEl.addEventListener('click', () => {
      this.triggerWave();
    });

    const waveBtn = this.container.querySelector('#botWaveBtn');
    if (waveBtn) {
      waveBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.triggerWave();
      });
    }

    const minBtn = this.container.querySelector('#botMinBtn');
    if (minBtn) {
      minBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.minimize();
      });
    }

    this.dockedPill.addEventListener('click', () => {
      this.restore();
    });
  }

  triggerWave() {
    this.state = 'WAVING';
    this.robotEl.classList.remove('walking');
    this.robotEl.classList.add('waving');

    // Make eyes happy
    const eyeL = this.robotEl.querySelector('#botEyeL');
    const eyeR = this.robotEl.querySelector('#botEyeR');
    if (eyeL && eyeR) {
      eyeL.setAttribute('ry', '1.5');
      eyeR.setAttribute('ry', '1.5');
    }

    const phrases = [
      "Systems nominal! Ready to explore Joseph's projects?",
      "Need a tour? Click 'Terminal' to run engineering commands!",
      "I assist with telemetry tracking and navigation. Glad you're here!",
      "Ask me to guide you to the Fire Turret or Biochar Greywater system!"
    ];
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];

    this.say(
      phrase,
      [
        { label: "View Projects", action: () => this.guideTo('projects') },
        { label: "Open Terminal", action: () => this.guideTo('terminal') }
      ],
      5000
    );

    setTimeout(() => {
      this.robotEl.classList.remove('waving');
      if (eyeL && eyeR) {
        eyeL.setAttribute('ry', '4');
        eyeR.setAttribute('ry', '4');
      }
      this.state = 'IDLE';
    }, 2400);
  }

  say(text, actions = [], duration = 5000) {
    if (this.speechTimeout) clearTimeout(this.speechTimeout);

    let actionsHtml = '';
    if (actions && actions.length > 0) {
      actionsHtml = `<div class="speech-actions">` +
        actions.map((act, idx) => `<button class="speech-action-btn" data-act="${idx}">${act.label}</button>`).join('') +
        `</div>`;
    }

    this.speechEl.innerHTML = `
      <div class="speech-header">
        <span class="speech-bot-id">🤖 JV-BOT // INTEL</span>
        <span class="speech-close-btn">&times;</span>
      </div>
      <div class="speech-text">${text}</div>
      ${actionsHtml}
    `;
    this.speechEl.style.display = 'block';

    // Hook action buttons
    const btns = this.speechEl.querySelectorAll('.speech-action-btn');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-act'), 10);
        if (actions[idx] && actions[idx].action) {
          actions[idx].action();
          this.speechEl.style.display = 'none';
        }
      });
    });

    const closeBtn = this.speechEl.querySelector('.speech-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.speechEl.style.display = 'none';
      });
    }

    if (duration > 0) {
      this.speechTimeout = setTimeout(() => {
        this.speechEl.style.display = 'none';
      }, duration);
    }
  }

  guideTo(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.say(`Navigating to ${sectionId.toUpperCase()}...`, [], 3000);
    }
  }

  startBlinkCycle() {
    const blink = () => {
      const eyeL = this.robotEl.querySelector('#botEyeL');
      const eyeR = this.robotEl.querySelector('#botEyeR');
      if (eyeL && eyeR && this.state !== 'WAVING') {
        eyeL.style.opacity = '0.1';
        eyeR.style.opacity = '0.1';
        setTimeout(() => {
          eyeL.style.opacity = '1';
          eyeR.style.opacity = '1';
        }, 180);
      }
      this.blinkTimer = setTimeout(blink, 2500 + Math.random() * 3500);
    };
    this.blinkTimer = setTimeout(blink, 3000);
  }

  startAutonomousBehavior() {
    const behaviorLoop = () => {
      if (this.isMinimized || this.prefersReducedMotion) return;

      if (this.state === 'IDLE') {
        // Decide to walk or pause
        const roll = Math.random();
        if (roll > 0.45) {
          this.walk();
        }
      }
      this.walkTimer = setTimeout(behaviorLoop, 6000 + Math.random() * 6000);
    };
    this.walkTimer = setTimeout(behaviorLoop, 4000);
  }

  walk() {
    if (this.state === 'WAVING') return;

    this.state = 'WALKING';
    this.robotEl.classList.add('walking');

    // Pick target position between 25px and 220px from right edge
    const maxBound = Math.min(window.innerWidth - 320, 240);
    const targetX = 25 + Math.random() * (maxBound - 25);
    const dir = targetX > this.posX ? 'left' : 'right';

    // Flip robot orientation
    this.facing = dir;
    this.robotEl.style.transform = dir === 'left' ? 'scaleX(-1)' : 'scaleX(1)';

    const distance = Math.abs(targetX - this.posX);
    const duration = Math.max(1.8, distance * 0.025);

    this.container.style.transition = `right ${duration}s ease-in-out`;
    this.container.style.right = `${targetX}px`;
    this.posX = targetX;

    setTimeout(() => {
      this.robotEl.classList.remove('walking');
      this.robotEl.style.transform = 'scaleX(1)';
      this.container.style.transition = 'transform var(--transition-smooth)';
      this.state = 'IDLE';
    }, duration * 1000);
  }

  setupScrollWatcher() {
    let lastSection = '';
    const sections = ['hero', 'about', 'projects', 'journey', 'skills', 'terminal', 'contact'];

    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            if (lastSection !== id) {
              lastSection = id;
              this.onSectionChange(id);
            }
            break;
          }
        }
      }
    }, { passive: true });
  }

  onSectionChange(sectionId) {
    if (this.isMinimized || this.prefersReducedMotion) return;

    if (sectionId === 'projects') {
      this.say(
        "You've reached Projects! Click 'Inspect Architecture' for schematics.",
        [],
        4500
      );
    } else if (sectionId === 'terminal') {
      this.say(
        "Interactive Terminal active. Try 'help' or 'skills'!",
        [],
        4500
      );
    } else if (sectionId === 'skills') {
      this.say(
        "Engineering skills matrix: PLCs, Embedded Systems & Motion Control.",
        [],
        4000
      );
    }
  }

  minimize() {
    this.isMinimized = true;
    this.container.classList.add('minimized');
    this.dockedPill.classList.add('show');
    if (this.speechEl) this.speechEl.style.display = 'none';
  }

  restore() {
    this.isMinimized = false;
    this.container.classList.remove('minimized');
    this.dockedPill.classList.remove('show');
    this.triggerWave();
  }
}

