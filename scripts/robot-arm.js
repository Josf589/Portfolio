/**
 * ROBOTIC ARM 3D KINEMATICS ENGINE
 * Joseph Varghese — Engineering OS
 * Powered by Three.js
 */

import * as THREE from '../assets/vendor/three.module.js';

export class RobotArmController {
  constructor(canvasContainerId, canvasId) {
    this.container = document.getElementById(canvasContainerId);
    this.canvas = document.getElementById(canvasId);
    
    if (!this.container || !this.canvas) return;

    this.mode = 'mouse'; // 'mouse' | 'manual' | 'auto'
    this.targetPos = new THREE.Vector3(2.5, 3.0, 2.0);
    this.currentEndEffector = new THREE.Vector3();
    
    // Joint angles (in radians)
    this.angles = {
      base: 0.4,
      shoulder: 0.5,
      elbow: -0.6,
      wrist: 0.2,
      gripper: 0.08
    };

    // Telemetry DOM elements
    this.domJ1 = document.getElementById('telemetryJ1');
    this.domJ2 = document.getElementById('telemetryJ2');
    this.domJ3 = document.getElementById('telemetryJ3');
    this.domXYZ = document.getElementById('telemetryXYZ');
    this.domGripper = document.getElementById('telemetryGripper');
    
    // Sliders
    this.sliderBase = document.getElementById('sliderBase');
    this.sliderShoulder = document.getElementById('sliderShoulder');
    this.sliderElbow = document.getElementById('sliderElbow');
    this.sliderGripper = document.getElementById('sliderGripper');

    this.mouse = { x: 0, y: 0, isHovering: false, isDragging: false, prevX: 0, prevY: 0 };
    this.cameraRotation = { theta: 0.6, phi: 0.4, distance: 9.5 };

    this.initScene();
    this.buildRobot();
    this.setupEvents();
    this.animate(0);
  }

  initScene() {
    const width = this.container.clientWidth || 600;
    const height = this.container.clientHeight || 450;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x080B09, 0.035);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.updateCameraPosition();

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x29352C, 1.8);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xF2F5EF, 2.2);
    dirLight.position.set(6, 12, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    this.scene.add(dirLight);

    // Lime accent rim lights
    const limeRimLight = new THREE.PointLight(0xB7F36B, 3.5, 15);
    limeRimLight.position.set(-4, 3, -4);
    this.scene.add(limeRimLight);

    const groundGlow = new THREE.PointLight(0xB7F36B, 1.2, 8);
    groundGlow.position.set(0, 0.5, 0);
    this.scene.add(groundGlow);

    // Coordinate Grid
    const gridHelper = new THREE.GridHelper(16, 24, 0xB7F36B, 0x29352C);
    gridHelper.position.y = 0;
    this.scene.add(gridHelper);

    // Target concentric circles on ground
    const circleGeo = new THREE.RingGeometry(1.8, 1.84, 48);
    const circleMat = new THREE.MeshBasicMaterial({ color: 0xB7F36B, side: THREE.DoubleSide, opacity: 0.35, transparent: true });
    const ring = new THREE.Mesh(circleGeo, circleMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    this.scene.add(ring);

    const circleGeo2 = new THREE.RingGeometry(3.6, 3.64, 48);
    const ring2 = new THREE.Mesh(circleGeo2, circleMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.02;
    this.scene.add(ring2);
  }

  buildRobot() {
    // Materials
    this.matDarkMetal = new THREE.MeshStandardMaterial({
      color: 0x141D17,
      metalness: 0.85,
      roughness: 0.3,
    });

    this.matAlloy = new THREE.MeshStandardMaterial({
      color: 0x2A382F,
      metalness: 0.9,
      roughness: 0.25,
    });

    this.matLimeAccent = new THREE.MeshStandardMaterial({
      color: 0xB7F36B,
      emissive: 0xB7F36B,
      emissiveIntensity: 0.45,
      metalness: 0.5,
      roughness: 0.2,
    });

    this.matGripper = new THREE.MeshStandardMaterial({
      color: 0x3E5343,
      metalness: 0.7,
      roughness: 0.3,
    });

    // 1. Robot Base Pedestal
    this.robotRoot = new THREE.Group();
    this.scene.add(this.robotRoot);

    const basePedestalGeo = new THREE.CylinderGeometry(1.2, 1.4, 0.4, 32);
    const basePedestal = new THREE.Mesh(basePedestalGeo, this.matDarkMetal);
    basePedestal.position.y = 0.2;
    basePedestal.receiveShadow = true;
    basePedestal.castShadow = true;
    this.robotRoot.add(basePedestal);

    // Pedestal accent ring
    const ringGeo = new THREE.TorusGeometry(1.22, 0.04, 16, 48);
    const ringMesh = new THREE.Mesh(ringGeo, this.matLimeAccent);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 0.38;
    this.robotRoot.add(ringMesh);

    // 2. Turntable Joint (Yaw theta1)
    this.joint1 = new THREE.Group();
    this.joint1.position.y = 0.4;
    this.robotRoot.add(this.joint1);

    const turntableGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.45, 32);
    const turntable = new THREE.Mesh(turntableGeo, this.matAlloy);
    turntable.position.y = 0.225;
    turntable.castShadow = true;
    this.joint1.add(turntable);

    // Turntable upright stanchions
    const stanchionGeo = new THREE.BoxGeometry(0.4, 0.9, 0.7);
    const stanchionL = new THREE.Mesh(stanchionGeo, this.matDarkMetal);
    stanchionL.position.set(-0.35, 0.7, 0);
    stanchionL.castShadow = true;
    this.joint1.add(stanchionL);

    const stanchionR = new THREE.Mesh(stanchionGeo, this.matDarkMetal);
    stanchionR.position.set(0.35, 0.7, 0);
    stanchionR.castShadow = true;
    this.joint1.add(stanchionR);

    // 3. Shoulder Joint (Pitch theta2)
    this.joint2 = new THREE.Group();
    this.joint2.position.set(0, 0.95, 0);
    this.joint1.add(this.joint2);

    const pivotCapGeo = new THREE.CylinderGeometry(0.38, 0.38, 1.0, 24);
    const pivotCap = new THREE.Mesh(pivotCapGeo, this.matLimeAccent);
    pivotCap.rotation.z = Math.PI / 2;
    pivotCap.castShadow = true;
    this.joint2.add(pivotCap);

    // Lower Arm Link (Twin carbon spars)
    this.link1Length = 2.4;
    const sparGeo = new THREE.BoxGeometry(0.18, this.link1Length, 0.28);
    const sparL = new THREE.Mesh(sparGeo, this.matAlloy);
    sparL.position.set(-0.24, this.link1Length / 2, 0);
    sparL.castShadow = true;
    this.joint2.add(sparL);

    const sparR = new THREE.Mesh(sparGeo, this.matAlloy);
    sparR.position.set(0.24, this.link1Length / 2, 0);
    sparR.castShadow = true;
    this.joint2.add(sparR);

    // Cross braces
    const braceGeo = new THREE.BoxGeometry(0.4, 0.1, 0.25);
    const brace1 = new THREE.Mesh(braceGeo, this.matDarkMetal);
    brace1.position.set(0, this.link1Length * 0.4, 0);
    this.joint2.add(brace1);
    const brace2 = new THREE.Mesh(braceGeo, this.matDarkMetal);
    brace2.position.set(0, this.link1Length * 0.8, 0);
    this.joint2.add(brace2);

    // 4. Elbow Joint (Pitch theta3)
    this.joint3 = new THREE.Group();
    this.joint3.position.set(0, this.link1Length, 0);
    this.joint2.add(this.joint3);

    const elbowPivotGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.8, 24);
    const elbowPivot = new THREE.Mesh(elbowPivotGeo, this.matLimeAccent);
    elbowPivot.rotation.z = Math.PI / 2;
    elbowPivot.castShadow = true;
    this.joint3.add(elbowPivot);

    // Upper Forearm Link
    this.link2Length = 2.0;
    const forearmGeo = new THREE.BoxGeometry(0.32, this.link2Length, 0.32);
    const forearm = new THREE.Mesh(forearmGeo, this.matDarkMetal);
    forearm.position.set(0, this.link2Length / 2, 0);
    forearm.castShadow = true;
    this.joint3.add(forearm);

    // Cable sleeve detail along forearm
    const cableGeo = new THREE.CylinderGeometry(0.04, 0.04, this.link2Length * 0.9, 12);
    const cable = new THREE.Mesh(cableGeo, this.matLimeAccent);
    cable.position.set(0.2, this.link2Length / 2, 0.2);
    this.joint3.add(cable);

    // 5. Wrist Joint (Pitch theta4)
    this.joint4 = new THREE.Group();
    this.joint4.position.set(0, this.link2Length, 0);
    this.joint3.add(this.joint4);

    const wristPivotGeo = new THREE.SphereGeometry(0.25, 16, 16);
    const wristPivot = new THREE.Mesh(wristPivotGeo, this.matAlloy);
    wristPivot.castShadow = true;
    this.joint4.add(wristPivot);

    // Tool Flange
    const flangeGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.2, 20);
    const flange = new THREE.Mesh(flangeGeo, this.matDarkMetal);
    flange.position.y = 0.15;
    this.joint4.add(flange);

    // 6. Pneumatic End Effector (Parallel Gripper)
    this.gripperBase = new THREE.Group();
    this.gripperBase.position.y = 0.25;
    this.joint4.add(this.gripperBase);

    const gripperBodyGeo = new THREE.BoxGeometry(0.65, 0.2, 0.35);
    const gripperBody = new THREE.Mesh(gripperBodyGeo, this.matAlloy);
    gripperBody.castShadow = true;
    this.gripperBase.add(gripperBody);

    // Finger left
    const fingerGeo = new THREE.BoxGeometry(0.08, 0.45, 0.15);
    this.fingerL = new THREE.Mesh(fingerGeo, this.matGripper);
    this.fingerL.position.set(-0.18, 0.3, 0);
    this.fingerL.castShadow = true;
    this.gripperBase.add(this.fingerL);

    // Finger right
    this.fingerR = new THREE.Mesh(fingerGeo, this.matGripper);
    this.fingerR.position.set(0.18, 0.3, 0);
    this.fingerR.castShadow = true;
    this.gripperBase.add(this.fingerR);

    // Laser pointer guide
    const laserMat = new THREE.LineBasicMaterial({ color: 0xB7F36B, transparent: true, opacity: 0.65 });
    const laserPoints = [new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0, 3.5, 0)];
    const laserGeo = new THREE.BufferGeometry().setFromPoints(laserPoints);
    this.laserLine = new THREE.Line(laserGeo, laserMat);
    this.gripperBase.add(this.laserLine);
  }

  setupEvents() {
    // Mode toggles
    const btnMouse = document.getElementById('armModeMouse');
    const btnAuto = document.getElementById('armModeAuto');
    const btnManual = document.getElementById('armModeManual');
    const slidersPanel = document.getElementById('armSliders');

    if (btnMouse && btnAuto && btnManual) {
      btnMouse.addEventListener('click', () => {
        this.setMode('mouse');
        btnMouse.classList.add('active');
        btnAuto.classList.remove('active');
        btnManual.classList.remove('active');
        if (slidersPanel) slidersPanel.classList.remove('show');
      });

      btnAuto.addEventListener('click', () => {
        this.setMode('auto');
        btnAuto.classList.add('active');
        btnMouse.classList.remove('active');
        btnManual.classList.remove('active');
        if (slidersPanel) slidersPanel.classList.remove('show');
      });

      btnManual.addEventListener('click', () => {
        this.setMode('manual');
        btnManual.classList.add('active');
        btnMouse.classList.remove('active');
        btnAuto.classList.remove('active');
        if (slidersPanel) slidersPanel.classList.add('show');
      });
    }

    // Canvas mouse events
    this.container.addEventListener('mousemove', (e) => {
      const rect = this.container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.mouse.x = x;
      this.mouse.y = y;
      this.mouse.isHovering = true;

      if (this.mouse.isDragging) {
        const deltaX = e.clientX - this.mouse.prevX;
        const deltaY = e.clientY - this.mouse.prevY;
        this.cameraRotation.theta -= deltaX * 0.008;
        this.cameraRotation.phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, this.cameraRotation.phi - deltaY * 0.008));
        this.updateCameraPosition();
      }

      this.mouse.prevX = e.clientX;
      this.mouse.prevY = e.clientY;
    });

    this.container.addEventListener('mousedown', (e) => {
      this.mouse.isDragging = true;
      this.mouse.prevX = e.clientX;
      this.mouse.prevY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      this.mouse.isDragging = false;
    });

    this.container.addEventListener('mouseleave', () => {
      this.mouse.isHovering = false;
    });

    // Manual slider inputs
    if (this.sliderBase) {
      this.sliderBase.addEventListener('input', (e) => {
        if (this.mode === 'manual') this.angles.base = (parseFloat(e.target.value) * Math.PI) / 180;
      });
    }
    if (this.sliderShoulder) {
      this.sliderShoulder.addEventListener('input', (e) => {
        if (this.mode === 'manual') this.angles.shoulder = (parseFloat(e.target.value) * Math.PI) / 180;
      });
    }
    if (this.sliderElbow) {
      this.sliderElbow.addEventListener('input', (e) => {
        if (this.mode === 'manual') this.angles.elbow = (parseFloat(e.target.value) * Math.PI) / 180;
      });
    }
    if (this.sliderGripper) {
      this.sliderGripper.addEventListener('input', (e) => {
        if (this.mode === 'manual') this.angles.gripper = parseFloat(e.target.value) * 0.002;
      });
    }

    // Resize
    window.addEventListener('resize', () => {
      this.onResize();
    });
  }

  setMode(mode) {
    this.mode = mode;
  }

  updateCameraPosition() {
    const x = this.cameraRotation.distance * Math.sin(this.cameraRotation.theta) * Math.cos(this.cameraRotation.phi);
    const y = this.cameraRotation.distance * Math.sin(this.cameraRotation.phi) + 1.2;
    const z = this.cameraRotation.distance * Math.cos(this.cameraRotation.theta) * Math.cos(this.cameraRotation.phi);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(0, 1.8, 0);
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  updateKinematics(time) {
    if (this.mode === 'mouse') {
      // Aim based on mouse coordinates
      const targetBase = this.mouse.x * 1.4;
      const targetShoulder = 0.3 + (this.mouse.y + 1) * 0.4;
      const targetElbow = -0.4 - (this.mouse.y + 1) * 0.35;
      const targetWrist = 0.2 + this.mouse.y * 0.3;

      // Smooth damping (low-pass filter)
      this.angles.base += (targetBase - this.angles.base) * 0.08;
      this.angles.shoulder += (targetShoulder - this.angles.shoulder) * 0.08;
      this.angles.elbow += (targetElbow - this.angles.elbow) * 0.08;
      this.angles.wrist += (targetWrist - this.angles.wrist) * 0.08;

      // Dynamic gripper breathing
      this.angles.gripper = 0.08 + Math.sin(time * 0.003) * 0.04;
    } else if (this.mode === 'auto') {
      // Automated industrial pick and place motion sequence
      const t = time * 0.0015;
      this.angles.base = Math.sin(t) * 1.1;
      this.angles.shoulder = 0.5 + Math.sin(t * 1.3) * 0.4;
      this.angles.elbow = -0.7 + Math.cos(t * 1.3) * 0.35;
      this.angles.wrist = 0.3 + Math.sin(t * 1.5) * 0.25;
      this.angles.gripper = Math.sin(t * 2) > 0.2 ? 0.14 : 0.02;
    }

    // Apply angles to joints
    this.joint1.rotation.y = this.angles.base;
    this.joint2.rotation.z = this.angles.shoulder;
    this.joint3.rotation.z = this.angles.elbow;
    this.joint4.rotation.z = this.angles.wrist;

    // Apply gripper finger separation
    this.fingerL.position.x = -0.12 - this.angles.gripper;
    this.fingerR.position.x = 0.12 + this.angles.gripper;

    // Compute end effector world position for telemetry
    this.gripperBase.getWorldPosition(this.currentEndEffector);

    // Update Telemetry Display
    this.updateTelemetry();
  }

  updateTelemetry() {
    const degBase = (this.angles.base * 180 / Math.PI).toFixed(1);
    const degShoulder = (this.angles.shoulder * 180 / Math.PI).toFixed(1);
    const degElbow = (this.angles.elbow * 180 / Math.PI).toFixed(1);

    if (this.domJ1) this.domJ1.textContent = `${degBase}°`;
    if (this.domJ2) this.domJ2.textContent = `${degShoulder}°`;
    if (this.domJ3) this.domJ3.textContent = `${degElbow}°`;

    if (this.domXYZ) {
      const x = (this.currentEndEffector.x || 0).toFixed(2);
      const y = (this.currentEndEffector.y || 0).toFixed(2);
      const z = (this.currentEndEffector.z || 0).toFixed(2);
      this.domXYZ.textContent = `[${x}, ${y}, ${z}]`;
    }

    if (this.domGripper) {
      this.domGripper.textContent = this.angles.gripper > 0.06 ? 'OPEN' : 'CLAMPED';
      this.domGripper.style.color = this.angles.gripper > 0.06 ? '#B7F36B' : '#F5B041';
    }
  }

  animate(time) {
    requestAnimationFrame((t) => this.animate(t));
    this.updateKinematics(time);
    this.renderer.render(this.scene, this.camera);
  }
}

