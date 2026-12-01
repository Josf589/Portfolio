/**
 * ENGINEERING TERMINAL CONTROLLER
 * Interactive CLI for Joseph Varghese's Engineering Portfolio
 */

export class EngineeringTerminal {
  constructor(containerId, inputId, outputId) {
    this.container = document.getElementById(containerId);
    this.input = document.getElementById(inputId);
    this.output = document.getElementById(outputId);

    this.history = [];
    this.historyIndex = -1;
    this.audioCtx = null;
    this.soundEnabled = false;

    this.commands = {
      help: {
        desc: 'List all available terminal commands and syntax',
        action: () => this.cmdHelp()
      },
      about: {
        desc: 'Display professional summary and engineering profile',
        action: () => this.cmdAbout()
      },
      whoami: {
        desc: 'Verify visitor session, credentials and authorization status',
        action: () => this.cmdWhoami()
      },
      projects: {
        desc: 'List core robotics and automation engineering projects',
        action: () => this.cmdProjects()
      },
      skills: {
        desc: 'Output technical skills matrix: PLC, Embedded & Robotics',
        action: () => this.cmdSkills()
      },
      experience: {
        desc: 'Show professional training and engineering endeavors',
        action: () => this.cmdExperience()
      },
      education: {
        desc: 'Show academic foundation (B.Tech Robotics & Automation)',
        action: () => this.cmdEducation()
      },
      github: {
        desc: 'Open GitHub repository (https://github.com/Josf589)',
        action: () => this.cmdGithub()
      },
      contact: {
        desc: 'Display contact channels and verification placeholders',
        action: () => this.cmdContact()
      },
      clear: {
        desc: 'Clear the terminal output screen',
        action: () => this.cmdClear()
      },
      status: {
        desc: 'Show real-time system status and kinematics telemetry',
        action: () => this.cmdStatus()
      },
      date: {
        desc: 'Output current local timestamp and system uptime',
        action: () => this.cmdDate()
      }
    };

    this.init();
  }

  init() {
    if (!this.input || !this.output) return;

    this.input.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // Focus input when clicking anywhere inside terminal body
    if (this.container) {
      this.container.addEventListener('click', () => {
        this.input.focus();
      });
    }

    // Quick shortcut pill buttons
    const pills = document.querySelectorAll('.term-pill-btn');
    pills.forEach((pill) => {
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const cmd = pill.getAttribute('data-cmd');
        if (cmd) {
          this.executeCommand(cmd);
        }
      });
    });

    // Sound toggle if element exists
    const soundToggle = document.getElementById('termSoundToggle');
    if (soundToggle) {
      soundToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleSound(soundToggle);
      });
    }
  }

  playKeyClick() {
    if (!this.soundEnabled) return;
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.audioCtx.currentTime + 0.025);
      gain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.025);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.025);
    } catch {
      // AudioContext policy fallback
    }
  }

  toggleSound(el) {
    this.soundEnabled = !this.soundEnabled;
    el.textContent = this.soundEnabled ? 'AUDIO: ON' : 'AUDIO: OFF';
    el.style.color = this.soundEnabled ? '#B7F36B' : 'var(--text-muted)';
  }

  handleKeyDown(e) {
    this.playKeyClick();

    if (e.key === 'Enter') {
      const rawInput = this.input.value.trim();
      this.input.value = '';
      if (rawInput) {
        this.history.push(rawInput);
        this.historyIndex = this.history.length;
        this.executeCommand(rawInput);
      } else {
        this.appendLine('jv-os@guest:~$ ');
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.history.length > 0 && this.historyIndex > 0) {
        this.historyIndex--;
        this.input.value = this.history[this.historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.historyIndex < this.history.length - 1) {
        this.historyIndex++;
        this.input.value = this.history[this.historyIndex];
      } else {
        this.historyIndex = this.history.length;
        this.input.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      this.handleTabCompletion();
    }
  }

  handleTabCompletion() {
    const prefix = this.input.value.trim().toLowerCase();
    if (!prefix) return;

    const matches = Object.keys(this.commands).filter(cmd => cmd.startsWith(prefix));
    if (matches.length === 1) {
      this.input.value = matches[0];
    } else if (matches.length > 1) {
      this.appendLine(`<span class="term-prompt-tag">Available commands:</span> ${matches.join(', ')}`);
    }
  }

  executeCommand(cmdString) {
    const cleanCmd = cmdString.trim().toLowerCase();

    // Echo input
    const entry = document.createElement('div');
    entry.className = 'term-entry';
    entry.innerHTML = `
      <div class="term-cmd-line">
        <span class="term-prompt-tag">jv-os@guest:~$</span>
        <span class="term-user-cmd">${this.escapeHtml(cmdString)}</span>
      </div>
      <div class="term-output"></div>
    `;

    const outContainer = entry.querySelector('.term-output');
    this.output.appendChild(entry);

    if (this.commands[cleanCmd]) {
      const result = this.commands[cleanCmd].action();
      if (result) {
        outContainer.innerHTML = result;
      }
    } else {
      outContainer.innerHTML = `<span class="term-output-error">Command not recognized: '${this.escapeHtml(cmdString)}'. Type <span class="term-output-highlight">'help'</span> for a list of valid commands.</span>`;
    }

    this.scrollToBottom();
  }

  appendLine(htmlContent) {
    const div = document.createElement('div');
    div.className = 'term-output';
    div.innerHTML = htmlContent;
    this.output.appendChild(div);
    this.scrollToBottom();
  }

  scrollToBottom() {
    const body = document.querySelector('.terminal-body');
    if (body) {
      body.scrollTop = body.scrollHeight;
    }
  }

  escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // =========================================================================
  // COMMAND IMPLEMENTATIONS
  // =========================================================================

  cmdHelp() {
    let out = `<div style="margin-bottom: 0.5rem; color: var(--accent-lime); font-weight: 600;">AVAILABLE OS COMMANDS:</div>`;
    out += `<table style="width: 100%; border-spacing: 0 0.25rem;">`;
    for (const [cmd, details] of Object.entries(this.commands)) {
      out += `
        <tr>
          <td style="color: var(--accent-lime); font-weight: 500; width: 120px;">${cmd}</td>
          <td style="color: var(--text-secondary);">${details.desc}</td>
        </tr>
      `;
    }
    out += `</table>`;
    out += `<div style="margin-top: 0.5rem; font-size: 0.75rem; color: var(--text-muted);">Tip: Use [Tab] to auto-complete, and [Up/Down] arrows for command history.</div>`;
    return out;
  }

  cmdAbout() {
    return `
      <div><span class="term-output-highlight">NAME:</span> Joseph Varghese</div>
      <div><span class="term-output-highlight">ROLE:</span> Robotics & Automation Engineer</div>
      <div><span class="term-output-highlight">CURRENT STATUS:</span> Professional Industrial Automation Engineer Training at SMEC Automation</div>
      <div><span class="term-output-highlight">TAGLINE:</span> "Building intelligent, automated and sustainable systems for real-world impact."</div>
      <div style="margin-top: 0.5rem; color: var(--text-secondary);">
        Focused on bridging embedded controllers, sensors, motors, PLCs, and SCADA control systems to deliver reliable, deterministic physical automation.
      </div>
    `;
  }

  cmdWhoami() {
    return `
      <div><span class="term-output-highlight">SESSION:</span> GUEST_TERMINAL_2026</div>
      <div><span class="term-output-highlight">PERMISSIONS:</span> READ_ONLY // TELEMETRY_ACCESS_LEVEL_1</div>
      <div><span class="term-output-highlight">HOST:</span> Josf589 Engineering Subsystem</div>
      <div><span class="term-output-highlight">SECURITY STATUS:</span> ENCRYPTED // TLS 1.3 // NO ESCALATION REQUIRED</div>
    `;
  }

  cmdProjects() {
    return `
      <div style="color: var(--accent-lime); font-weight: 600; margin-bottom: 0.4rem;">CORE ENGINEERING PROJECTS:</div>
      <div style="margin-bottom: 0.4rem;">
        <span class="term-output-highlight">[PROJECT A]</span> Autonomous Fire Detection & Suppression Turret<br>
        <span style="color: var(--text-muted); font-size: 0.78rem;">&gt; ESP32, YOLOv5, Python, NEMA 23, TB6600, MG996R, Solenoid Pump</span>
      </div>
      <div style="margin-bottom: 0.4rem;">
        <span class="term-output-highlight">[PROJECT B]</span> Wireless Oil Skimmer Robot<br>
        <span style="color: var(--text-muted); font-size: 0.78rem;">&gt; ESP32, Blynk IoT, L298N H-Bridge, JSN-SR04T Waterproof Ultrasonic</span>
      </div>
      <div style="margin-bottom: 0.4rem;">
        <span class="term-output-highlight">[PROJECT C]</span> Biochar Integrated Greywater Filtration System<br>
        <span style="color: var(--text-muted); font-size: 0.78rem;">&gt; ESP32, pH/TDS/Turbidity/Ultrasonic Sensors, Biochar Adsorption</span><br>
        <span style="color: #F7DC6F; font-size: 0.75rem;">★ Award: Best Civil Engineering Project at SRISHTI</span>
      </div>
      <div style="margin-bottom: 0.4rem;">
        <span class="term-output-highlight">[PROJECT D]</span> AutoTerra (Concept Development)<br>
        <span style="color: var(--text-muted); font-size: 0.78rem;">&gt; Sustainable Smart Infrastructure & Water/Energy Automation Topology</span>
      </div>
      <div>
        <span class="term-output-highlight">[SPECIAL]</span> Collegiate BAJA Vehicle Design Involvement<br>
        <span style="color: var(--text-muted); font-size: 0.78rem;">&gt; Frame Packaging, Kinematics & Sensor Telemetry Integration</span>
      </div>
    `;
  }

  cmdSkills() {
    return `
      <div style="color: var(--accent-lime); font-weight: 600; margin-bottom: 0.4rem;">TECHNICAL SKILLS INVENTORY:</div>
      <div><span class="term-output-highlight">INDUSTRIAL AUTOMATION:</span> PLC Programming, Allen-Bradley PLC, Ladder Logic, LogixPro, Electrical Control Panel Wiring, SCADA (Basic)</div>
      <div><span class="term-output-highlight">EMBEDDED SYSTEMS:</span> ESP32, Arduino, GPIO, PWM, UART, Sensor Integration</div>
      <div><span class="term-output-highlight">ROBOTICS & MOTION:</span> Servo Motors, Stepper Motors, DC Motors, Motor Drivers, Motion Control</div>
      <div><span class="term-output-highlight">PROGRAMMING:</span> Python</div>
      <div><span class="term-output-highlight">DESIGN & CAD:</span> SolidWorks, AutoCAD (Basic), FreeCAD, KiCad</div>
      <div><span class="term-output-highlight">OTHER:</span> ROS (Basic), Blynk IoT</div>
    `;
  }

  cmdExperience() {
    return `
      <div><span class="term-output-highlight">CURRENT TRAINING:</span> SMEC Automation</div>
      <div style="color: var(--text-secondary);">&gt; Professional Industrial Automation Engineer Training</div>
      <div style="color: var(--text-muted); font-size: 0.78rem;">&gt; Hands-on Allen-Bradley PLCs, LogixPro Ladder Logic, Electrical Panel Wiring & SCADA</div>
      <div style="margin-top: 0.5rem;"><span class="term-output-highlight">ENGINEERING FOCUS:</span></div>
      <div style="color: var(--text-secondary);">&gt; Embedded systems, autonomous hardware, robotics and sustainable engineering</div>
      <div style="color: var(--text-secondary);">&gt; BAJA vehicle design & structural/instrumentation involvement</div>
    `;
  }

  cmdEducation() {
    return `
      <div><span class="term-output-highlight">DEGREE:</span> B.Tech in Robotics and Automation Engineering</div>
      <div><span class="term-output-highlight">INSTITUTION:</span> Saintgits College of Engineering</div>
      <div><span class="term-output-highlight">PERIOD:</span> 2022 – 2026</div>
      <div><span class="term-output-highlight">COURSEWORK:</span> Control Systems, Industrial Robotics, Mechatronics, Microcontroller Architecture, Motion Kinematics</div>
    `;
  }

  cmdGithub() {
    window.open('https://github.com/Josf589', '_blank');
    return `Opening repository in new tab: <a href="https://github.com/Josf589" target="_blank" style="color: var(--accent-lime); text-decoration: underline;">https://github.com/Josf589</a>`;
  }

  cmdContact() {
    return `
      <div><span class="term-output-highlight">GITHUB:</span> https://github.com/Josf589</div>
      <div><span class="term-output-highlight">EMAIL:</span> josephvarghese1621@gmail.com</div>
      <div><span class="term-output-highlight">LINKEDIN:</span> Profile connection pending</div>
      <div><span class="term-output-highlight">RESUME:</span> PDF dossier available via download button</div>
    `;
  }

  cmdClear() {
    this.output.innerHTML = '';
    return '';
  }

  cmdStatus() {
    return `
      <div><span class="term-output-highlight">SYSTEM CORE:</span> ONLINE (v2.6.4)</div>
      <div><span class="term-output-highlight">KINEMATICS ENGINE:</span> THREE.JS WEBGL RENDERER [ACTIVE]</div>
      <div><span class="term-output-highlight">MASCOT DAEMON:</span> JV-BOT AUTONOMOUS ROUTINE [OK]</div>
      <div><span class="term-output-highlight">SUBSYSTEMS:</span> ALL HARDWARE SCHEMATICS LOADED</div>
    `;
  }

  cmdDate() {
    const now = new Date();
    return `CURRENT HOST TIME: ${now.toUTCString()} (Local: ${now.toLocaleString()})`;
  }
}

