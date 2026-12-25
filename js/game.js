(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});
  const STORAGE_KEY = 'fourwheel_rush_save_v1';
  const TMP_DESIRED_POS = new THREE.Vector3();
  const TMP_DESIRED_LOOK = new THREE.Vector3();

  const BOT_DIFFICULTIES = {
    easy: {
      id: 'easy',
      label: 'Santai',
      speedMult: 0.82,
      throttle: 0.86,
      steerGain: 1.5,
      steerSmooth: 7,
      boostThreshold: 72,
      jumpChance: 0.14,
      dodgeStrength: 0.3,
      itemCdMin: 5.5,
      itemCdSpan: 4.0,
      coinMult: 0.8,
      desc: 'Bot santai & ramah pemula (0.8x bonus koin).',
    },
    normal: {
      id: 'normal',
      label: 'Normal',
      speedMult: 0.96,
      throttle: 0.95,
      steerGain: 1.95,
      steerSmooth: 10,
      boostThreshold: 40,
      jumpChance: 0.28,
      dodgeStrength: 0.65,
      itemCdMin: 3.0,
      itemCdSpan: 3.5,
      coinMult: 1.0,
      desc: 'Seimbang & seru untuk balapan santai (1.0x koin).',
    },
    hard: {
      id: 'hard',
      label: 'Pro',
      speedMult: 1.08,
      throttle: 1.0,
      steerGain: 2.35,
      steerSmooth: 14,
      boostThreshold: 22,
      jumpChance: 0.45,
      dodgeStrength: 1.0,
      itemCdMin: 1.6,
      itemCdSpan: 2.2,
      coinMult: 1.35,
      desc: 'Agresif, rajin boost & menghindar (1.35x koin).',
    },
  };

  const BOT_PROFILES = [
    { name: 'RakaTurbo', rig: 'sport', charModel: 'char_male', color: 0x00d2ff, skill: 0.96, lane: -3.2 },
    { name: 'BudiWheelie', rig: 'classic', charModel: 'char_male', color: 0x22c55e, skill: 0.91, lane: -1.6 },
    { name: 'SintaDrift', rig: 'gamer', charModel: 'char_female', color: 0xec4899, skill: 0.99, lane: 1.6 },
    { name: 'JokoRocket', rig: 'rocket', charModel: 'char_male', color: 0xeab308, skill: 0.94, lane: 3.2 },
    { name: 'DikaPro', rig: 'gold', charModel: 'char_female', color: 0x8b5cf6, skill: 0.89, lane: 4.6 },
  ];

  const ACHIEVEMENTS = [
    { id: 'first_finish', title: 'Garis Finish Pertama', desc: 'Selesaikan 1 lintasan apa saja.', reward: 50 },
    { id: 'champion', title: 'Juara Sejati', desc: 'Menangkan Juara 1 melawan 5 bot AI.', reward: 100 },
    { id: 'stunt_pro', title: 'Raja Udara', desc: 'Lakukan Air Stunt di udara hingga mendarat mulus.', reward: 60 },
    { id: 'hardcore_win', title: 'Pendaki Hardcore', desc: 'Taklukkan lintasan dalam mode Hardcore Climb.', reward: 150 },
    { id: 'volcano_king', title: 'Penakluk Kawah', desc: 'Selesaikan lintasan Volcano Turbo Spire.', reward: 120 },
    { id: 'collector', title: 'Kolektor Garasi', desc: 'Miliki minimal 3 kursi roda di garasi.', reward: 80 },
  ];

  function loadSave() {
    const defaults = {
      coins: 0,
      unlockedRigs: ['classic'],
      equippedRig: 'classic',
      unlockedHats: ['none'],
      equippedHat: 'none',
      achievements: [],
      playerName: 'Pembalap',
      driverColor: 'orange',
      muted: false,
      music: 'on',
      touchMode: 'auto',
      quality: 'high',
      botLevel: 'normal',
      records: {},
    };
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return Object.assign(defaults, parsed, {
        unlockedRigs: Array.isArray(parsed.unlockedRigs) && parsed.unlockedRigs.length ? parsed.unlockedRigs : ['classic'],
        unlockedHats: Array.isArray(parsed.unlockedHats) && parsed.unlockedHats.length ? parsed.unlockedHats : ['none'],
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
        records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      });
    } catch (_e) {
      return defaults;
    }
  }

  function writeSave(save) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_e) {
      // Ignore storage quota errors
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
  }

  class FourWheelGame {
    constructor() {
      this.save = loadSave();
      this.courses = FourWheel.courses.getCourseList();
      this.selectedCourseIdx = 0;
      this.mode = 'race'; // 'race' | 'hardcore'
      this.state = 'menu'; // 'menu' | 'countdown' | 'playing' | 'paused' | 'finished'

      this.isTouchDevice =
        'ontouchstart' in global || (global.navigator && global.navigator.maxTouchPoints > 0);

      this.simTime = 0;
      this.raceTime = 0;
      this.countdownTimer = 0;
      this.lastCountdownStep = -1;
      this.sessionCoins = 0;
      this.cameraShake = 0;
      this.hitstopTimer = 0;
      this.camOrbitYaw = 0;
      this.camOrbitPitch = 0;
      this.finishWaveTimer = 0;
      this.finishModalDelay = 0;
      this.finishActionsDelay = 0;
      this.finishOrbitAngle = 0;
      this.toastTimer = 0;
      this.maxHeightReached = 0;
      this.stuntCombo = 0;
      this.stuntComboTimer = 0;
      this.bestStuntCombo = 0;

      // Input state
      this.keys = {};
      this.joyInput = { x: 0, y: 0, active: false, id: null, startX: 0, startY: 0 };
      this.touchButtons = { jump: false, boost: false };
      this.mouseDrag = { active: false, lastX: 0, lastY: 0, moved: false };
      this.touchOrbit = { id: null, lastX: 0, lastY: 0 };

      this.racers = [];
      this.projectiles = [];
      this.playerRacer = null;
      this.ghostRecorder = new FourWheel.ghost.GhostRecorder();
      this.ghostPlayer = null;

      this._cacheDom();
      this._initThree();
      this._bindUI();
      this._bindControls();
      this._applyPreferences();
      this._renderMenu();
      this._loadCoursePreview(this.courses[this.selectedCourseIdx]);

      this.el.bootOverlay.classList.add('hidden');
      this.el.menuScreen.classList.remove('hidden');

      this.lastFrameTime = performance.now();
      this.accumulator = 0;
      this.fpsSampleTimer = 0;
      this.fpsFrameCount = 0;
      this.autoDowngraded = false;
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _cacheDom() {
      const q = (id) => document.getElementById(id);
      this.el = {
        canvas: q('game-canvas'),
        speedLines: q('speed-lines'),
        impactFlash: q('impact-flash'),
        bootOverlay: q('boot-overlay'),
        bootError: q('boot-error'),
        btnRetryBoot: q('btn-retry-boot'),
        menuScreen: q('menu-screen'),
        menuCoins: q('menu-coins'),
        btnMuteMenu: q('btn-mute-menu'),
        btnFullscreenMenu: q('btn-fullscreen-menu'),
        courseList: q('course-list'),
        modeDesc: q('mode-desc'),
        botLevelWrap: q('bot-level-wrap'),
        botLevelDesc: q('bot-level-desc'),
        menuRigName: q('menu-rig-name'),
        statSpeed: q('stat-speed'),
        statHandling: q('stat-handling'),
        statBoost: q('stat-boost'),
        btnPlay: q('btn-play'),
        btnDaily: q('btn-daily'),
        btnGarage: q('btn-garage'),
        btnAchievements: q('btn-achievements'),
        btnLeaderboard: q('btn-leaderboard'),
        btnControls: q('btn-controls'),
        deviceHint: q('device-hint'),
        hud: q('hud'),
        hudPrimaryLabel: q('hud-primary-label'),
        hudPrimaryVal: q('hud-primary-val'),
        hudProgressFill: q('hud-progress-fill'),
        hudCourseTag: q('hud-course-tag'),
        hudTimerVal: q('hud-timer-val'),
        hudGhostGap: q('hud-ghost-gap'),
        hudCombo: q('hud-combo'),
        hudToast: q('hud-toast'),
        hudCoins: q('hud-coins'),
        btnFullscreen: q('btn-fullscreen'),
        btnRespawn: q('btn-respawn'),
        btnMuteHud: q('btn-mute-hud'),
        btnPause: q('btn-pause'),
        hudSpeed: q('hud-speed'),
        hudBoostFill: q('hud-boost-fill'),
        hudGadgetSlot: q('hud-gadget-slot'),
        hudGadgetName: q('hud-gadget-name'),
        countdownOverlay: q('countdown-overlay'),
        countdownText: q('countdown-text'),
        touchControls: q('touch-controls'),
        joystickZone: q('joystick-zone'),
        joystickBase: q('joystick-base'),
        joystickKnob: q('joystick-knob'),
        btnTouchJump: q('btn-touch-jump'),
        btnTouchBoost: q('btn-touch-boost'),
        btnTouchGadget: q('btn-touch-gadget'),
        garageModal: q('garage-modal'),
        garageCoins: q('garage-coins'),
        driverColors: q('driver-colors'),
        driverHats: q('driver-hats'),
        rigGrid: q('rig-grid'),
        btnCloseGarage: q('btn-close-garage'),
        achievementsModal: q('achievements-modal'),
        achievementsGrid: q('achievements-grid'),
        btnCloseAchievements: q('btn-close-achievements'),
        leaderboardModal: q('leaderboard-modal'),
        lbSubtitle: q('lb-subtitle'),
        inputPlayerName: q('input-player-name'),
        leaderboardList: q('leaderboard-list'),
        btnCloseLeaderboard: q('btn-close-leaderboard'),
        controlsModal: q('controls-modal'),
        btnCloseControls: q('btn-close-controls'),
        selectTouchMode: q('select-touch-mode'),
        selectQuality: q('select-quality'),
        selectMusic: q('select-music'),
        pauseModal: q('pause-modal'),
        btnResume: q('btn-resume'),
        btnPauseRespawn: q('btn-pause-respawn'),
        btnRestart: q('btn-restart'),
        btnPauseOptions: q('btn-pause-options'),
        btnQuit: q('btn-quit'),
        resultModal: q('result-modal'),
        finishConfetti: q('finish-confetti'),
        finishBanner: q('finish-banner'),
        finishBannerBadge: q('finish-banner-badge'),
        finishBannerTitle: q('finish-banner-title'),
        finishBannerSub: q('finish-banner-sub'),
        resultActionsLock: q('result-actions-lock'),
        resultLockSec: q('result-lock-sec'),
        resultActions: q('result-actions'),
        resultBadge: q('result-badge'),
        resultTitle: q('result-title'),
        resultSubtitle: q('result-subtitle'),
        resultTime: q('result-time'),
        resultBest: q('result-best'),
        resultCoins: q('result-coins'),
        resultCombo: q('result-combo'),
        btnNextCourse: q('btn-next-course'),
        btnShareResult: q('btn-share-result'),
        btnPlayAgain: q('btn-play-again'),
        btnResultGarage: q('btn-result-garage'),
        btnResultMenu: q('btn-result-menu'),
      };
      this.modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
      this.botLevelBtns = Array.from(document.querySelectorAll('.bot-lvl-btn'));
    }

    _getBotDifficulty() {
      return BOT_DIFFICULTIES[this.save.botLevel] || BOT_DIFFICULTIES.normal;
    }

    _getQualityConfig() {
      const q = this.save.quality || 'high';
      const isSmallOrTouch = this.isTouchDevice || global.innerWidth <= 900;
      const dpr = global.devicePixelRatio || 1;

      if (q === 'low') {
        return {
          mode: 'low',
          enableShadow: false,
          antialias: false,
          pixelRatio: 1.0,
          particleCount: 45,
          maxWorldParticles: 32,
        };
      }
      if (q === 'balanced') {
        return {
          mode: 'balanced',
          enableShadow: false,
          antialias: false,
          pixelRatio: Math.min(dpr, isSmallOrTouch ? 1.15 : 1.25),
          particleCount: 80,
          maxWorldParticles: 64,
        };
      }
      return {
        mode: 'high',
        enableShadow: true,
        antialias: true,
        pixelRatio: Math.min(dpr, isSmallOrTouch ? 1.45 : 1.75),
        particleCount: 140,
        maxWorldParticles: 110,
      };
    }

    _syncFullscreenButtons() {
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      [this.el.btnFullscreen, this.el.btnFullscreenMenu].forEach((btn) => {
        if (!btn) return;
        btn.classList.toggle('active', isFs);
        btn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
        btn.title = isFs ? 'Keluar Layar Penuh' : 'Layar Penuh';
      });
    }

    _toggleFullscreen(forceEnter) {
      const docEl = document.documentElement;
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      if (forceEnter && isFs) return;
      try {
        if (!isFs) {
          if (docEl.requestFullscreen) docEl.requestFullscreen().catch(() => {});
          else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
        } else if (!forceEnter) {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
      } catch (_e) {
        // Ignore browsers blocking fullscreen
      }
    }

    _initThree() {
      const qCfg = this._getQualityConfig();
      const highQ = qCfg.enableShadow;
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.el.canvas,
        antialias: qCfg.antialias,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(qCfg.pixelRatio);
      this.renderer.setSize(global.innerWidth, global.innerHeight, false);
      this.renderer.shadowMap.enabled = highQ;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.94;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(64, global.innerWidth / global.innerHeight, 0.2, 680);
      this.defaultEnvTex = null;
      this.calderaEnvTex = null;
      this.calderaEnvLoading = false;
      this.composer = null;
      this.bloomPass = null;

      // Balanced Sky IBL for crisp metallic sheen without washing out colors
      if (THREE.PMREMGenerator) {
        try {
          const envCanvas = document.createElement('canvas');
          envCanvas.width = 256;
          envCanvas.height = 128;
          const ectx = envCanvas.getContext('2d');
          const eGrad = ectx.createLinearGradient(0, 0, 0, 128);
          eGrad.addColorStop(0.0, '#1d4ed8');
          eGrad.addColorStop(0.48, '#93c5fd');
          eGrad.addColorStop(0.55, '#fde68a');
          eGrad.addColorStop(0.65, '#0369a1');
          eGrad.addColorStop(1.0, '#0f172a');
          ectx.fillStyle = eGrad;
          ectx.fillRect(0, 0, 256, 128);

          const sunSpot = ectx.createRadialGradient(180, 46, 2, 180, 46, 28);
          sunSpot.addColorStop(0, 'rgba(255, 255, 235, 0.9)');
          sunSpot.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
          sunSpot.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ectx.fillStyle = sunSpot;
          ectx.fillRect(0, 0, 256, 128);

          const envTex = new THREE.CanvasTexture(envCanvas);
          envTex.mapping = THREE.EquirectangularReflectionMapping;
          envTex.encoding = THREE.sRGBEncoding;
          const pmrem = new THREE.PMREMGenerator(this.renderer);
          this.defaultEnvTex = pmrem.fromEquirectangular(envTex).texture;
          this.scene.environment = this.defaultEnvTex;
          envTex.dispose();
          pmrem.dispose();
        } catch (_e) {
          // Fallback gracefully if PMREM is unavailable
        }
      }

      // Rich, high-contrast lighting (Ambient + Hemisphere + Directional Sun with Shadow)
      const ambient = new THREE.AmbientLight(0xffffff, 0.35);
      this.ambientLight = ambient;
      this.scene.add(ambient);

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.38);
      this.hemiLight = hemi;
      this.scene.add(hemi);

      const isSmallOrTouch = this.isTouchDevice || global.innerWidth <= 900;
      const shadowSize = highQ ? (isSmallOrTouch ? 1024 : 2048) : 1024;
      this.sunLight = new THREE.DirectionalLight(0xfff5d6, 1.1);
      this.sunLight.position.set(22, 42, 24);
      this.sunLight.castShadow = highQ;
      this.sunLight.shadow.mapSize.width = shadowSize;
      this.sunLight.shadow.mapSize.height = shadowSize;
      this.sunLight.shadow.radius = 2.5;
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 140;
      const d = 32;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0002;
      this.sunLight.shadow.normalBias = 0.04;
      this.scene.add(this.sunLight);
      this.scene.add(this.sunLight.target);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.28);
      rimLight.position.set(-24, 18, -22);
      this.rimLight = rimLight;
      this.scene.add(rimLight);

      this.world = new FourWheel.courses.CourseWorld(this.scene, highQ, qCfg.maxWorldParticles, qCfg.mode);
      this.particles = new FourWheel.wheelchair.ParticleSystem(this.scene, qCfg.particleCount);
      this._initComposer();

      this.camPos = new THREE.Vector3(0, 6, 14);
      this.camLook = new THREE.Vector3(0, 2, -6);

      global.addEventListener('resize', () => this._onResize());
      global.addEventListener('blur', () => {
        this.keys = {};
        this.joyInput.active = false;
        this.touchButtons.jump = false;
        this.touchButtons.boost = false;
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.state === 'playing') {
          this.togglePause(true);
        }
      });
      document.addEventListener('fullscreenchange', () => this._syncFullscreenButtons());
      document.addEventListener('webkitfullscreenchange', () => this._syncFullscreenButtons());
      this._syncFullscreenButtons();
    }

    _initComposer() {
      if (
        !THREE.EffectComposer ||
        !THREE.RenderPass ||
        !THREE.UnrealBloomPass ||
        !THREE.ShaderPass ||
        !THREE.GammaCorrectionShader
      ) {
        return;
      }
      try {
        const w = global.innerWidth;
        const h = global.innerHeight;
        const qCfg = this._getQualityConfig();
        const composer = new THREE.EffectComposer(this.renderer);
        composer.setPixelRatio(qCfg.pixelRatio);
        composer.setSize(w, h);
        const renderPass = new THREE.RenderPass(this.scene, this.camera);
        composer.addPass(renderPass);

        const bloomPass = new THREE.UnrealBloomPass(
          new THREE.Vector2(w, h),
          0.32, // strength: subtle cinematic glow on HDR lava cracks & flame cores only
          0.38, // radius
          0.95  // threshold
        );
        composer.addPass(bloomPass);

        const gammaPass = new THREE.ShaderPass(THREE.GammaCorrectionShader);
        composer.addPass(gammaPass);

        this.composer = composer;
        this.bloomPass = bloomPass;
      } catch (_e) {
        this.composer = null;
        this.bloomPass = null;
      }
    }

    _useBloomComposer() {
      return !!(
        this.composer &&
        this.save.quality === 'high' &&
        !this.autoDowngraded &&
        this.world &&
        this.world.def &&
        this.world.def.theme === 'caldera'
      );
    }

    _loadCalderaEnv() {
      if (this.calderaEnvTex || this.calderaEnvLoading) return;
      const canFetchHttp =
        global.location && global.location.protocol && global.location.protocol.startsWith('http');
      if (!canFetchHttp || !THREE.RGBELoader || !THREE.PMREMGenerator) return;

      this.calderaEnvLoading = true;
      const loader = new THREE.RGBELoader();
      if (THREE.HalfFloatType && loader.setDataType) {
        loader.setDataType(THREE.HalfFloatType);
      }
      loader.load(
        'assets/hdri/belfast_sunset_puresky_1k.hdr',
        (hdrTex) => {
          try {
            if (!hdrTex || !hdrTex.image || !hdrTex.image.data) {
              if (hdrTex && hdrTex.dispose) hdrTex.dispose();
              return;
            }
            const pmrem = new THREE.PMREMGenerator(this.renderer);
            pmrem.compileEquirectangularShader();
            const envRT = pmrem.fromEquirectangular(hdrTex);
            hdrTex.dispose();
            pmrem.dispose();
            if (envRT && envRT.texture) {
              this.calderaEnvTex = envRT.texture;
              if (this.world && this.world.def && this.world.def.theme === 'caldera') {
                this.scene.environment = this.calderaEnvTex;
              }
            }
          } catch (_e) {
            // Keep procedural fallback env if PMREM fails
          } finally {
            this.calderaEnvLoading = false;
          }
        },
        undefined,
        () => {
          this.calderaEnvLoading = false;
        }
      );
    }

    _applyThemeLighting(courseDef) {
      const isCaldera = !!(courseDef && courseDef.theme === 'caldera');
      if (isCaldera) {
        if (this.ambientLight) {
          this.ambientLight.color.setHex(0xffd2b3);
          this.ambientLight.intensity = 0.12;
        }
        if (this.hemiLight) {
          this.hemiLight.color.setHex(0xffad73);
          this.hemiLight.groundColor.setHex(0x3f1207);
          this.hemiLight.intensity = 0.24;
        }
        if (this.sunLight) {
          this.sunLight.color.setHex(0xffbd75);
          this.sunLight.intensity = 1.48;
        }
        if (this.rimLight) {
          this.rimLight.color.setHex(0xea580c);
          this.rimLight.intensity = 0.56;
        }
        this.renderer.toneMappingExposure = 0.94;
        if (this.calderaEnvTex) {
          this.scene.environment = this.calderaEnvTex;
        } else {
          this.scene.environment = this.defaultEnvTex;
          this._loadCalderaEnv();
        }
      } else {
        if (this.ambientLight) {
          this.ambientLight.color.setHex(0xffffff);
          this.ambientLight.intensity = 0.35;
        }
        if (this.hemiLight) {
          this.hemiLight.color.setHex(0xdbeafe);
          this.hemiLight.groundColor.setHex(0x1e293b);
          this.hemiLight.intensity = 0.38;
        }
        if (this.sunLight) {
          this.sunLight.color.setHex(0xfff5d6);
          this.sunLight.intensity = 1.1;
        }
        if (this.rimLight) {
          this.rimLight.color.setHex(0x38bdf8);
          this.rimLight.intensity = 0.28;
        }
        this.renderer.toneMappingExposure = 0.94;
        this.scene.environment = this.defaultEnvTex;
      }
    }

    _onResize() {
      const w = global.innerWidth;
      const h = global.innerHeight;
      const qCfg = this._getQualityConfig();
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(qCfg.pixelRatio);
      this.renderer.setSize(w, h, false);
      if (this.composer) {
        this.composer.setPixelRatio(qCfg.pixelRatio);
        this.composer.setSize(w, h);
      }
      if (this.bloomPass) {
        this.bloomPass.resolution.set(w, h);
      }
      this._updateTouchVisibility();
    }

    _applyPreferences() {
      FourWheel.audio.setMuted(this.save.muted);
      FourWheel.audio.setMusicEnabled(this.save.music !== 'off');
      const soundText = this.save.muted ? 'SFX: OFF' : 'SFX: ON';
      this.el.btnMuteMenu.querySelector('.sound-label').textContent = soundText;
      this.el.btnMuteHud.textContent = this.save.muted ? '🔇' : '🔊';

      this.el.selectTouchMode.value = this.save.touchMode || 'auto';
      this.el.selectQuality.value = this.save.quality || 'high';
      if (this.el.selectMusic) this.el.selectMusic.value = this.save.music || 'on';
      this._syncBotLevelUI();
      this._updateTouchVisibility();
    }

    _syncBotLevelUI() {
      const diff = this._getBotDifficulty();
      if (this.botLevelBtns) {
        this.botLevelBtns.forEach((b) => b.classList.toggle('active', b.dataset.botLevel === diff.id));
      }
      if (this.el.botLevelDesc) {
        this.el.botLevelDesc.textContent = diff.desc;
      }
      if (this.el.botLevelWrap) {
        this.el.botLevelWrap.classList.toggle('hidden', this.mode !== 'race');
      }
    }

    _shouldShowTouch() {
      if (this.save.touchMode === 'on') return true;
      if (this.save.touchMode === 'off') return false;
      return this.isTouchDevice || global.innerWidth <= 900;
    }

    _updateTouchVisibility() {
      const inActivePlay = this.state === 'playing' || this.state === 'countdown';
      if (inActivePlay && this._shouldShowTouch()) {
        this.el.touchControls.classList.remove('hidden');
        this.el.hud.classList.add('touch-active');
      } else {
        this.el.touchControls.classList.add('hidden');
        this.el.hud.classList.remove('touch-active');
      }
      this.el.deviceHint.textContent = this._shouldShowTouch()
        ? 'HP: Joystick kiri untuk kemudi, tombol kanan untuk Lompat, Boost & Item.'
        : 'PC: WASD/Panah (Kemudi) • Spasi (Lompat) • Shift (Wheelie Boost) • E/Klik (Item)';
    }

    _bindUI() {
      const unlockAudio = () => FourWheel.audio.init();

      this.modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          unlockAudio();
          this.mode = btn.dataset.mode;
          this.modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
          this.el.modeDesc.textContent =
            this.mode === 'race'
              ? 'Lawan 5 pembalap AI ke puncak dengan checkpoint dan item Granat Kejut.'
              : 'Mode Hardcore ala YouTube: solo tanpa checkpoint tengah, jatuh berarti merosot ke bawah!';
          if (this.el.botLevelWrap) {
            this.el.botLevelWrap.classList.toggle('hidden', this.mode !== 'race');
          }
          this._renderCourseCards();
        });
      });

      this.botLevelBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          unlockAudio();
          const lvl = btn.dataset.botLevel;
          if (!BOT_DIFFICULTIES[lvl]) return;
          this.save.botLevel = lvl;
          writeSave(this.save);
          this._syncBotLevelUI();
        });
      });

      this.el.btnPlay.addEventListener('click', () => {
        unlockAudio();
        if (this.isTouchDevice) this._toggleFullscreen(true);
        this.startRace(false);
      });

      if (this.el.btnDaily) {
        this.el.btnDaily.addEventListener('click', () => {
          unlockAudio();
          if (this.isTouchDevice) this._toggleFullscreen(true);
          const daily = this._getDailyChallenge();
          this.selectedCourseIdx = daily.courseIdx;
          this.mode = 'race';
          this.modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === 'race'));
          this._renderCourseCards();
          this.startRace(true, daily);
        });
      }

      if (this.el.btnShareResult) {
        this.el.btnShareResult.addEventListener('click', () => {
          const courseName = this.world.def ? this.world.def.name : '4Wheel Rush';
          const text = `Aku baru saja menaklukkan ${courseName} di 4Wheel Rush 3D dalam ${formatTime(this.raceTime)} (${this.el.resultTitle.textContent})!`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
              this.el.btnShareResult.textContent = 'Tersalin!';
              setTimeout(() => {
                this.el.btnShareResult.textContent = 'Salin Hasil Balapan';
              }, 1800);
            }).catch(() => {});
          }
        });
      }

      const toggleMute = () => {
        unlockAudio();
        this.save.muted = !this.save.muted;
        writeSave(this.save);
        this._applyPreferences();
      };
      this.el.btnMuteMenu.addEventListener('click', toggleMute);
      this.el.btnMuteHud.addEventListener('click', toggleMute);

      // Garage modal
      this.el.btnGarage.addEventListener('click', () => {
        unlockAudio();
        this._openGarage();
      });
      this.el.btnCloseGarage.addEventListener('click', () => {
        this.el.garageModal.classList.add('hidden');
      });

      if (this.el.btnAchievements) {
        this.el.btnAchievements.addEventListener('click', () => {
          unlockAudio();
          this._openAchievements();
        });
      }
      if (this.el.btnCloseAchievements) {
        this.el.btnCloseAchievements.addEventListener('click', () => {
          this.el.achievementsModal.classList.add('hidden');
        });
      }
      if (this.el.btnLeaderboard) {
        this.el.btnLeaderboard.addEventListener('click', () => {
          unlockAudio();
          this._openLeaderboard();
        });
      }
      if (this.el.btnCloseLeaderboard) {
        this.el.btnCloseLeaderboard.addEventListener('click', () => {
          this.el.leaderboardModal.classList.add('hidden');
        });
      }
      if (this.el.inputPlayerName) {
        this.el.inputPlayerName.value = this.save.playerName || 'Pembalap';
        this.el.inputPlayerName.addEventListener('change', () => {
          this.save.playerName = this.el.inputPlayerName.value.trim().slice(0, 18) || 'Pembalap';
          this.el.inputPlayerName.value = this.save.playerName;
          writeSave(this.save);
        });
      }

      // Controls modal
      this.el.btnControls.addEventListener('click', () => {
        unlockAudio();
        this.el.controlsModal.classList.remove('hidden');
      });
      this.el.btnCloseControls.addEventListener('click', () => {
        this.el.controlsModal.classList.add('hidden');
      });

      this.el.selectTouchMode.addEventListener('change', () => {
        this.save.touchMode = this.el.selectTouchMode.value;
        writeSave(this.save);
        this._updateTouchVisibility();
      });

      if (this.el.selectMusic) {
        this.el.selectMusic.addEventListener('change', () => {
          this.save.music = this.el.selectMusic.value;
          writeSave(this.save);
          FourWheel.audio.setMusicEnabled(this.save.music !== 'off');
          if (this.save.music !== 'off' && this.state === 'playing') {
            FourWheel.audio.startMusic(this.world && this.world.def ? this.world.def.id : 'skyward');
          }
        });
      }

      this.el.selectQuality.addEventListener('change', () => {
        this.save.quality = this.el.selectQuality.value;
        this.autoDowngraded = false;
        writeSave(this.save);
        const qCfg = this._getQualityConfig();
        const isSmallOrTouch = this.isTouchDevice || global.innerWidth <= 900;
        const shadowSize = qCfg.enableShadow ? (isSmallOrTouch ? 1024 : 2048) : 1024;
        this.renderer.setPixelRatio(qCfg.pixelRatio);
        this.renderer.shadowMap.enabled = qCfg.enableShadow;
        if (this.composer) {
          this.composer.setPixelRatio(qCfg.pixelRatio);
          this.composer.setSize(global.innerWidth, global.innerHeight);
        }
        this.sunLight.castShadow = qCfg.enableShadow;
        if (this.sunLight.shadow.mapSize.width !== shadowSize || this.sunLight.shadow.mapSize.height !== shadowSize) {
          this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
          if (this.sunLight.shadow.map) {
            this.sunLight.shadow.map.dispose();
            this.sunLight.shadow.map = null;
          }
        }
        if (this.world) {
          this.world.enableShadow = qCfg.enableShadow;
          this.world.maxAmbientParticles = qCfg.maxWorldParticles;
          if (typeof this.world.setQualityMode === 'function') {
            this.world.setQualityMode(qCfg.mode);
          }
          this.world.platforms.forEach((p) => {
            if (p.mesh) {
              p.mesh.castShadow = qCfg.enableShadow;
              p.mesh.receiveShadow = qCfg.enableShadow;
            }
          });
        }
        this.racers.forEach((r) => {
          if (!r.mesh) return;
          r.mesh.enableShadow = qCfg.enableShadow;
          r.mesh.root.traverse((obj) => {
            if (obj.isMesh && obj !== r.mesh.blobShadow && obj !== r.mesh.auraRing) {
              obj.castShadow = qCfg.enableShadow;
            }
          });
        });
        if (this.state === 'menu') {
          this._loadCoursePreview(this.courses[this.selectedCourseIdx]);
        }
      });

      if (this.el.btnFullscreen) {
        this.el.btnFullscreen.addEventListener('click', () => {
          unlockAudio();
          this._toggleFullscreen();
        });
      }
      if (this.el.btnFullscreenMenu) {
        this.el.btnFullscreenMenu.addEventListener('click', () => {
          unlockAudio();
          this._toggleFullscreen();
        });
      }

      // In-game buttons
      this.el.btnRespawn.addEventListener('click', () => {
        unlockAudio();
        this._respawnPlayer();
      });
      this.el.btnPause.addEventListener('click', () => this.togglePause());
      this.el.hudGadgetSlot.addEventListener('click', () => {
        unlockAudio();
        this._usePlayerGadget();
      });

      // Pause modal buttons
      this.el.btnResume.addEventListener('click', () => {
        unlockAudio();
        this.togglePause(false);
      });
      this.el.btnPauseRespawn.addEventListener('click', () => {
        unlockAudio();
        this.togglePause(false);
        this._respawnPlayer();
      });
      this.el.btnRestart.addEventListener('click', () => {
        unlockAudio();
        this.el.pauseModal.classList.add('hidden');
        this.startRace();
      });
      this.el.btnPauseOptions.addEventListener('click', () => {
        this.el.controlsModal.classList.remove('hidden');
      });
      this.el.btnQuit.addEventListener('click', () => this.returnToMenu());

      // Result modal buttons
      this.el.btnPlayAgain.addEventListener('click', () => {
        unlockAudio();
        this.el.resultModal.classList.add('hidden');
        this.startRace();
      });
      this.el.btnNextCourse.addEventListener('click', () => {
        unlockAudio();
        this.el.resultModal.classList.add('hidden');
        this.selectedCourseIdx = (this.selectedCourseIdx + 1) % this.courses.length;
        this._renderCourseCards();
        this.startRace();
      });
      this.el.btnResultGarage.addEventListener('click', () => {
        this.returnToMenu();
        this._openGarage();
      });
      this.el.btnResultMenu.addEventListener('click', () => this.returnToMenu());

      if (this.el.btnRetryBoot) {
        this.el.btnRetryBoot.addEventListener('click', () => global.location.reload());
      }
    }

    _bindControls() {
      global.addEventListener('keydown', (e) => {
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          if (this.state === 'playing' || this.state === 'countdown') e.preventDefault();
        }
        this.keys[e.code] = true;

        if (e.code === 'Space' && this.state === 'playing' && this.playerRacer) {
          FourWheel.audio.init();
          this.playerRacer.phys.requestJump();
        }
        if ((e.code === 'KeyE' || e.code === 'KeyF') && this.state === 'playing') {
          this._usePlayerGadget();
        }
        if (e.code === 'KeyR' && this.state === 'playing') {
          this._respawnPlayer();
        }
        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (!this.el.garageModal.classList.contains('hidden')) {
            this.el.garageModal.classList.add('hidden');
          } else if (this.el.achievementsModal && !this.el.achievementsModal.classList.contains('hidden')) {
            this.el.achievementsModal.classList.add('hidden');
          } else if (this.el.leaderboardModal && !this.el.leaderboardModal.classList.contains('hidden')) {
            this.el.leaderboardModal.classList.add('hidden');
          } else if (!this.el.controlsModal.classList.contains('hidden')) {
            this.el.controlsModal.classList.add('hidden');
          } else if (this.state === 'playing' || this.state === 'paused') {
            this.togglePause();
          }
        }
      });

      global.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      // Mouse look / click-to-shoot on canvas
      this.el.canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        FourWheel.audio.init();
        this.mouseDrag.active = true;
        this.mouseDrag.lastX = e.clientX;
        this.mouseDrag.lastY = e.clientY;
        this.mouseDrag.moved = false;
      });
      global.addEventListener('mousemove', (e) => {
        if (!this.mouseDrag.active) return;
        const dx = e.clientX - this.mouseDrag.lastX;
        const dy = e.clientY - this.mouseDrag.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 4) this.mouseDrag.moved = true;
        this.camOrbitYaw = FourWheel.physics.clamp(this.camOrbitYaw - dx * 0.0045, -1.1, 1.1);
        this.camOrbitPitch = FourWheel.physics.clamp(this.camOrbitPitch + dy * 0.003, -0.25, 0.45);
        this.mouseDrag.lastX = e.clientX;
        this.mouseDrag.lastY = e.clientY;
      });
      global.addEventListener('mouseup', () => {
        if (this.mouseDrag.active && !this.mouseDrag.moved && this.state === 'playing') {
          this._usePlayerGadget();
        }
        this.mouseDrag.active = false;
      });

      // Touch Joystick (Multi-touch safe)
      const zone = this.el.joystickZone;
      const maxR = 46;
      const updateKnob = (dx, dy) => {
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, maxR);
        const ang = Math.atan2(dy, dx);
        const kx = dist > 0.01 ? Math.cos(ang) * clamped : 0;
        const ky = dist > 0.01 ? Math.sin(ang) * clamped : 0;
        this.el.joystickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
        this.joyInput.x = kx / maxR;
        this.joyInput.y = -ky / maxR;
      };

      zone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        FourWheel.audio.init();
        const t = e.changedTouches[0];
        this.joyInput.active = true;
        this.joyInput.id = t.identifier;
        const rect = this.el.joystickBase.getBoundingClientRect();
        this.joyInput.startX = rect.left + rect.width * 0.5;
        this.joyInput.startY = rect.top + rect.height * 0.5;
        updateKnob(t.clientX - this.joyInput.startX, t.clientY - this.joyInput.startY);
      }, { passive: false });

      zone.addEventListener('touchmove', (e) => {
        if (!this.joyInput.active) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.joyInput.id) {
            e.preventDefault();
            updateKnob(t.clientX - this.joyInput.startX, t.clientY - this.joyInput.startY);
            break;
          }
        }
      }, { passive: false });

      const endJoy = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === this.joyInput.id) {
            this.joyInput.active = false;
            this.joyInput.id = null;
            updateKnob(0, 0);
            break;
          }
        }
      };
      zone.addEventListener('touchend', endJoy);
      zone.addEventListener('touchcancel', endJoy);

      // Mouse support for joystick when touch controls are forced on desktop
      let mouseJoyActive = false;
      zone.addEventListener('mousedown', (e) => {
        e.preventDefault();
        FourWheel.audio.init();
        mouseJoyActive = true;
        this.joyInput.active = true;
        const rect = this.el.joystickBase.getBoundingClientRect();
        this.joyInput.startX = rect.left + rect.width * 0.5;
        this.joyInput.startY = rect.top + rect.height * 0.5;
        updateKnob(e.clientX - this.joyInput.startX, e.clientY - this.joyInput.startY);
      });
      global.addEventListener('mousemove', (e) => {
        if (!mouseJoyActive) return;
        updateKnob(e.clientX - this.joyInput.startX, e.clientY - this.joyInput.startY);
      });
      global.addEventListener('mouseup', () => {
        if (!mouseJoyActive) return;
        mouseJoyActive = false;
        this.joyInput.active = false;
        updateKnob(0, 0);
      });

      // Touch Action Buttons
      const bindTouchBtn = (btn, onDown, onUp) => {
        btn.addEventListener('touchstart', (e) => {
          e.preventDefault();
          FourWheel.audio.init();
          btn.classList.add('pressed');
          onDown();
        }, { passive: false });
        const release = (e) => {
          e.preventDefault();
          btn.classList.remove('pressed');
          if (onUp) onUp();
        };
        btn.addEventListener('touchend', release);
        btn.addEventListener('touchcancel', release);
        btn.addEventListener('mousedown', () => {
          btn.classList.add('pressed');
          onDown();
        });
        btn.addEventListener('mouseup', () => {
          btn.classList.remove('pressed');
          if (onUp) onUp();
        });
      };

      bindTouchBtn(
        this.el.btnTouchJump,
        () => {
          this.touchButtons.jump = true;
          if (this.state === 'playing' && this.playerRacer) {
            this.playerRacer.phys.requestJump();
          }
        },
        () => {
          this.touchButtons.jump = false;
        }
      );

      bindTouchBtn(
        this.el.btnTouchBoost,
        () => {
          this.touchButtons.boost = true;
        },
        () => {
          this.touchButtons.boost = false;
        }
      );

      bindTouchBtn(this.el.btnTouchGadget, () => {
        if (this.state === 'playing') this._usePlayerGadget();
      });

      // Swipe center canvas to look slightly on mobile
      this.el.canvas.addEventListener('touchstart', (e) => {
        if (this.touchOrbit.id !== null) return;
        const t = e.changedTouches[0];
        this.touchOrbit.id = t.identifier;
        this.touchOrbit.lastX = t.clientX;
        this.touchOrbit.lastY = t.clientY;
      }, { passive: true });
      this.el.canvas.addEventListener('touchmove', (e) => {
        if (this.touchOrbit.id === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.touchOrbit.id) {
            const dx = t.clientX - this.touchOrbit.lastX;
            const dy = t.clientY - this.touchOrbit.lastY;
            this.camOrbitYaw = FourWheel.physics.clamp(this.camOrbitYaw - dx * 0.005, -1.1, 1.1);
            this.camOrbitPitch = FourWheel.physics.clamp(this.camOrbitPitch + dy * 0.003, -0.25, 0.45);
            this.touchOrbit.lastX = t.clientX;
            this.touchOrbit.lastY = t.clientY;
            break;
          }
        }
      }, { passive: true });
      const endTouchOrbit = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === this.touchOrbit.id) {
            this.touchOrbit.id = null;
            break;
          }
        }
      };
      this.el.canvas.addEventListener('touchend', endTouchOrbit);
      this.el.canvas.addEventListener('touchcancel', endTouchOrbit);
    }

    _getColorHex() {
      const col = FourWheel.wheelchair.DRIVER_COLORS.find((c) => c.id === this.save.driverColor);
      return col ? col.hex : 0xff6b2b;
    }

    _renderMenu() {
      this.el.menuCoins.textContent = String(this.save.coins);
      const rig = FourWheel.wheelchair.getRigDef(this.save.equippedRig);
      this.el.menuRigName.textContent = rig.name;
      this.el.statSpeed.style.width = `${rig.bars.speed}%`;
      this.el.statHandling.style.width = `${rig.bars.handling}%`;
      this.el.statBoost.style.width = `${rig.bars.boost}%`;
      if (this.el.btnDaily) {
        const daily = this._getDailyChallenge();
        const dailyCourse = this.courses[daily.courseIdx];
        this.el.btnDaily.textContent = `Tantangan Harian: ${dailyCourse.name} (+60 Koin)`;
        this.el.btnDaily.title = `${daily.modifier.label} — ${dailyCourse.name}`;
      }
      this._renderCourseCards();
    }

    _renderCourseCards() {
      const list = this.el.courseList;
      list.innerHTML = '';
      this.courses.forEach((course, idx) => {
        const key = `${course.id}_${this.mode}`;
        const best = this.save.records[key];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `course-card${idx === this.selectedCourseIdx ? ' selected' : ''}`;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', idx === this.selectedCourseIdx ? 'true' : 'false');

        const bestLabel = best
          ? `Terbaik<strong>${formatTime(best)}</strong>`
          : `Target<strong>${course.targetHeight}m</strong>`;

        btn.innerHTML = `
          <div>
            <div class="course-title-row">
              <span class="course-name">${course.name}</span>
              <span class="course-diff diff-${course.difficulty.toLowerCase()}">${course.difficulty}</span>
            </div>
            <p class="course-meta">${course.subtitle}</p>
          </div>
          <div class="course-record">${bestLabel}</div>
        `;
        btn.addEventListener('click', () => {
          FourWheel.audio.init();
          this.selectedCourseIdx = idx;
          this._renderCourseCards();
          this._loadCoursePreview(this.courses[idx]);
        });
        list.appendChild(btn);
      });
    }

    _openGarage() {
      this.el.garageCoins.textContent = String(this.save.coins);

      // Driver color swatches
      const swatches = this.el.driverColors;
      swatches.innerHTML = '';
      FourWheel.wheelchair.DRIVER_COLORS.forEach((col) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `swatch-btn${this.save.driverColor === col.id ? ' active' : ''}`;
        b.style.background = col.css;
        b.title = col.name;
        b.setAttribute('aria-label', `Warna ${col.name}`);
        b.addEventListener('click', () => {
          this.save.driverColor = col.id;
          writeSave(this.save);
          this._openGarage();
          this._refreshPreviewRacer();
        });
        swatches.appendChild(b);
      });

      // Driver hats
      if (this.el.driverHats && FourWheel.wheelchair.DRIVER_HATS) {
        const hatsEl = this.el.driverHats;
        hatsEl.innerHTML = '';
        FourWheel.wheelchair.DRIVER_HATS.forEach((hat) => {
          const unlocked = this.save.unlockedHats.includes(hat.id);
          const equipped = this.save.equippedHat === hat.id;
          const canAfford = this.save.coins >= hat.cost;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `hat-btn${equipped ? ' active' : ''}`;
          btn.textContent = equipped
            ? `${hat.name} (Dipakai)`
            : unlocked
            ? hat.name
            : `${hat.name} (${hat.cost} Koin)`;
          btn.disabled = !unlocked && !canAfford;
          btn.addEventListener('click', () => {
            if (!unlocked) {
              if (this.save.coins < hat.cost) return;
              this.save.coins -= hat.cost;
              this.save.unlockedHats.push(hat.id);
              FourWheel.audio.playCheckpoint();
            }
            this.save.equippedHat = hat.id;
            writeSave(this.save);
            this._renderMenu();
            this._openGarage();
            this._refreshPreviewRacer();
          });
          hatsEl.appendChild(btn);
        });
      }

      // Rig cards
      const grid = this.el.rigGrid;
      grid.innerHTML = '';
      FourWheel.wheelchair.RIG_CATALOG.forEach((rig) => {
        const unlocked = this.save.unlockedRigs.includes(rig.id);
        const equipped = this.save.equippedRig === rig.id;
        const canAfford = this.save.coins >= rig.cost;

        const card = document.createElement('div');
        card.className = `rig-card${equipped ? ' equipped' : ''}`;
        card.innerHTML = `
          <div>
            <h3>${rig.name}</h3>
            <p>${rig.desc}</p>
          </div>
          <div class="rig-stats-mini">
            <div><span>Kecepatan</span><div class="bar"><i style="width:${rig.bars.speed}%"></i></div></div>
            <div><span>Kendali</span><div class="bar"><i style="width:${rig.bars.handling}%"></i></div></div>
            <div><span>Lompat &amp; Boost</span><div class="bar"><i style="width:${rig.bars.boost}%"></i></div></div>
          </div>
        `;

        const btn = document.createElement('button');
        btn.type = 'button';
        if (equipped) {
          btn.className = 'btn btn-secondary';
          btn.textContent = 'Sedang Dipakai';
          btn.disabled = true;
        } else if (unlocked) {
          btn.className = 'btn btn-primary';
          btn.textContent = 'Pakai';
          btn.addEventListener('click', () => {
            this.save.equippedRig = rig.id;
            writeSave(this.save);
            this._renderMenu();
            this._openGarage();
            this._refreshPreviewRacer();
          });
        } else {
          btn.className = canAfford ? 'btn btn-primary' : 'btn btn-secondary';
          btn.textContent = canAfford ? `Buka (${rig.cost} Koin)` : `Butuh ${rig.cost} Koin`;
          btn.disabled = !canAfford;
          btn.addEventListener('click', () => {
            if (this.save.coins < rig.cost) return;
            this.save.coins -= rig.cost;
            this.save.unlockedRigs.push(rig.id);
            this.save.equippedRig = rig.id;
            writeSave(this.save);
            FourWheel.audio.playCheckpoint();
            if (this.save.unlockedRigs.length >= 3) {
              this._unlockAchievement('collector');
            }
            this._renderMenu();
            this._openGarage();
            this._refreshPreviewRacer();
          });
        }

        card.appendChild(btn);
        grid.appendChild(card);
      });

      this.el.garageModal.classList.remove('hidden');
    }

    _openAchievements() {
      if (!this.el.achievementsGrid) return;
      const grid = this.el.achievementsGrid;
      grid.innerHTML = '';
      ACHIEVEMENTS.forEach((ach) => {
        const done = this.save.achievements.includes(ach.id);
        const card = document.createElement('div');
        card.className = `ach-card${done ? ' done' : ''}`;
        card.innerHTML = `
          <h3>${done ? '✓ ' : ''}${ach.title}</h3>
          <p>${ach.desc}</p>
          <span class="ach-reward">${done ? 'Tercapai!' : `Hadiah: +${ach.reward} Koin`}</span>
        `;
        grid.appendChild(card);
      });
      this.el.achievementsModal.classList.remove('hidden');
    }

    async _openLeaderboard() {
      if (!this.el.leaderboardModal) return;
      const course = this.courses[this.selectedCourseIdx];
      this.el.lbSubtitle.textContent = `${course.name} (${this.mode === 'race' ? 'Balap vs Bot' : 'Hardcore'})`;
      this.el.leaderboardList.innerHTML = '<div class="lb-empty">Memuat papan skor...</div>';
      this.el.leaderboardModal.classList.remove('hidden');

      if (!global.location || !global.location.protocol.startsWith('http')) {
        const localBest = this.save.records[`${course.id}_${this.mode}`];
        this.el.leaderboardList.innerHTML = localBest
          ? `<div class="lb-row top1"><span>#1 ${this.save.playerName || 'Kamu'} (Lokal)</span><strong>${formatTime(localBest)}</strong></div>`
          : '<div class="lb-empty">Papan skor global aktif saat dijalankan via server / Vercel.</div>';
        return;
      }

      try {
        const res = await fetch(`/api/leaderboard?course=${encodeURIComponent(course.id)}&mode=${encodeURIComponent(this.mode)}`);
        const data = await res.json();
        const entries = (data && Array.isArray(data.entries)) ? data.entries : [];
        if (entries.length === 0) {
          this.el.leaderboardList.innerHTML = '<div class="lb-empty">Belum ada rekor di lintasan ini. Jadilah yang pertama!</div>';
          return;
        }
        this.el.leaderboardList.innerHTML = entries
          .map((e, i) => {
            const medalCls = i === 0 ? ' top1' : i === 1 ? ' top2' : i === 2 ? ' top3' : '';
            return `<div class="lb-row${medalCls}"><span>#${i + 1} ${e.name}</span><strong>${formatTime(e.time)}</strong></div>`;
          })
          .join('');
      } catch (_err) {
        this.el.leaderboardList.innerHTML = '<div class="lb-empty">Gagal memuat papan skor server.</div>';
      }
    }

    _submitScoreToApi(courseId, mode, timeSec) {
      if (!global.location || !global.location.protocol.startsWith('http')) return;
      fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course: courseId,
          mode,
          name: this.save.playerName || 'Pembalap',
          rig: this.save.equippedRig || 'classic',
          time: timeSec,
        }),
      }).catch(() => {});
    }

    _unlockAchievement(id) {
      if (this.save.achievements.includes(id)) return;
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (!ach) return;
      this.save.achievements.push(id);
      this.save.coins += ach.reward;
      writeSave(this.save);
      if (this.el.hudCoins) this.el.hudCoins.textContent = String(this.save.coins);
      if (this.el.menuCoins) this.el.menuCoins.textContent = String(this.save.coins);
      if (this.state === 'playing' || this.state === 'finished') {
        this._showToast(`LENCANA: ${ach.title} (+${ach.reward} Koin)!`);
      }
    }

    _clearRacersAndProjectiles() {
      for (let i = 0; i < this.racers.length; i++) {
        if (typeof this.racers[i].mesh.dispose === 'function') {
          this.racers[i].mesh.dispose();
        }
        this.scene.remove(this.racers[i].mesh.root);
      }
      for (let i = 0; i < this.projectiles.length; i++) {
        const pr = this.projectiles[i].mesh;
        this.scene.remove(pr);
        pr.traverse((obj) => {
          if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.sharedAsset)) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m && !(m.userData && m.userData.sharedAsset) && m.dispose());
          }
        });
      }
      if (this.ghostPlayer) {
        this.ghostPlayer.dispose();
        this.ghostPlayer = null;
      }
      this.racers = [];
      this.projectiles = [];
      this.playerRacer = null;
      this.ghostRecorder = new FourWheel.ghost.GhostRecorder();
    }

    _loadCoursePreview(courseDef) {
      this._clearRacersAndProjectiles();
      this.world.load(courseDef);
      this._applyThemeLighting(courseDef);

      const rig = FourWheel.wheelchair.getRigDef(this.save.equippedRig);
      const qCfg = this._getQualityConfig();
      const previewMesh = new FourWheel.wheelchair.WheelchairMesh(
        rig.id,
        this._getColorHex(),
        qCfg.enableShadow,
        this.save.equippedHat
      );
      previewMesh.root.position.set(courseDef.startPos.x, courseDef.startPos.y, courseDef.startPos.z);
      this.scene.add(previewMesh.root);

      const phys = new FourWheel.physics.RacerPhysics(rig.stats);
      phys.resetTo(new THREE.Vector3(courseDef.startPos.x, courseDef.startPos.y, courseDef.startPos.z), 0);
      this.playerRacer = { isPlayer: true, name: 'Kamu', phys, mesh: previewMesh, wpIndex: 0 };
      this.racers.push(this.playerRacer);
    }

    _refreshPreviewRacer() {
      if (this.state !== 'menu' || !this.playerRacer) return;
      const rig = FourWheel.wheelchair.getRigDef(this.save.equippedRig);
      this.playerRacer.mesh.setAppearance(rig.id, this._getColorHex(), this.save.equippedHat);
    }

    _getDailyChallenge() {
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      let hash = 0;
      for (let i = 0; i < dateStr.length; i++) {
        hash = (hash * 31 + dateStr.charCodeAt(i)) | 0;
      }
      const absHash = Math.abs(hash);
      const modifiers = [
        { id: 'speed', label: 'Turbo Gila (+25% Kecepatan)' },
        { id: 'jump', label: 'Lompat Bulan (+22% Lompatan)' },
        { id: 'coins', label: 'Hujan Koin (2x Koin Balapan)' },
      ];
      return {
        dateStr,
        courseIdx: absHash % this.courses.length,
        modifier: modifiers[absHash % modifiers.length],
      };
    }

    startRace(isDaily, dailyInfo) {
      this.isDailyRun = !!isDaily;
      this.dailyModifier = isDaily && dailyInfo ? dailyInfo.modifier : null;
      const courseDef = this.courses[this.selectedCourseIdx];
      this.el.menuScreen.classList.add('hidden');
      this.el.pauseModal.classList.add('hidden');
      this.el.resultModal.classList.add('hidden');
      this.el.garageModal.classList.add('hidden');
      this.el.controlsModal.classList.add('hidden');
      this._clearFinishCelebration();

      this._clearRacersAndProjectiles();
      this.world.load(courseDef);
      this._applyThemeLighting(courseDef);

      this.simTime = 0;
      this.raceTime = 0;
      this.sessionCoins = 0;
      this.maxHeightReached = 0;
      this.camOrbitYaw = 0;
      this.camOrbitPitch = 0;
      this.cameraShake = 0;
      this.stuntCombo = 0;
      this.stuntComboTimer = 0;
      this.bestStuntCombo = 0;
      if (this.el.hudCombo) this.el.hudCombo.classList.add('hidden');
      if (this.el.hudGhostGap) this.el.hudGhostGap.classList.add('hidden');

      const highQ = this._getQualityConfig().enableShadow;
      const playerRig = FourWheel.wheelchair.getRigDef(this.save.equippedRig);
      const playerStats = Object.assign({}, playerRig.stats);
      if (this.dailyModifier) {
        if (this.dailyModifier.id === 'speed') {
          playerStats.topSpeed *= 1.25;
          playerStats.boostMult *= 1.15;
        } else if (this.dailyModifier.id === 'jump') {
          playerStats.jumpVel *= 1.22;
        }
      }
      const spawnLanes = this.mode === 'race' ? [-9.0, -5.4, -1.8, 1.8, 5.4, 9.0] : [0];

      // Spawn Player
      const playerPos = new THREE.Vector3(
        courseDef.startPos.x + (this.mode === 'race' ? spawnLanes[2] : 0),
        courseDef.startPos.y,
        courseDef.startPos.z
      );
      const playerPhys = new FourWheel.physics.RacerPhysics(playerStats);
      playerPhys.resetTo(playerPos, courseDef.startYaw);
      playerPhys.checkpointPos.copy(playerPos);
      playerPhys.checkpointYaw = courseDef.startYaw;

      const playerMesh = new FourWheel.wheelchair.WheelchairMesh(
        playerRig.id,
        this._getColorHex(),
        highQ,
        this.save.equippedHat
      );
      this.scene.add(playerMesh.root);

      playerPhys.onEvent = (ev, val) => this._handlePlayerEvent(ev, val);

      this.playerRacer = {
        isPlayer: true,
        name: 'Kamu',
        phys: playerPhys,
        mesh: playerMesh,
        wpIndex: 0,
        lastSteer: 0,
      };
      this.racers.push(this.playerRacer);

      // Load best ghost for this course & mode
      this.ghostRecorder.reset();
      const ghostKey = `${courseDef.id}_${this.mode}`;
      const savedGhost = FourWheel.ghost.getGhostRun(ghostKey);
      if (savedGhost) {
        this.ghostPlayer = new FourWheel.ghost.GhostPlayer(this.scene, savedGhost);
      }

      // Spawn AI Bots in Race mode scaled by selected Bot Difficulty
      if (this.mode === 'race') {
        const diff = this._getBotDifficulty();
        const botLanes = [spawnLanes[0], spawnLanes[1], spawnLanes[3], spawnLanes[4], spawnLanes[5]];
        for (let i = 0; i < BOT_PROFILES.length; i++) {
          const prof = BOT_PROFILES[i];
          const rigDef = FourWheel.wheelchair.getRigDef(prof.rig);
          const botStats = Object.assign({}, rigDef.stats, {
            topSpeed: rigDef.stats.topSpeed * prof.skill * diff.speedMult,
            accel: rigDef.stats.accel * (diff.id === 'hard' ? 1.08 : diff.id === 'easy' ? 0.88 : 1.0),
          });
          const botPos = new THREE.Vector3(courseDef.startPos.x + botLanes[i], courseDef.startPos.y, courseDef.startPos.z);
          const botPhys = new FourWheel.physics.RacerPhysics(botStats);
          botPhys.resetTo(botPos, courseDef.startYaw);
          botPhys.checkpointPos.copy(botPos);
          botPhys.checkpointYaw = courseDef.startYaw;

          const botMesh = new FourWheel.wheelchair.WheelchairMesh(prof.rig, prof.color, highQ, 'none', prof.charModel || 'char_male');
          this.scene.add(botMesh.root);

          const botObj = {
            isPlayer: false,
            name: prof.name,
            phys: botPhys,
            mesh: botMesh,
            wpIndex: 0,
            checkpointWpIndex: 0,
            laneOffset: prof.lane * 0.55,
            itemCooldown: diff.itemCdMin + Math.random() * diff.itemCdSpan,
            lastSteer: 0,
          };
          botPhys.onEvent = (ev) => {
            if (ev === 'respawn') {
              botObj.wpIndex = botObj.checkpointWpIndex || 0;
              botObj.rankWpIndex = botObj.wpIndex;
            }
          };
          this.racers.push(botObj);
        }
      }

      // Reset Camera cleanly behind player
      this.camPos.set(playerPos.x, playerPos.y + 4.5, playerPos.z + 9.5);
      this.camLook.set(playerPos.x, playerPos.y + 1.5, playerPos.z - 8);

      // Show HUD & Countdown
      this.el.hud.classList.remove('hidden');
      const diffLabel = this.mode === 'race' ? ` • ${this._getBotDifficulty().label.toUpperCase()}` : ' • HARDCORE';
      this.el.hudCourseTag.textContent = courseDef.name.toUpperCase() + diffLabel;
      this.el.hudPrimaryLabel.textContent = this.mode === 'race' ? 'POSISI' : 'KETINGGIAN';
      this.el.hudCoins.textContent = String(this.save.coins);
      this._updateGadgetHud();

      this.state = 'countdown';
      this.countdownTimer = 2.99;
      this.lastCountdownStep = 4;
      this.el.countdownText.textContent = '3';
      this.el.countdownOverlay.classList.remove('hidden');
      this._updateTouchVisibility();
      if (this.isDailyRun && this.dailyModifier) {
        this._showToast(`HARIAN: ${this.dailyModifier.label}`);
      } else if (this.ghostPlayer && this.ghostPlayer.bestTime > 0) {
        this._showToast(`MELAWAN GHOST (${formatTime(this.ghostPlayer.bestTime)})`);
      } else if (!this.save.seenTip) {
        this.save.seenTip = true;
        writeSave(this.save);
        this._showToast('TIPS: Tahan BOOST di udara untuk Air Stunt!');
      }
    }

    _handlePlayerEvent(ev, val) {
      const p = this.playerRacer.phys;
      if (ev === 'jump') {
        FourWheel.audio.playJump();
        this.particles.emitDust(p.pos, 0xe2e8f0);
      } else if (ev === 'boost_start') {
        FourWheel.audio.playBoostStart();
        this.particles.emitTrailBurst(p.pos, p.yaw, 0xf97316);
        this._flashScreen('boost');
      } else if (ev === 'airhop') {
        FourWheel.audio.playAirHop();
        this.particles.emitBurst(p.pos, 8, [0x38bdf8, 0xffffff], 6, 8);
      } else if (ev === 'land') {
        FourWheel.audio.playLand(val || 0.4);
        this.particles.emitBurst(p.pos, 6, [0xe2e8f0, 0xcbd5e1], 4.5, 10);
        if ((val || 0) > 0.38) this.particles.emitLandingRing(p.pos, val, 0xe2e8f0);
        if (val > 0.65) this.cameraShake = Math.max(this.cameraShake, 0.16);
      } else if (ev === 'stunt') {
        this.stuntCombo = Math.min(8, (this.stuntCombo || 0) + 1);
        if (this.stuntCombo > this.bestStuntCombo) this.bestStuntCombo = this.stuntCombo;
        this.stuntComboTimer = 7.5;
        const coinBonus = this.stuntCombo * 5;
        this.sessionCoins += coinBonus;
        this.save.coins += coinBonus;
        if (this.el.hudCoins) this.el.hudCoins.textContent = String(this.save.coins);
        if (this.el.hudCombo) {
          this.el.hudCombo.textContent = `STUNT x${this.stuntCombo} (+${coinBonus} Koin)`;
          this.el.hudCombo.classList.remove('hidden');
        }
        FourWheel.audio.playStunt(this.stuntCombo);
        this.particles.emitBurst(p.pos, 16, [0xfbbf24, 0x38bdf8, 0xff6b2b], 9, 12);
        this.particles.emitLandingRing(p.pos, 0.95, 0xfbbf24);
        this._showToast(this.stuntCombo > 1 ? `STUNT COMBO x${this.stuntCombo}!` : 'AIR STUNT +BOOST!');
        this._unlockAchievement('stunt_pro');
      } else if (ev === 'bumper') {
        FourWheel.audio.playBumper();
        this.cameraShake = Math.max(this.cameraShake, 0.22);
        this.particles.emitBurst(p.pos, 12, [0xec4899, 0xfacc15, 0x38bdf8], 9, 11);
        this._showToast('MEMBAL!');
      } else if (ev === 'lava') {
        FourWheel.audio.playLavaSizzle();
        this.cameraShake = Math.max(this.cameraShake, 0.28);
        this.hitstopTimer = 0.04;
        this._flashScreen('hit');
        this.particles.emitBurst(p.pos, 14, [0xf97316, 0xfacc15, 0xef4444], 10, 12);
        this._showToast('PANAS! LAVA!');
      } else if (ev === 'bounce') {
        FourWheel.audio.playBounce();
        this.particles.emitBurst(p.pos, 12, [0xec4899, 0xfef08a], 8, 12);
      } else if (ev === 'boostpad') {
        FourWheel.audio.playBoostPad();
        this._flashScreen('boost');
        this.particles.emitBurst(p.pos, 10, [0x38bdf8, 0xffffff], 8, 8);
      } else if (ev === 'hit') {
        FourWheel.audio.playHit();
        this.cameraShake = 0.45;
        this.hitstopTimer = 0.05;
        this._flashScreen('hit');
        this.particles.emitBurst(p.pos, 14, [0xef4444, 0xfacc15], 10, 14);
        this._showToast('TERPENTAL!');
      } else if (ev === 'fall') {
        FourWheel.audio.playFall();
        this._flashScreen('hit');
        this._showToast(this.mode === 'hardcore' ? 'JATUH! KEMBALI KE START!' : 'JATUH! RESPAWN...');
      } else if (ev === 'respawn') {
        this.playerRacer.rankWpIndex = this._findNearestWaypointIdx(p.pos);
        FourWheel.audio.playRespawn();
        this._flashScreen('respawn');
        this.particles.emitBurst(p.pos, 10, [0x38bdf8, 0xffffff], 6, 8);
        this.particles.emitLandingRing(p.pos, 0.85, 0x38bdf8);
      }
    }

    _findNearestWaypointIdx(pos) {
      const wps = (this.world && this.world.def && this.world.def.waypoints) || [];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < wps.length; i++) {
        const w = wps[i];
        const d = Math.hypot(w.x - pos.x, (w.y || 0) - pos.y, w.z - pos.z);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    _flashScreen(kind) {
      if (!this.el.impactFlash) return;
      const el = this.el.impactFlash;
      if (this._flashClearTimer) clearTimeout(this._flashClearTimer);
      el.classList.remove('hit', 'respawn', 'boost', 'celebrate');
      void el.offsetWidth;
      el.classList.add(kind);
      this._flashClearTimer = setTimeout(() => {
        el.classList.remove('hit', 'respawn', 'boost', 'celebrate');
      }, kind === 'celebrate' ? 520 : 260);
    }

    _showToast(msg) {
      this.el.hudToast.textContent = msg;
      this.el.hudToast.classList.remove('hidden');
      this.toastTimer = 1.65;
    }

    _respawnPlayer() {
      if (!this.playerRacer || this.state !== 'playing') return;
      const p = this.playerRacer.phys;
      p.resetTo(p.checkpointPos, p.checkpointYaw);
      p.invulnTimer = 1.25;
      this.playerRacer.rankWpIndex = this._findNearestWaypointIdx(p.pos);
      FourWheel.audio.playRespawn();
      this._flashScreen('respawn');
      this.particles.emitBurst(p.pos, 10, [0x38bdf8, 0xffffff], 6, 8);
      this.particles.emitLandingRing(p.pos, 0.85, 0x38bdf8);
    }

    togglePause(forceState) {
      if (this.state !== 'playing' && this.state !== 'paused') return;
      const shouldPause = forceState !== undefined ? forceState : this.state === 'playing';
      if (shouldPause) {
        this.state = 'paused';
        this.el.pauseModal.classList.remove('hidden');
        FourWheel.audio.updateRoll(0, false, false);
      } else {
        this.state = 'playing';
        this.el.pauseModal.classList.add('hidden');
      }
    }

    _clearFinishCelebration() {
      this.finishWaveTimer = 0;
      this.finishModalDelay = 0;
      this.finishActionsDelay = 0;
      if (this.el.finishBanner) this.el.finishBanner.classList.add('hidden');
      if (this.el.finishConfetti) {
        this.el.finishConfetti.classList.add('hidden');
        this.el.finishConfetti.innerHTML = '';
      }
      if (this.el.resultActionsLock) this.el.resultActionsLock.classList.add('hidden');
      if (this.el.resultActions) this.el.resultActions.classList.remove('hidden');
    }

    _spawnCssConfetti() {
      if (!this.el.finishConfetti) return;
      const box = this.el.finishConfetti;
      box.innerHTML = '';
      const palette = ['#f5c16c', '#fb923c', '#ffffff', '#fde68a', '#f97316', '#cbd5e1'];
      for (let i = 0; i < 42; i++) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = `${(Math.random() * 100).toFixed(1)}%`;
        piece.style.background = palette[i % palette.length];
        piece.style.setProperty('--dur', `${(2.6 + Math.random() * 2.2).toFixed(2)}s`);
        piece.style.setProperty('--delay', `${(Math.random() * 0.8).toFixed(2)}s`);
        piece.style.setProperty('--drift', `${((Math.random() - 0.5) * 140).toFixed(0)}px`);
        box.appendChild(piece);
      }
      box.classList.remove('hidden');
    }

    returnToMenu() {
      this.state = 'menu';
      this._clearFinishCelebration();
      FourWheel.audio.stopMusic();
      FourWheel.audio.updateRoll(0, false, false);
      if (this.el.speedLines) {
        this.el.speedLines.classList.remove('active');
        this.el.speedLines.classList.add('hidden');
      }
      this.el.hud.classList.add('hidden');
      this.el.countdownOverlay.classList.add('hidden');
      this.el.pauseModal.classList.add('hidden');
      this.el.resultModal.classList.add('hidden');
      this.el.touchControls.classList.add('hidden');
      this.el.menuScreen.classList.remove('hidden');
      this._renderMenu();
      this._loadCoursePreview(this.courses[this.selectedCourseIdx]);
    }

    _getPlayerInput() {
      let throttle = 0;
      let steer = 0;

      if (this.keys.KeyW || this.keys.ArrowUp) throttle += 1;
      if (this.keys.KeyS || this.keys.ArrowDown) throttle -= 1;
      if (this.keys.KeyA || this.keys.ArrowLeft) steer -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) steer += 1;

      if (this.joyInput.active) {
        if (Math.abs(this.joyInput.y) > 0.12) throttle = this.joyInput.y;
        if (Math.abs(this.joyInput.x) > 0.1) steer = this.joyInput.x;
      }

      const boost = !!(this.keys.ShiftLeft || this.keys.ShiftRight || this.touchButtons.boost);
      return { throttle, steer, boost };
    }

    _getBotInput(bot, courseDef, dt) {
      const diff = this._getBotDifficulty();
      const wps = courseDef.waypoints;
      if (!wps || wps.length === 0) return { throttle: diff.throttle, steer: 0, boost: false };

      let idx = bot.wpIndex;
      if (idx >= wps.length) idx = wps.length - 1;
      const wp = wps[idx];
      let targetX = wp.x + (bot.laneOffset || 0);
      const targetZ = wp.z;

      // Subtle hazard dodge offset scaled by bot difficulty
      if (diff.dodgeStrength > 0 && this.world && this.world.hazards) {
        const bx = bot.phys.pos.x;
        const bz = bot.phys.pos.z;
        for (let hi = 0; hi < this.world.hazards.length; hi++) {
          const hz = this.world.hazards[hi];
          const hx = hz.headPos ? hz.headPos.x : hz.origin.x;
          const hzZ = hz.headPos ? hz.headPos.z : hz.origin.z;
          const dzH = bz - hzZ;
          if (dzH > 0.5 && dzH < 10.5 && Math.abs(bx - hx) < 3.4) {
            if (hz.kind === 'geyser' && hz.geyserState === 'idle') continue;
            const away = bx >= hx ? 1 : -1;
            targetX += away * 3.8 * diff.dodgeStrength;
            break;
          }
        }
      }

      const dx = targetX - bot.phys.pos.x;
      const dz = targetZ - bot.phys.pos.z;
      const distSq = dx * dx + dz * dz;

      if (distSq < 38 && idx < wps.length - 1) {
        bot.wpIndex++;
      }

      // Smooth steering toward waypoint (-Z is yaw=0)
      const desiredYaw = Math.atan2(-dx, -dz);
      const angleDiff = FourWheel.physics.shortestAngleDiff(bot.phys.yaw, desiredYaw);
      const rawSteer = FourWheel.physics.clamp(-angleDiff * diff.steerGain, -1, 1);
      const steer = FourWheel.physics.lerp(bot.lastSteer || 0, rawSteer, Math.min(1, dt * diff.steerSmooth));

      if (wp.jump && bot.phys.grounded && distSq < 48 && Math.random() < diff.jumpChance) {
        bot.phys.requestJump();
      }
      // Auto-hop if bot is blocked and moving slowly
      const horizSpeed = Math.hypot(bot.phys.vel.x, bot.phys.vel.z);
      if (bot.phys.grounded && horizSpeed < 3.5 && Math.random() < (diff.id === 'hard' ? 0.14 : 0.08)) {
        bot.phys.requestJump();
      }

      // Bot uses gadget based on difficulty cooldown
      if (bot.phys.gadget) {
        bot.itemCooldown -= dt;
        if (bot.itemCooldown <= 0) {
          if (bot.phys.gadget === 'shock') {
            this._spawnShockProjectile(bot);
          } else if (bot.phys.gadget === 'rocket') {
            bot.phys.boostEnergy = 100;
            bot.phys.boostPadTimer = diff.id === 'hard' ? 1.55 : 1.25;
          }
          bot.phys.gadget = null;
          bot.itemCooldown = diff.itemCdMin + Math.random() * diff.itemCdSpan;
        }
      }

      // Gentle rubber-banding for lively packs
      let throttle = diff.throttle;
      if (this.playerRacer && diff.id !== 'hard') {
        const pZ = this.playerRacer.phys.pos.z;
        if (bot.phys.pos.z < pZ - 32 && diff.id === 'easy') {
          throttle *= 0.84;
        }
      }
      const wantsBoost = !!(wp.boost && bot.phys.boostEnergy > diff.boostThreshold) ||
        (diff.id === 'hard' && this.playerRacer && bot.phys.pos.z > this.playerRacer.phys.pos.z + 18 && bot.phys.boostEnergy > 55);

      return {
        throttle,
        steer,
        boost: wantsBoost,
      };
    }

    _usePlayerGadget() {
      if (!this.playerRacer || this.state !== 'playing') return;
      const p = this.playerRacer.phys;
      if (!p.gadget) return;

      if (p.gadget === 'rocket') {
        FourWheel.audio.playRocket();
        p.boostEnergy = 100;
        p.boostPadTimer = 1.65;
        const fx = -Math.sin(p.yaw);
        const fz = -Math.cos(p.yaw);
        p.vel.x += fx * 12;
        p.vel.z += fz * 12;
        p.vel.y = Math.max(p.vel.y, 6);
        this.particles.emitBurst(p.pos, 18, [0xf97316, 0xfacc15, 0xffffff], 11, 8);
        this._showToast('ROKET TURBO!');
      } else if (p.gadget === 'shock') {
        this._spawnShockProjectile(this.playerRacer);
        this._showToast('GRANAT KEJUT!');
      }
      p.gadget = null;
      this._updateGadgetHud();
    }

    _spawnShockProjectile(racer) {
      FourWheel.audio.playJump();
      const fx = -Math.sin(racer.phys.yaw);
      const fz = -Math.cos(racer.phys.yaw);
      const start = racer.phys.pos.clone().add(new THREE.Vector3(fx * 1.4, 1.3, fz * 1.4));
      const vel = new THREE.Vector3(fx * 28 + racer.phys.vel.x * 0.4, 7.5, fz * 28 + racer.phys.vel.z * 0.4);

      const modelsLib = FourWheel.models;
      let mesh;
      if (modelsLib && modelsLib.has('bomb')) {
        mesh = modelsLib.clone('bomb', {
          targetHeight: 0.95,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.6,
          castShadow: false,
        });
      } else {
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 12, 10),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
      }
      mesh.position.copy(start);
      this.scene.add(mesh);

      this.projectiles.push({
        owner: racer,
        pos: start,
        vel,
        mesh,
        life: 1.0,
      });
    }

    _detonateShock(pos, owner) {
      FourWheel.audio.playShockBlast();
      this.particles.emitShockwave(pos, 7.2, 0x38bdf8);
      this.particles.emitBurst(pos, 22, [0x38bdf8, 0xffffff, 0x06b6d4], 13, 14);
      if (this.playerRacer && pos.distanceTo(this.playerRacer.phys.pos) < 18) {
        this.cameraShake = Math.max(this.cameraShake, 0.42);
      }

      const blastRadius = 7.2;
      for (let i = 0; i < this.racers.length; i++) {
        const r = this.racers[i];
        if (r === owner || r.phys.respawnTimer > 0) continue;
        const dist = r.phys.pos.distanceTo(pos);
        if (dist < blastRadius) {
          const dir = r.phys.pos.clone().sub(pos);
          dir.y = 0;
          if (dir.lengthSq() < 0.01) dir.set(1, 0, 0);
          dir.normalize();
          const strength = (1 - dist / blastRadius) * 18 + 8;
          r.phys.applyImpulse(dir.x * strength, 11.5, dir.z * strength);
        }
      }
    }

    _updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.life -= dt;
        pr.vel.y -= 22 * dt;
        pr.pos.addScaledVector(pr.vel, dt);
        pr.mesh.position.copy(pr.pos);

        let explode = pr.life <= 0;
        if (!explode) {
          for (let j = 0; j < this.racers.length; j++) {
            const r = this.racers[j];
            if (r === pr.owner) continue;
            if (r.phys.pos.distanceToSquared(pr.pos) < 4.4) {
              explode = true;
              break;
            }
          }
        }
        if (explode) {
          this._detonateShock(pr.pos, pr.owner);
          this.scene.remove(pr.mesh);
          pr.mesh.traverse((obj) => {
            if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.sharedAsset)) obj.geometry.dispose();
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => m && !(m.userData && m.userData.sharedAsset) && m.dispose());
            }
          });
          this.projectiles.splice(i, 1);
        }
      }
    }

    _updatePickupsAndCheckpoints() {
      const courseDef = this.world.def;
      const p = this.playerRacer.phys;

      // Coins (player only)
      for (let i = 0; i < this.world.coins.length; i++) {
        const c = this.world.coins[i];
        if (c.collected) continue;
        if (p.pos.distanceToSquared(c.pos) < 4.2) {
          c.collected = true;
          c.mesh.visible = false;
          this.sessionCoins += 5;
          this.save.coins += 5;
          p.boostEnergy = Math.min(100, p.boostEnergy + 22);
          FourWheel.audio.playCoin();
          this.particles.emitBurst(c.pos, 10, [0xfbbf24, 0xfef08a], 7, 10);
          this.el.hudCoins.textContent = String(this.save.coins);
        }
      }

      // Checkpoints (Race mode only)
      if (this.mode === 'race') {
        for (let i = 0; i < this.world.checkpoints.length; i++) {
          const cp = this.world.checkpoints[i];
          if (cp.index > p.checkpointIndex && p.pos.distanceToSquared(cp.pos) < 49) {
            p.checkpointIndex = cp.index;
            p.checkpointPos.copy(cp.pos).add(new THREE.Vector3(0, 0.5, 0));
            p.checkpointYaw = cp.yaw;
            if (!cp.activated) {
              cp.activated = true;
              cp.flagMat.color.setHex(0x22c55e);
              cp.flagMat.emissive.setHex(0x16a34a);
              FourWheel.audio.playCheckpoint();
              this.particles.emitBurst(cp.pos, 16, [0x22c55e, 0xfef08a], 9, 10);
              this._showToast(`${cp.label.toUpperCase()}!`);
            }
          }
        }
      }

      // Mystery Crates (all racers in race mode)
      for (let i = 0; i < this.world.crates.length; i++) {
        const cr = this.world.crates[i];
        if (cr.cooldown > 0) continue;
        for (let j = 0; j < this.racers.length; j++) {
          const r = this.racers[j];
          if (r.phys.pos.distanceToSquared(cr.pos) < 4.5) {
            cr.cooldown = 4.5;
            cr.mesh.visible = false;
            const item = Math.random() < 0.65 ? 'shock' : 'rocket';
            r.phys.gadget = item;
            if (r.isPlayer) {
              FourWheel.audio.playPickup();
              this._updateGadgetHud();
              this._showToast(item === 'shock' ? 'DAPAT GRANAT KEJUT!' : 'DAPAT ROKET TURBO!');
            }
            this.particles.emitBurst(cr.pos, 10, [0x38bdf8, 0xffffff], 7, 10);
            break;
          }
        }
      }

      // Bot checkpoint updates & finish detection
      const finishVec = new THREE.Vector3(courseDef.finishCenter.x, courseDef.finishCenter.y, courseDef.finishCenter.z);
      for (let i = 0; i < this.racers.length; i++) {
        const r = this.racers[i];
        if (!r.isPlayer && this.mode === 'race') {
          for (let cIdx = 0; cIdx < this.world.checkpoints.length; cIdx++) {
            const cp = this.world.checkpoints[cIdx];
            if (cp.index > r.phys.checkpointIndex && r.phys.pos.distanceToSquared(cp.pos) < 55) {
              r.phys.checkpointIndex = cp.index;
              r.phys.checkpointPos.copy(cp.pos).add(new THREE.Vector3(0, 0.5, 0));
              r.checkpointWpIndex = r.wpIndex;
            }
          }
        }

        if (!r.phys.finished && r.phys.pos.distanceTo(finishVec) < courseDef.finishRadius && r.phys.pos.y >= finishVec.y - 3) {
          r.phys.finished = true;
          r.phys.finishTime = this.raceTime;
          if (r.isPlayer) {
            this._finishRace();
            break;
          }
        }
      }
    }

    _updateGadgetHud() {
      const g = this.playerRacer && this.playerRacer.phys.gadget;
      if (g === 'shock') {
        this.el.hudGadgetSlot.classList.remove('empty');
        this.el.hudGadgetName.textContent = 'Granat Kejut';
        this.el.btnTouchGadget.classList.remove('disabled');
      } else if (g === 'rocket') {
        this.el.hudGadgetSlot.classList.remove('empty');
        this.el.hudGadgetName.textContent = 'Roket Turbo';
        this.el.btnTouchGadget.classList.remove('disabled');
      } else {
        this.el.hudGadgetSlot.classList.add('empty');
        this.el.hudGadgetName.textContent = 'Kosong';
        this.el.btnTouchGadget.classList.add('disabled');
      }
    }

    _resolveRacerBumps() {
      const minDist = 1.65;
      const minSq = minDist * minDist;
      const q = this.autoDowngraded ? 'low' : (this.save.quality || 'high');
      const burstCount = q === 'low' ? 2 : q === 'balanced' ? 4 : 7;
      for (let i = 0; i < this.racers.length; i++) {
        for (let j = i + 1; j < this.racers.length; j++) {
          const a = this.racers[i].phys;
          const b = this.racers[j].phys;
          if (a.respawnTimer > 0 || b.respawnTimer > 0) continue;
          const dx = b.pos.x - a.pos.x;
          const dy = b.pos.y - a.pos.y;
          const dz = b.pos.z - a.pos.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < minSq && dSq > 1e-4) {
            const d = Math.sqrt(dSq);
            const nx = dx / d;
            const nz = dz / d;
            const overlap = (minDist - d) * 0.5;
            a.pos.x -= nx * overlap;
            a.pos.z -= nz * overlap;
            b.pos.x += nx * overlap;
            b.pos.z += nz * overlap;

            // Slight velocity exchange
            const push = 3.2;
            a.vel.x -= nx * push;
            a.vel.z -= nz * push;
            b.vel.x += nx * push;
            b.vel.z += nz * push;

            if (this.racers[i].isPlayer || this.racers[j].isPlayer) {
              const hitPoint = TMP_DESIRED_POS.set(
                (a.pos.x + b.pos.x) * 0.5,
                Math.min(a.pos.y, b.pos.y) + 0.55,
                (a.pos.z + b.pos.z) * 0.5
              );
              this.particles.emitBurst(hitPoint, burstCount, [0xfbbf24, 0xf8fafc, 0xf97316], 5.5, 11);
              if (this.simTime - (this.lastBumpSoundTime || -1) > 0.2) {
                this.lastBumpSoundTime = this.simTime;
                FourWheel.audio.playBotBump();
                this.cameraShake = Math.max(this.cameraShake, 0.1);
              }
            }
          }
        }
      }
    }

    _computeRaceRank() {
      const wps = this.world.def.waypoints || [];
      const finish = this.world.def.finishCenter;
      const scores = this.racers.map((r) => {
        if (r.phys.finished) {
          return { racer: r, score: 1000000 - r.phys.finishTime };
        }
        if (wps.length > 0) {
          let idx = Math.min(r.rankWpIndex || 0, wps.length - 1);
          const lookAheadEnd = Math.min(wps.length - 1, idx + 3);
          for (let probe = idx; probe <= lookAheadEnd; probe++) {
            const wp = wps[probe];
            const dWp = Math.hypot(wp.x - r.phys.pos.x, wp.z - r.phys.pos.z);
            if (dWp < 14 && probe < wps.length - 1) {
              idx = probe + 1;
            }
          }
          r.rankWpIndex = idx;
        }
        const wpIdx = r.rankWpIndex || 0;
        const target = wps[Math.min(wpIdx, wps.length - 1)] || finish;
        const distToTarget = Math.hypot(
          target.x - r.phys.pos.x,
          (target.y || 0) - r.phys.pos.y,
          target.z - r.phys.pos.z
        );
        return { racer: r, score: wpIdx * 1000 - distToTarget };
      });
      scores.sort((a, b) => b.score - a.score);
      return scores.findIndex((s) => s.racer === this.playerRacer) + 1;
    }

    _finishRace() {
      this.state = 'finished';
      FourWheel.audio.stopMusic();
      FourWheel.audio.updateRoll(0, false, false);
      FourWheel.audio.playWin();
      if (this.el.speedLines) this.el.speedLines.classList.remove('active');

      const courseDef = this.world.def;
      const pPos = this.playerRacer.phys.pos;
      this.particles.emitConfetti(pPos.clone().add(new THREE.Vector3(0, 2.2, 0)), 64);
      this.particles.emitLandingRing(pPos, 1.35, 0xf5c16c);
      this._flashScreen('celebrate');
      this._spawnCssConfetti();
      this.finishOrbitAngle = 0;
      this.finishWaveTimer = 0.55;
      this.finishModalDelay = 2.0; // Brief celebratory party before leaderboard/result opens
      this.finishActionsDelay = 5.0; // 5 seconds countdown before continue options appear

      const rank = this._computeRaceRank();
      const diff = this._getBotDifficulty();
      let placementBonus = this.mode === 'hardcore' ? 90 : Math.round(Math.max(20, (7 - rank) * 25) * diff.coinMult);
      if (this.isDailyRun) {
        if (this.dailyModifier && this.dailyModifier.id === 'coins') {
          this.sessionCoins *= 2;
          placementBonus *= 2;
        }
        placementBonus += 60;
      }
      this.sessionCoins += placementBonus;
      this.save.coins += placementBonus;

      this._unlockAchievement('first_finish');
      if (this.mode === 'race' && rank === 1) this._unlockAchievement('champion');
      if (this.mode === 'hardcore') this._unlockAchievement('hardcore_win');
      if (courseDef.id === 'volcano') this._unlockAchievement('volcano_king');

      const recKey = `${courseDef.id}_${this.mode}`;
      const prevBest = this.save.records[recKey];
      const isNewRecord = !prevBest || this.raceTime < prevBest;
      if (isNewRecord) {
        this.save.records[recKey] = this.raceTime;
        FourWheel.ghost.saveGhostRun(recKey, this.save.equippedRig, this.ghostRecorder.frames, this.raceTime);
      }
      writeSave(this.save);
      this._submitScoreToApi(courseDef.id, this.mode, this.raceTime);

      const badgeText = isNewRecord ? 'REKOR BARU!' : 'FINISH!';
      const titleText = this.mode === 'hardcore' ? 'PUNCAK TAKLUK!' : `JUARA ${rank}!`;
      this.el.hud.classList.add('hidden');
      this.el.touchControls.classList.add('hidden');
      this.el.resultBadge.textContent = badgeText;
      this.el.resultTitle.textContent = titleText;
      this.el.resultSubtitle.textContent = `${courseDef.name} selesai dengan mulus.`;
      this.el.resultTime.textContent = formatTime(this.raceTime);
      this.el.resultBest.textContent = formatTime(this.save.records[recKey]);
      this.el.resultCoins.textContent = `+${this.sessionCoins}`;
      if (this.el.resultCombo) this.el.resultCombo.textContent = `${this.bestStuntCombo}x`;

      // Show celebratory banner first; result modal & actions open with timed pacing
      if (this.el.finishBannerBadge) this.el.finishBannerBadge.textContent = badgeText;
      if (this.el.finishBannerTitle) this.el.finishBannerTitle.textContent = titleText;
      if (this.el.finishBannerSub) this.el.finishBannerSub.textContent = 'Merayakan garis finish...';
      if (this.el.finishBanner) this.el.finishBanner.classList.remove('hidden');
      if (this.el.resultActions) this.el.resultActions.classList.add('hidden');
      if (this.el.resultActionsLock) this.el.resultActionsLock.classList.remove('hidden');
      if (this.el.resultLockSec) this.el.resultLockSec.textContent = '5';
    }

    _stepSimulation(dt) {
      this.simTime += dt;
      this.world.update(this.simTime, dt);
      this.particles.update(dt);

      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.el.hudToast.classList.add('hidden');
      }
      if (this.stuntComboTimer > 0) {
        this.stuntComboTimer -= dt;
        if (this.stuntComboTimer <= 0) {
          this.stuntCombo = 0;
          if (this.el.hudCombo) this.el.hudCombo.classList.add('hidden');
        }
      }

      if (this.state === 'countdown') {
        this.countdownTimer -= dt;
        const step = Math.ceil(this.countdownTimer);
        if (step !== this.lastCountdownStep && step >= 0) {
          this.lastCountdownStep = step;
          if (step > 0) {
            this.el.countdownText.textContent = String(step);
            this.el.countdownOverlay.classList.remove('pop');
            void this.el.countdownOverlay.offsetWidth;
            this.el.countdownOverlay.classList.add('pop');
            FourWheel.audio.playCountdown(false);
          } else {
            this.el.countdownText.textContent = 'GAS!';
            this.el.countdownOverlay.classList.remove('pop');
            void this.el.countdownOverlay.offsetWidth;
            this.el.countdownOverlay.classList.add('pop');
            FourWheel.audio.playCountdown(true);
            FourWheel.audio.startMusic(this.world && this.world.def ? this.world.def.id : 'skyward');
            this.state = 'playing';
            setTimeout(() => {
              if (this.state !== 'countdown') this.el.countdownOverlay.classList.add('hidden');
            }, 520);
          }
        }
        return;
      }

      if (this.state === 'finished') {
        this.finishOrbitAngle += dt * 0.72;
        this.finishWaveTimer -= dt;
        if (this.finishWaveTimer <= 0 && this.playerRacer) {
          this.finishWaveTimer = 0.72;
          const pPos = this.playerRacer.phys.pos;
          const burstPos = pPos.clone().add(
            new THREE.Vector3((Math.random() - 0.5) * 8, 2.8 + Math.random() * 2.5, (Math.random() - 0.5) * 8)
          );
          this.particles.emitConfetti(burstPos, 28);
          this.particles.emitBurst(burstPos, 16, [0xf5c16c, 0xfb923c, 0xffffff], 8, 12);
        }
        if (this.finishModalDelay > 0) {
          this.finishModalDelay -= dt;
          if (this.finishModalDelay <= 0) {
            if (this.el.finishBanner) this.el.finishBanner.classList.add('hidden');
            this.el.resultModal.classList.remove('hidden');
          }
        } else if (this.finishActionsDelay > 0) {
          this.finishActionsDelay -= dt;
          const secLeft = Math.max(0, Math.ceil(this.finishActionsDelay));
          if (this.el.resultLockSec) this.el.resultLockSec.textContent = String(secLeft);
          if (this.finishActionsDelay <= 0) {
            if (this.el.resultActionsLock) this.el.resultActionsLock.classList.add('hidden');
            if (this.el.resultActions) this.el.resultActions.classList.remove('hidden');
          }
        }
        return;
      }

      if (this.state !== 'playing') return;

      this.raceTime += dt;
      if (this.playerRacer) {
        this.ghostRecorder.sample(this.raceTime, this.playerRacer.phys);
      }
      if (this.ghostPlayer) {
        this.ghostPlayer.update(this.raceTime);
      }

      const courseDef = this.world.def;
      const pInput = this._getPlayerInput();

      for (let i = 0; i < this.racers.length; i++) {
        const r = this.racers[i];
        const inp = r.isPlayer ? pInput : this._getBotInput(r, courseDef, dt);
        r.lastSteer = inp.steer;
        r.phys.step(dt, inp, this.world.platforms, this.world.hazards, courseDef.fallLimitY);
      }

      this._resolveRacerBumps();
      this._updateProjectiles(dt);
      this._updatePickupsAndCheckpoints();

      // Player tire trail & boost particles
      const pp = this.playerRacer.phys;
      const horizSpeed = Math.hypot(pp.vel.x, pp.vel.z);
      const boostActive = pp.isBoosting || pp.boostPadTimer > 0;
      if (this.el.speedLines) {
        this.el.speedLines.classList.remove('hidden');
        this.el.speedLines.classList.toggle('active', boostActive && horizSpeed > 10);
      }
      const qEff = this.autoDowngraded ? 'low' : (this.save.quality || 'high');
      const dustProb = qEff === 'low' ? 0.12 : qEff === 'balanced' ? 0.28 : 0.48;
      if (boostActive && Math.random() < (qEff === 'low' ? 0.35 : 0.78)) {
        this.particles.emitWheelTrail(pp.pos, pp.yaw, pp.boostPadTimer > 0 ? 0x38bdf8 : 0xf97316);
      }
      if (pp.isDrifting && Math.random() < (qEff === 'low' ? 0.25 : 0.65)) {
        this.particles.emitDriftSpark(pp.pos, pp.yaw);
      } else if (pp.grounded && ((horizSpeed > 6 && Math.abs(pInput.steer) > 0.55) || (horizSpeed > 5 && pInput.throttle < -0.4)) && Math.random() < dustProb) {
        this.particles.emitDust(pp.pos, 0xd6d3d1);
      }

      // Rolling tire & airborne wind audio
      const totalSpeed = Math.hypot(pp.vel.x, pp.vel.y, pp.vel.z);
      FourWheel.audio.updateRoll(horizSpeed / 26, pp.grounded && pp.respawnTimer <= 0, pp.isBoosting, totalSpeed / 32);

      // Update HUD
      this.el.hudTimerVal.textContent = formatTime(this.raceTime);
      this.el.hudSpeed.textContent = `${Math.round(horizSpeed * 3.6)} km/h`;
      this.el.hudBoostFill.style.width = `${Math.round(pp.boostEnergy)}%`;
      if (this.el.hudBoostFill.parentElement) {
        this.el.hudBoostFill.parentElement.classList.toggle('boosting', boostActive);
      }
      if (this.el.hudGhostGap && this.ghostPlayer) {
        const gap = this.ghostPlayer.getGapMeters(pp.pos, courseDef.finishCenter);
        if (gap !== null) {
          this.el.hudGhostGap.classList.remove('hidden');
          const ahead = gap >= 0;
          this.el.hudGhostGap.classList.toggle('ahead', ahead);
          this.el.hudGhostGap.classList.toggle('behind', !ahead);
          this.el.hudGhostGap.textContent = `Ghost: ${ahead ? '+' : ''}${gap.toFixed(1)}m`;
        }
      }

      const startZ = courseDef.startPos.z;
      const totalDist = Math.hypot(
        courseDef.finishCenter.x - courseDef.startPos.x,
        courseDef.finishCenter.y - courseDef.startPos.y,
        courseDef.finishCenter.z - startZ
      );
      const remDist = Math.hypot(
        courseDef.finishCenter.x - pp.pos.x,
        courseDef.finishCenter.y - pp.pos.y,
        courseDef.finishCenter.z - pp.pos.z
      );
      const prog = FourWheel.physics.clamp((1 - remDist / Math.max(1, totalDist)) * 100, 0, 100);
      this.el.hudProgressFill.style.width = `${prog.toFixed(1)}%`;

      if (this.mode === 'race') {
        const rank = this._computeRaceRank();
        this.el.hudPrimaryVal.textContent = `${rank} / ${this.racers.length}`;
      } else {
        const alt = Math.max(0, Math.round(pp.pos.y));
        if (alt > this.maxHeightReached) this.maxHeightReached = alt;
        this.el.hudPrimaryVal.textContent = `${alt}m / ${courseDef.targetHeight}m`;
      }
    }

    _updateCamera(dt) {
      if (this.state === 'menu' && this.playerRacer) {
        const target = this.playerRacer.phys.pos;
        const sway = Math.sin(this.simTime * 0.32) * 0.45;
        this.camera.position.set(
          target.x + Math.sin(sway) * 6.4,
          target.y + 3.4,
          target.z + Math.cos(sway) * 6.4
        );
        this.camera.lookAt(target.x, target.y + 1.35, target.z - 16);
        return;
      }

      if (this.state === 'finished' && this.playerRacer) {
        const target = this.playerRacer.phys.pos;
        const rad = 8.4;
        const desiredPos = TMP_DESIRED_POS.set(
          target.x + Math.sin(this.finishOrbitAngle) * rad,
          target.y + 3.8 + Math.sin(this.finishOrbitAngle * 2.0) * 0.45,
          target.z + Math.cos(this.finishOrbitAngle) * rad
        );
        this.camPos.lerp(desiredPos, Math.min(1, dt * 4.5));
        this.camLook.lerp(TMP_DESIRED_LOOK.set(target.x, target.y + 1.5, target.z), Math.min(1, dt * 6));
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(this.camLook);
        return;
      }

      if (!this.playerRacer) return;
      const pp = this.playerRacer.phys;

      // Gently re-center manual camera orbit when driving and not dragging
      if (!this.mouseDrag.active && this.touchOrbit.id === null) {
        this.camOrbitYaw = FourWheel.physics.lerp(this.camOrbitYaw, 0, Math.min(1, dt * 1.8));
        this.camOrbitPitch = FourWheel.physics.lerp(this.camOrbitPitch, 0, Math.min(1, dt * 1.8));
      }

      const camYaw = pp.yaw + this.camOrbitYaw;
      const backX = Math.sin(camYaw);
      const backZ = Math.cos(camYaw);
      const horizSpd = Math.hypot(pp.vel.x, pp.vel.z);
      const speedPull = FourWheel.physics.clamp(horizSpd / 28, 0, 1);
      const dist = 9.4 + speedPull * 1.15;
      const height = 4.55 + this.camOrbitPitch * 5.0 - speedPull * 0.25;
      const lookAhead = 4.5 + speedPull * 2.4;

      const desiredPos = TMP_DESIRED_POS.set(
        pp.pos.x + backX * dist,
        pp.pos.y + height,
        pp.pos.z + backZ * dist
      );
      const desiredLook = TMP_DESIRED_LOOK.set(
        pp.pos.x - backX * lookAhead + pp.vel.x * 0.08,
        pp.pos.y + 1.45,
        pp.pos.z - backZ * lookAhead + pp.vel.z * 0.08
      );

      const smooth = Math.min(1, dt * 9.5);
      this.camPos.lerp(desiredPos, smooth);
      this.camLook.lerp(desiredLook, Math.min(1, dt * 12));

      this.camera.position.copy(this.camPos);
      if (this.cameraShake > 0) {
        this.cameraShake = Math.max(0, this.cameraShake - dt * 2.1);
        this.camera.position.x += (Math.random() - 0.5) * this.cameraShake * 0.85;
        this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.85;
      }
      this.camera.lookAt(this.camLook);

      // Speed-based FOV kick
      const speed = Math.hypot(pp.vel.x, pp.vel.z);
      const targetFov = pp.isBoosting || pp.boostPadTimer > 0 ? 76 : 63 + FourWheel.physics.clamp(speed / 30, 0, 1) * 7;
      if (Math.abs(this.camera.fov - targetFov) > 0.1) {
        this.camera.fov = FourWheel.physics.lerp(this.camera.fov, targetFov, Math.min(1, dt * 7));
        this.camera.updateProjectionMatrix();
      }

      // Keep shadow frustum centered near player for razor-sharp shadows everywhere
      this.sunLight.position.set(pp.pos.x + 22, pp.pos.y + 40, pp.pos.z + 24);
      this.sunLight.target.position.copy(pp.pos);
    }

    _loop(now) {
      requestAnimationFrame(this._loop);

      const frameDt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;

      if (this.state !== 'paused') {
        // Adaptive FPS monitor for mobile/low-end GPUs
        if (this.state === 'playing' && !this.autoDowngraded && this.save.quality === 'high') {
          this.fpsSampleTimer += frameDt;
          this.fpsFrameCount++;
          if (this.fpsSampleTimer >= 3.0) {
            const avgFps = this.fpsFrameCount / this.fpsSampleTimer;
            this.fpsSampleTimer = 0;
            this.fpsFrameCount = 0;
            if (avgFps < 30) {
              this.autoDowngraded = true;
              this.renderer.setPixelRatio(1);
              this.renderer.shadowMap.enabled = false;
              this.sunLight.castShadow = false;
              if (this.world) {
                this.world.maxAmbientParticles = Math.min(this.world.maxAmbientParticles || 28, 28);
              }
              this._showToast('Mode Performa Aktif (FPS Optimal)');
            }
          }
        }

        if (this.hitstopTimer > 0) {
          this.hitstopTimer = Math.max(0, this.hitstopTimer - frameDt);
        } else {
          const FIXED_DT = 1 / 60;
          this.accumulator += frameDt;
          let steps = 0;
          while (this.accumulator >= FIXED_DT && steps < 4) {
            this._stepSimulation(FIXED_DT);
            this.accumulator -= FIXED_DT;
            steps++;
          }
        }

        // Sync visual meshes (with subtle invulnerability blink after respawn)
        for (let i = 0; i < this.racers.length; i++) {
          const r = this.racers[i];
          r.mesh.sync(r.phys, frameDt, r.lastSteer, this.simTime);
          if (r.phys.invulnTimer > 0) {
            r.mesh.root.visible = Math.floor(this.simTime * 16) % 2 === 0;
          } else {
            r.mesh.root.visible = r.phys.respawnTimer <= 0;
          }
        }

        this._updateCamera(frameDt);
      }

      if (this._useBloomComposer()) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    }
  }

  async function bootstrap() {
    if (!global.THREE) {
      const status = document.getElementById('boot-status');
      const err = document.getElementById('boot-error');
      if (status) status.classList.add('hidden');
      if (err) err.classList.remove('hidden');
      return;
    }
    const status = document.getElementById('boot-status');
    try {
      if (FourWheel.models && typeof FourWheel.models.preloadAll === 'function') {
        if (status) status.textContent = 'Memuat model 3D & lintasan...';
        await FourWheel.models.preloadAll(4000, (done, total) => {
          if (status) status.textContent = `Memuat model 3D (${done}/${total})...`;
        });
      }
      FourWheel.game = new FourWheelGame();
    } catch (err) {
      console.error(err);
      const errEl = document.getElementById('boot-error');
      if (status) status.textContent = 'Terjadi kesalahan saat memulai WebGL.';
      if (errEl) errEl.classList.remove('hidden');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
