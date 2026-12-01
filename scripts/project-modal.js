/**
 * PROJECT DETAIL MODAL CONTROLLER
 * Interactive System Architecture Viewer
 */

export const PROJECT_DATA = {
  turret: {
    id: 'SYS-A // DEF-01',
    code: 'PROJECT A',
    title: 'Autonomous Fire Detection & Suppression Turret',
    award: null,
    status: 'SYSTEM PROTOTYPE // TESTED',
    summary: 'A ceiling-mounted automated system designed to detect fire and orient a suppression mechanism toward the detected location.',
    overview: 'This project addresses rapid automated fire response in industrial environments where manual response is hazardous or delayed. The system integrates computer vision for early flame detection with high-precision electromechanical positioning to orient a high-pressure suppression nozzle directly at the ignition source in real time.',
    technologies: ['ESP32 DevKit V1', 'YOLOv5', 'Python', 'NEMA 23 Stepper Motor', 'TB6600 Driver', 'MG996R Servo Motors', 'High-Pressure Pump System'],
    architecture: [
      { step: '01. ACQUISITION', name: 'Vision Pipeline', detail: 'Real-time video feed analyzed via YOLOv5 custom flame model' },
      { step: '02. PROCESSING', name: 'Coordinate Extractor', detail: 'Computes target centroid coordinates (X, Y) and angular deltas' },
      { step: '03. COMM LINK', name: 'Serial UART Interface', detail: 'Transmits delta angles to ESP32 microcontroller at 115200 baud' },
      { step: '04. ACTUATION', name: 'Dual-Axis Motion', detail: 'NEMA 23 via TB6600 for azimuth rotation, MG996R servo for elevation' },
      { step: '05. SUPPRESSION', name: 'Pump & Solenoid', detail: 'High-pressure pump pressurized delivery nozzle triggered via relay' }
    ],
    hardwareSpecs: [
      { component: 'Microcontroller', spec: 'ESP32 DevKit V1 (Tensilica Xtensa Dual-Core, 240MHz)', role: 'Motion calculation & peripheral driver' },
      { component: 'Vision Host', spec: 'Python 3.x with PyTorch / YOLOv5 engine', role: 'Real-time object detection and centroid tracking' },
      { component: 'Azimuth Drive', spec: 'NEMA 23 Stepper Motor (1.8° step angle, 1.26 Nm)', role: '360° continuous pan positioning' },
      { component: 'Stepper Driver', spec: 'TB6600 Stepper Driver (1/16 microstepping, 4A max)', role: 'Low-vibration microstepping pulse generation' },
      { component: 'Elevation Drive', spec: 'MG996R Metal Gear Servo (11 kg-cm torque)', role: 'Precision vertical pitch orientation' },
      { component: 'Extinguishing Unit', spec: '12V High-Pressure Diaphragm Pump with Solenoid Valve', role: 'Targeted water/suppressant discharge' }
    ]
  },

  skimmer: {
    id: 'SYS-B // ENV-02',
    code: 'PROJECT B',
    title: 'Wireless Oil Skimmer Robot',
    award: null,
    status: 'SURFACE ROBOT // OPERATIONAL',
    summary: 'A remotely monitored and controlled robotic system for oil collection from water surfaces.',
    overview: 'Engineered for marine oil spill containment and water surface cleanup, this autonomous/semi-autonomous floating robotic platform traverses water surfaces to separate floating hydrocarbons from water via an oleophilic collection system.',
    technologies: ['ESP32', 'Blynk IoT', 'L298N Motor Drivers', 'JSN-SR04T Ultrasonic Sensor', 'Oleophilic Drum'],
    architecture: [
      { step: '01. TELEMETRY', name: 'IoT Control Hub', detail: 'ESP32 Wi-Fi interface connected to Blynk IoT mobile dashboard' },
      { step: '02. PROPULSION', name: 'Differential Drive', detail: 'Dual waterproof DC thruster motors governed by L298N H-Bridge' },
      { step: '03. SENSING', name: 'Obstacle Detection', detail: 'JSN-SR04T waterproof sonar measures obstacle clearance distance' },
      { step: '04. RECOVERY', name: 'Skimming Mechanism', detail: 'Rotating drum recovers surface film into internal containment tank' }
    ],
    hardwareSpecs: [
      { component: 'Control Core', spec: 'ESP32 Dual-Core Wi-Fi/BLE MCU', role: 'Remote telemetry & motor PWM control' },
      { component: 'Drive Electronics', spec: 'L298N Dual H-Bridge Motor Driver', role: 'Differential steering and bidirectional motor drive' },
      { component: 'Distance Sensor', spec: 'JSN-SR04T Waterproof Ultrasonic Sensor', role: 'Contactless water surface barrier detection (20-450cm)' },
      { component: 'Collection Unit', spec: 'DC Geared Motor with Oleophilic Drum & Scraper Blade', role: 'Hydrocarbon pickup without water emulsion' },
      { component: 'Connectivity', spec: 'Blynk IoT Mobile Dashboard over 2.4GHz Wi-Fi', role: 'Real-time steering override and battery monitoring' }
    ]
  },

  greywater: {
    id: 'SYS-C // ECO-03',
    code: 'PROJECT C',
    title: 'Biochar Integrated Greywater Filtration System',
    award: '★ Best Civil Engineering Project at SRISHTI',
    status: 'AWARD WINNER // VERIFIED',
    summary: 'An IoT-assisted greywater filtration and monitoring system integrating biochar filtration and sensor-based water management.',
    overview: 'A multidisciplinary engineering project combining sustainable civil engineering principles with advanced electronics. The system channels domestic greywater through a biochar filtration column while continuously analyzing key environmental water quality parameters (pH, TDS, Turbidity) to confirm safety and recycling suitability.',
    technologies: ['ESP32', 'pH Sensor', 'TDS Sensor', 'Turbidity Sensor', 'Ultrasonic Sensors', 'Biochar Filtration'],
    architecture: [
      { step: '01. FILTRATION', name: 'Biochar Matrix', detail: 'Multi-layered activated biochar column adsorbing toxins and organics' },
      { step: '02. SAMPLING', name: 'Analytical Probe Manifold', detail: 'Analog sensors measure pH, total dissolved solids, and cloudiness' },
      { step: '03. LEVEL SENSE', name: 'Ultrasonic Reservoir Ping', detail: 'Non-contact tank volume calculation and overflow protection' },
      { step: '04. AUTOMATION', name: 'Solenoid Cycling', detail: 'Automated valve routing based on calibrated water quality thresholds' }
    ],
    hardwareSpecs: [
      { component: 'Controller', spec: 'ESP32 32-bit Microcontroller', role: 'Multi-channel ADC reading and sensor calibration' },
      { component: 'pH Sensor', spec: 'Analog pH Probe & Signal Conditioning Board (0-14 pH)', role: 'Continuous acidity/alkalinity monitoring' },
      { component: 'TDS Sensor', spec: 'Analog Total Dissolved Solids Meter (0-1000 ppm)', role: 'Electrical conductivity & dissolved purity validation' },
      { component: 'Turbidity Sensor', spec: 'Optical Nephelometric Turbidity Sensor', role: 'Suspended particulate and water clarity grading' },
      { component: 'Tank Sensor', spec: 'HC-SR04 / Ultrasonic Depth Ping', role: 'Reservoir inflow and outflow volume regulation' },
      { component: 'Filter Substrate', spec: 'Engineered Pyrolyzed Biomass (Biochar)', role: 'High surface area heavy metal & impurity adsorption' }
    ]
  },

  autoterra: {
    id: 'SYS-D // CON-04',
    code: 'PROJECT D',
    title: 'AutoTerra — Sustainable Smart Infrastructure Concept',
    award: null,
    status: 'CONCEPT DEVELOPMENT',
    summary: 'Environmental automation and sustainable smart infrastructure concept development.',
    overview: 'AutoTerra is an exploratory engineering concept focused on developing autonomous, decentralized resource management systems for urban and agricultural settings. (Note: Clearly identified as concept development, not a deployed physical installation).',
    technologies: ['Smart Water Management', 'Energy Management', 'Infrastructure Automation', 'Sustainable Urban Systems'],
    architecture: [
      { step: '01. TOPOLOGY', name: 'Mesh Sensor Network', detail: 'Conceptual low-power distributed environmental monitoring nodes' },
      { step: '02. WATER', name: 'Closed-Loop Hydrology', detail: 'Dynamic rainwater and greywater allocation models' },
      { step: '03. ENERGY', name: 'Microgrid Profiling', detail: 'Demand-response optimization for renewable energy storage' },
      { step: '04. CONTROL', name: 'Decentralized Logic', detail: 'Edge-computed valve manifolds and smart pump coordination' }
    ],
    hardwareSpecs: [
      { component: 'Architecture Mode', spec: 'Concept Study & System Modeling', role: 'Theoretical framework & system state models' },
      { component: 'Primary Focus 1', spec: 'Smart Water Management Systems', role: 'Minimizing distribution losses through dynamic metering' },
      { component: 'Primary Focus 2', spec: 'Energy Flow Optimization', role: 'Solar buffer storage integration and load balancing' },
      { component: 'Primary Focus 3', spec: 'Infrastructure Automation Protocols', role: 'Standardized telemetry exchange for smart civic utilities' }
    ]
  },

  baja: {
    id: 'SYS-E // MECH-05',
    code: 'SPECIAL PROJECT',
    title: 'Collegiate BAJA Vehicle Design Involvement',
    award: null,
    status: 'COMPETITION VEHICLE DESIGN',
    summary: 'Engineering design and multidisciplinary integration involvement in collegiate all-terrain BAJA competition vehicle development.',
    overview: 'Hands-on participation in the engineering and physical packaging of an all-terrain BAJA racing prototype. Contributed to structural layout, suspension kinematics evaluation, driver ergonomics, and electrical telemetry instrument mounting.',
    technologies: ['SolidWorks CAD', 'Vehicle Dynamics', 'Structural Packaging', 'Sensor Instrumentation', 'Chassis Integration'],
    architecture: [
      { step: '01. CAD MODELING', name: 'SolidWorks Assembly', detail: '3D packaging and clearance verification of frame members' },
      { step: '02. KINEMATICS', name: 'Suspension Geometry', detail: 'Analysis of roll center, camber gain, and travel articulation' },
      { step: '03. PACKAGING', name: 'Powertrain & Ergonomics', detail: 'Space allocation for drivetrain, driver safety cell, and controls' },
      { step: '04. INSTRUMENTATION', name: 'Telemetry Mounting', detail: 'Vibration-isolated brackets for speed, rpm, and temperature sensors' }
    ],
    hardwareSpecs: [
      { component: 'CAD Platform', spec: 'Dassault Systèmes SolidWorks', role: 'Parametric frame and component packaging' },
      { component: 'Vehicle Category', spec: 'All-Terrain Collegiate Off-Road Vehicle', role: 'Dynamic competition prototype' },
      { component: 'Integration Focus', spec: 'Chassis, Suspension Articulation & Telemetry', role: 'Ensuring structural clearances and instrumentation stability' }
    ]
  }
};

export class ProjectModalController {
  constructor(backdropId, dialogId) {
    this.backdrop = document.getElementById(backdropId);
    this.dialog = document.getElementById(dialogId);
    this.currentProjectKey = null;

    this.init();
  }

  init() {
    if (!this.backdrop || !this.dialog) return;

    // Close button
    const closeBtn = document.getElementById('modalCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Click outside backdrop
    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) {
        this.close();
      }
    });

    // ESC key listener
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.backdrop.classList.contains('open')) {
        this.close();
      }
    });

    // Wire up project "Inspect System Architecture" buttons
    const inspectBtns = document.querySelectorAll('[data-inspect-project]');
    inspectBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const projectKey = btn.getAttribute('data-inspect-project');
        if (projectKey && PROJECT_DATA[projectKey]) {
          this.open(projectKey);
        }
      });
    });
  }

  open(projectKey) {
    const data = PROJECT_DATA[projectKey];
    if (!data) return;

    this.currentProjectKey = projectKey;

    // Fill DOM elements
    const sysIdEl = document.getElementById('modalSysId');
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');

    if (sysIdEl) sysIdEl.textContent = `${data.code} // ${data.id}`;
    if (titleEl) titleEl.textContent = data.title;

    // Render Body
    if (bodyEl) {
      let awardHtml = '';
      if (data.award) {
        awardHtml = `<div class="project-award-badge" style="align-self: flex-start; margin-bottom: 0.5rem;">${data.award}</div>`;
      }

      let archFlowHtml = '';
      data.architecture.forEach((item, index) => {
        archFlowHtml += `
          <div class="flow-step-node">
            <span class="flow-step-tag">${item.step}</span>
            <div class="flow-step-name">${item.name}</div>
            <div class="flow-step-detail">${item.detail}</div>
          </div>
        `;
        if (index < data.architecture.length - 1) {
          archFlowHtml += `<div class="flow-arrow">&rarr;</div>`;
        }
      });

      let specsRowsHtml = '';
      data.hardwareSpecs.forEach((spec) => {
        specsRowsHtml += `
          <tr>
            <td class="highlight">${spec.component}</td>
            <td>${spec.spec}</td>
            <td style="color: var(--text-muted); font-size: 0.78rem;">${spec.role}</td>
          </tr>
        `;
      });

      let techTagsHtml = data.technologies.map(t => `<span class="tech-tag lime">${t}</span>`).join(' ');

      bodyEl.innerHTML = `
        ${awardHtml}
        
        <div>
          <div class="modal-section-title">01. SYSTEM PURPOSE & CONTEXT</div>
          <p class="modal-overview-text">${data.overview}</p>
        </div>

        <div class="schematic-box">
          <div class="schematic-box-header">
            <span>FUNCTIONAL CONTROL PIPELINE // BLOCK DIAGRAM</span>
            <span style="color: var(--accent-lime);">${data.status}</span>
          </div>
          <div class="schematic-flow-row">
            ${archFlowHtml}
          </div>
        </div>

        <div>
          <div class="modal-section-title">02. BILL OF MATERIALS & HARDWARE ARCHITECTURE</div>
          <table class="specs-table">
            <thead>
              <tr>
                <th style="width: 25%;">SUBSYSTEM</th>
                <th style="width: 45%;">HARDWARE SPECIFICATION</th>
                <th style="width: 30%;">ENGINEERING FUNCTION</th>
              </tr>
            </thead>
            <tbody>
              ${specsRowsHtml}
            </tbody>
          </table>
        </div>

        <div>
          <div class="modal-section-title">03. INTEGRATED TECHNOLOGIES</div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
            ${techTagsHtml}
          </div>
        </div>
      `;
    }

    this.backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
}

