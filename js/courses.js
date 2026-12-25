(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});

  const SURFACE_COLORS = {
    normal: 0x334155,
    start: 0x1e293b,
    accent: 0xf97316,
    boost: 0x06b6d4,
    ice: 0x93c5fd,
    mud: 0x78350f,
    bounce: 0xec4899,
    seesaw: 0xfacc15,
    turntable: 0x8b5cf6,
    moving: 0x14b8a6,
    finish: 0x22c55e,
  };

  function buildSkywardCourse() {
    // Course 1: Flagship 4Wheel Challenge Sunny Bay Arena (Blue/Yellow tracks, Green bumper trims, Beach Sunset + Ocean!)
    const platforms = [
      // Wide Start plaza over turquoise bay (deep royal blue + emerald green curbs)
      { kind: 'box', surface: 'normal', x: 0, y: -0.5, z: 0, w: 26, h: 1.4, d: 24, color: 0x1d4ed8, trim: 0x059669 },
      // Warmup uphill sunny yellow ramp (+4m)
      { kind: 'box', surface: 'normal', x: 0, y: 1.5, z: -22, w: 20, h: 1.4, d: 24, rx: 0.17, color: 0xeab308, trim: 0x059669 },
      // Wide Boost strip at top of first ramp
      { kind: 'box', surface: 'boost', boostForce: 22, x: 0, y: 3.55, z: -38, w: 20, h: 1.4, d: 10, color: SURFACE_COLORS.boost },
      // Wide royal blue bridge with pendulum
      { kind: 'box', surface: 'normal', x: 0, y: 3.6, z: -58, w: 18, h: 1.4, d: 20, color: 0x2563eb, trim: 0x16a34a },
      // Checkpoint 1 deck
      { kind: 'box', surface: 'normal', x: 0, y: 3.8, z: -77, w: 22, h: 1.4, d: 15, color: 0x059669, trim: 0xfacc15 },
      // Twin wide yellow seesaw planks (left & right choice!)
      { kind: 'seesaw', surface: 'normal', seesawAxis: 'x', x: -5.2, y: 4.3, z: -92, w: 8.2, h: 0.95, d: 14, color: 0xeab308 },
      { kind: 'seesaw', surface: 'normal', seesawAxis: 'x', x: 5.2, y: 4.3, z: -92, w: 8.2, h: 0.95, d: 14, color: 0xeab308 },
      // Landing deck + Wide Bounce pad up to upper tier
      { kind: 'box', surface: 'normal', x: 0, y: 5.2, z: -108, w: 22, h: 1.4, d: 15, color: 0x1d4ed8, trim: 0xea580c },
      { kind: 'box', surface: 'bounce', bounceVel: 20, x: 0, y: 5.85, z: -112, w: 9.5, h: 0.65, d: 7, color: SURFACE_COLORS.bounce },
      // Upper tier landing (+7m higher -> y = 12.2)
      { kind: 'box', surface: 'normal', x: 0, y: 11.7, z: -127, w: 22, h: 1.4, d: 18, color: 0xeab308, trim: 0x1d4ed8 },
      // Giant Sweeper Turntable Arena
      { kind: 'turntable', surface: 'normal', spinSpeed: 0.65, x: 0, y: 12.0, z: -146, w: 22, h: 1.4, d: 22, color: 0x7c3aed },
      // Checkpoint 2 deck + uphill ramp
      { kind: 'box', surface: 'normal', x: 0, y: 12.2, z: -164, w: 20, h: 1.4, d: 16, color: 0x059669, trim: 0xfacc15 },
      { kind: 'box', surface: 'normal', x: 0, y: 14.5, z: -182, w: 18, h: 1.4, d: 22, rx: 0.21, color: 0xea580c, trim: 0xfef08a },
      // Split path: wide boost bridge (center) + wide safe left/right paths
      { kind: 'box', surface: 'boost', boostForce: 22, x: 0, y: 16.8, z: -201, w: 7.5, h: 1.4, d: 16, color: SURFACE_COLORS.boost },
      { kind: 'box', surface: 'normal', x: -8.8, y: 16.7, z: -201, w: 7.0, h: 1.4, d: 16, color: 0x3b82f6, trim: 0x22c55e },
      { kind: 'box', surface: 'normal', x: 8.8, y: 16.7, z: -201, w: 7.0, h: 1.4, d: 16, color: 0x3b82f6, trim: 0x22c55e },
      // Wide Moving bridges climbing gently
      { kind: 'moving', surface: 'normal', x: 0, y: 17.6, z: -217, w: 14, h: 1.4, d: 10, moveAmp: [4.5, 0, 0], moveSpeed: 1.35, movePhase: 0, color: 0xfacc15 },
      { kind: 'moving', surface: 'normal', x: 0, y: 18.8, z: -229, w: 14, h: 1.4, d: 10, moveAmp: [4.5, 0, 0], moveSpeed: 1.35, movePhase: Math.PI, color: 0x14b8a6 },
      // Checkpoint 3 + Final Mega Launch Ramp
      { kind: 'box', surface: 'normal', x: 0, y: 19.6, z: -244, w: 20, h: 1.4, d: 16, color: 0x10b981, trim: 0xfacc15 },
      { kind: 'box', surface: 'boost', boostForce: 24, x: 0, y: 22.8, z: -262, w: 16, h: 1.4, d: 22, rx: 0.30, color: SURFACE_COLORS.boost },
      // Grand Finish Podium
      { kind: 'box', surface: 'finish', x: 0, y: 24.5, z: -292, w: 28, h: 1.6, d: 26, color: SURFACE_COLORS.finish, trim: 0xfbbf24 },
    ];

    const hazards = [
      { kind: 'bumper', x: -4.2, y: 5.1, z: -53, radius: 1.35, speed: 1.6, moveAmp: [3.2, 0, 0], knockPower: 14, bounceY: 7.5, color: 0xec4899 },
      { kind: 'bumper', x: 4.2, y: 5.1, z: -63, radius: 1.35, speed: 1.6, phase: Math.PI, moveAmp: [3.2, 0, 0], knockPower: 14, bounceY: 7.5, color: 0xfacc15 },
      { kind: 'pendulum', x: 0, y: 11.5, z: -58, length: 6.9, radius: 1.15, speed: 2.1, phase: 0, axis: 'z', knockPower: 14 },
      { kind: 'bumper', x: 0, y: 13.7, z: -127, radius: 1.5, speed: 1.9, moveAmp: [6.0, 0, 0], knockPower: 15, bounceY: 8.5, color: 0x22c55e },
      { kind: 'sweeper', x: 0, y: 13.4, z: -146, length: 14.5, radius: 0.55, speed: 1.85, phase: 0, knockPower: 15 },
      { kind: 'pendulum', x: 0, y: 24.8, z: -201, length: 6.9, radius: 1.05, speed: 2.3, phase: 1.2, axis: 'z', knockPower: 15 },
    ];

    const checkpoints = [
      { x: 0, y: 4.4, z: -77, yaw: 0, label: 'Checkpoint 1' },
      { x: 0, y: 12.8, z: -164, yaw: 0, label: 'Checkpoint 2' },
      { x: 0, y: 20.2, z: -244, yaw: 0, label: 'Checkpoint Final' },
    ];

    const coins = [
      { x: 0, y: 1.4, z: -16 }, { x: -2.2, y: 2.3, z: -24 }, { x: 2.2, y: 3.1, z: -30 },
      { x: 0, y: 4.8, z: -38 }, { x: 0, y: 5.5, z: -45 },
      { x: -3.8, y: 6.2, z: -92 }, { x: 3.8, y: 6.2, z: -92 },
      { x: 0, y: 10.5, z: -116 }, { x: 0, y: 13.6, z: -140 }, { x: 0, y: 13.6, z: -152 },
      { x: 0, y: 18.0, z: -198 }, { x: 0, y: 18.0, z: -204 },
      { x: 0, y: 24.5, z: -260 }, { x: 0, y: 27.0, z: -275 },
    ];

    const itemCrates = [
      { x: -3.5, y: 5.0, z: -74 },
      { x: 3.5, y: 5.0, z: -74 },
      { x: 0, y: 13.4, z: -162 },
      { x: -3.2, y: 20.8, z: -242 },
      { x: 3.2, y: 20.8, z: -242 },
    ];

    const waypoints = [
      { x: 0, y: 0, z: -10, boost: true },
      { x: 0, y: 4, z: -38, boost: true, jump: true },
      { x: 0, y: 4, z: -58 },
      { x: 0, y: 4.3, z: -77 },
      { x: 3.5, y: 5.4, z: -92 },
      { x: 0, y: 5.8, z: -112, jump: false },
      { x: 0, y: 12.2, z: -127 },
      { x: 0, y: 12.6, z: -146, jump: true },
      { x: 0, y: 12.8, z: -164 },
      { x: 0, y: 17.3, z: -201, boost: true, jump: true },
      { x: 0, y: 18.2, z: -217, jump: true },
      { x: 0, y: 19.4, z: -229, jump: true },
      { x: 0, y: 20.2, z: -244 },
      { x: 0, y: 24.0, z: -268, boost: true, jump: true },
      { x: 0, y: 25.3, z: -292 },
    ];

    return {
      id: 'skyward',
      name: 'Skyward Plaza',
      difficulty: 'Pemula',
      subtitle: 'Arena pantai cerah dengan balon udara & rintangan seru.',
      skyTop: 0x38bdf8,
      skyMid: 0xf9a8d4,
      skyBottom: 0xfde68a,
      fogColor: 0xfed7aa,
      ocean: true,
      fallLimitY: -12,
      startPos: { x: 0, y: 0.4, z: 4 },
      startYaw: 0,
      finishCenter: { x: 0, y: 25.5, z: -292 },
      finishRadius: 11,
      targetHeight: 26,
      platforms,
      hazards,
      checkpoints,
      coins,
      itemCrates,
      waypoints,
    };
  }

  function buildNeonFactoryCourse() {
    // Course 2: Zig-zag vertical factory climb with wind fans, ice alley, twin pendulums, elevator & bounce chain
    const platforms = [
      // Start deck
      { kind: 'box', surface: 'normal', x: 0, y: -0.5, z: 0, w: 26, h: 1.2, d: 22, color: 0x0f766e, trim: 0x06b6d4 },
      // Climb 1 straight ramp
      { kind: 'box', surface: 'normal', x: 0, y: 2.2, z: -20, w: 18, h: 1.2, d: 24, rx: 0.23, color: 0x14b8a6, trim: 0xf97316 },
      // Corner deck turning RIGHT (+X)
      { kind: 'box', surface: 'normal', x: 0, y: 4.8, z: -36, w: 18, h: 1.2, d: 16, color: 0x0f766e, trim: 0x06b6d4 },
      // Wind Fan Bridge going +X
      { kind: 'box', surface: 'normal', x: 18, y: 5.4, z: -36, w: 22, h: 1.2, d: 14, color: 0x2563eb, trim: 0x38bdf8 },
      { kind: 'wind', x: 18, y: 7.4, z: -36, w: 20, h: 4, d: 14, windForce: [0, 0, 12] },
      // Checkpoint 1 corner turning forward (-Z)
      { kind: 'box', surface: 'normal', x: 34, y: 6.0, z: -36, w: 20, h: 1.2, d: 20, color: 0x1e293b, trim: 0x22c55e },
      // Uphill Ice Drift Alley (-Z)
      { kind: 'box', surface: 'ice', x: 34, y: 9.0, z: -56, w: 18, h: 1.2, d: 26, rx: 0.22, color: SURFACE_COLORS.ice },
      { kind: 'box', surface: 'boost', boostForce: 22, x: 34, y: 12.0, z: -74, w: 18, h: 1.2, d: 12, color: SURFACE_COLORS.boost },
      // Mud recovery trap & twin pendulum corridor
      { kind: 'box', surface: 'mud', x: 34, y: 12.0, z: -89, w: 18, h: 1.2, d: 14, color: SURFACE_COLORS.mud },
      { kind: 'box', surface: 'normal', x: 34, y: 12.2, z: -107, w: 16, h: 1.2, d: 20, color: 0x3b82f6, trim: 0xf97316 },
      // Checkpoint 2 + Elevator up!
      { kind: 'box', surface: 'normal', x: 34, y: 12.4, z: -124, w: 20, h: 1.2, d: 16, color: 0x1e293b, trim: 0x22c55e },
      { kind: 'moving', surface: 'normal', x: 34, y: 16.5, z: -138, w: 16, h: 1.2, d: 13, moveAmp: [0, 4.2, 0], moveSpeed: 1.25, movePhase: 0, color: SURFACE_COLORS.moving },
      // High tower landing going LEFT (-X)
      { kind: 'box', surface: 'normal', x: 34, y: 20.6, z: -152, w: 20, h: 1.2, d: 18, color: 0x6366f1, trim: 0xec4899 },
      // Double Turntable Sweeper Gauntlet going -X
      { kind: 'turntable', surface: 'normal', spinSpeed: -0.75, x: 18, y: 21.0, z: -152, w: 18, h: 1.2, d: 18, color: SURFACE_COLORS.turntable },
      { kind: 'turntable', surface: 'normal', spinSpeed: 0.75, x: 3, y: 21.6, z: -152, w: 18, h: 1.2, d: 18, color: SURFACE_COLORS.turntable },
      // Checkpoint 3 & Bounce Pad Stairway
      { kind: 'box', surface: 'normal', x: -12, y: 22.0, z: -152, w: 20, h: 1.2, d: 18, color: 0x1e293b, trim: 0x22c55e },
      { kind: 'box', surface: 'bounce', bounceVel: 20, x: -12, y: 22.7, z: -156, w: 9, h: 0.6, d: 7, color: SURFACE_COLORS.bounce },
      { kind: 'box', surface: 'normal', x: -12, y: 28.5, z: -171, w: 18, h: 1.2, d: 16, color: 0x3b82f6, trim: 0x38bdf8 },
      { kind: 'box', surface: 'bounce', bounceVel: 22, x: -12, y: 29.2, z: -176, w: 9, h: 0.6, d: 7, color: SURFACE_COLORS.bounce },
      // Final Turbo Ramp & Summit Finish
      { kind: 'box', surface: 'boost', boostForce: 24, x: -12, y: 36.0, z: -195, w: 16, h: 1.2, d: 24, rx: 0.28, color: SURFACE_COLORS.boost },
      { kind: 'box', surface: 'finish', x: -12, y: 39.0, z: -224, w: 28, h: 1.6, d: 26, color: SURFACE_COLORS.finish, trim: 0xfbbf24 },
    ];

    const hazards = [
      { kind: 'bumper', x: 34, y: 13.8, z: -89, radius: 1.4, speed: 1.8, moveAmp: [5.2, 0, 0], knockPower: 14, bounceY: 7.5, color: 0x06b6d4 },
      { kind: 'pendulum', x: 34, y: 20.0, z: -102, length: 6.9, radius: 1.15, speed: 2.3, phase: 0, axis: 'z', knockPower: 15 },
      { kind: 'pendulum', x: 34, y: 20.0, z: -112, length: 6.9, radius: 1.15, speed: 2.3, phase: Math.PI, axis: 'z', knockPower: 15 },
      { kind: 'sweeper', x: 18, y: 22.4, z: -152, length: 12.2, radius: 0.55, speed: 2.1, phase: 0, knockPower: 15 },
      { kind: 'sweeper', x: 3, y: 23.0, z: -152, length: 12.2, radius: 0.55, speed: -2.1, phase: 1.0, knockPower: 15 },
      { kind: 'bumper', x: -12, y: 30.3, z: -169, radius: 1.35, speed: 2.0, moveAmp: [4.8, 0, 0], knockPower: 14, bounceY: 8.0, color: 0xec4899 },
    ];

    const checkpoints = [
      { x: 34, y: 6.6, z: -36, yaw: 0, label: 'Checkpoint 1' },
      { x: 34, y: 13.0, z: -124, yaw: 0, label: 'Checkpoint 2' },
      { x: -12, y: 22.6, z: -152, yaw: 0, label: 'Checkpoint 3' },
    ];

    const coins = [
      { x: 0, y: 3.4, z: -20 }, { x: 14, y: 6.5, z: -36 }, { x: 22, y: 6.5, z: -36 },
      { x: 34, y: 10.2, z: -56 }, { x: 34, y: 13.2, z: -74 },
      { x: 34, y: 13.4, z: -107 }, { x: 34, y: 21.8, z: -138 },
      { x: 18, y: 22.6, z: -152 }, { x: 3, y: 23.2, z: -152 },
      { x: -12, y: 27.5, z: -162 }, { x: -12, y: 34.5, z: -182 },
      { x: -12, y: 42.0, z: -206 },
    ];

    const itemCrates = [
      { x: 0, y: 5.9, z: -36 },
      { x: 34, y: 7.2, z: -36 },
      { x: 34, y: 13.6, z: -121 },
      { x: -12, y: 23.2, z: -149 },
    ];

    const waypoints = [
      { x: 0, y: 0, z: -12, boost: true },
      { x: 0, y: 5.4, z: -36 },
      { x: 18, y: 6.0, z: -36, boost: true },
      { x: 34, y: 6.6, z: -36 },
      { x: 34, y: 9.6, z: -56, boost: true },
      { x: 34, y: 12.6, z: -74, boost: true },
      { x: 34, y: 12.8, z: -107, jump: true },
      { x: 34, y: 13.0, z: -124 },
      { x: 34, y: 17.5, z: -138, jump: true },
      { x: 34, y: 21.2, z: -152 },
      { x: 18, y: 21.6, z: -152, jump: true },
      { x: 3, y: 22.2, z: -152, jump: true },
      { x: -12, y: 22.6, z: -156 },
      { x: -12, y: 29.1, z: -176 },
      { x: -12, y: 38.2, z: -198, boost: true, jump: true },
      { x: -12, y: 41.3, z: -224 },
    ];

    return {
      id: 'factory',
      name: 'Neon Factory Climb',
      difficulty: 'Menengah',
      subtitle: 'Kipas angin dorong, lintasan es licin, lift & rantai pegas.',
      skyTop: 0x0f172a,
      skyBottom: 0x0f766e,
      fogColor: 0x134e4a,
      fallLimitY: -12,
      startPos: { x: 0, y: 0.4, z: 4 },
      startYaw: 0,
      finishCenter: { x: -12, y: 40.0, z: -224 },
      finishRadius: 11,
      targetHeight: 40,
      platforms,
      hazards,
      checkpoints,
      coins,
      itemCrates,
      waypoints,
    };
  }

  function buildSummitGauntletCourse() {
    // Course 3: Extreme vertical 4Wheel Challenge spiral climb to high clouds
    const platforms = [
      { kind: 'box', surface: 'normal', x: 0, y: -0.5, z: 0, w: 26, h: 1.2, d: 22, color: 0x4f46e5, trim: 0xf59e0b },
      // Steep ramp + wider balance beam
      { kind: 'box', surface: 'boost', boostForce: 22, x: 0, y: 2.6, z: -20, w: 16, h: 1.2, d: 22, rx: 0.27, color: SURFACE_COLORS.boost },
      { kind: 'box', surface: 'normal', x: 0, y: 5.5, z: -40, w: 7.5, h: 1.2, d: 18, color: 0xf97316, trim: 0xfef08a },
      // Wide Seesaw bridge in mid-air
      { kind: 'seesaw', surface: 'normal', seesawAxis: 'x', x: 0, y: 6.4, z: -59, w: 9.5, h: 0.9, d: 16, color: SURFACE_COLORS.seesaw },
      // Checkpoint 1 + Ice Jump
      { kind: 'box', surface: 'normal', x: 0, y: 6.8, z: -76, w: 20, h: 1.2, d: 15, color: 0x1e293b, trim: 0x22c55e },
      { kind: 'box', surface: 'ice', x: 0, y: 9.8, z: -96, w: 15, h: 1.2, d: 24, rx: 0.24, color: SURFACE_COLORS.ice },
      { kind: 'wind', x: 0, y: 12, z: -96, w: 16, h: 4, d: 22, windForce: [9, 0, 0] },
      // Bounce Chain Climb
      { kind: 'box', surface: 'normal', x: 0, y: 12.8, z: -116, w: 18, h: 1.2, d: 14, color: 0x3b82f6, trim: 0xec4899 },
      { kind: 'box', surface: 'bounce', bounceVel: 21, x: 0, y: 13.5, z: -119, w: 9, h: 0.6, d: 7, color: SURFACE_COLORS.bounce },
      { kind: 'box', surface: 'normal', x: 0, y: 20.0, z: -135, w: 18, h: 1.2, d: 15, color: 0x3b82f6, trim: 0x38bdf8 },
      { kind: 'box', surface: 'bounce', bounceVel: 21, x: 0, y: 20.7, z: -139, w: 9, h: 0.6, d: 7, color: SURFACE_COLORS.bounce },
      // Checkpoint 2 at +27m
      { kind: 'box', surface: 'normal', x: 0, y: 27.0, z: -155, w: 20, h: 1.2, d: 15, color: 0x1e293b, trim: 0x22c55e },
      // Moving Stepping Stones + Sweeper Tower
      { kind: 'moving', surface: 'normal', x: 0, y: 28.2, z: -171, w: 13, h: 1.2, d: 10, moveAmp: [5.5, 0, 0], moveSpeed: 1.6, movePhase: 0, color: SURFACE_COLORS.moving },
      { kind: 'turntable', surface: 'normal', spinSpeed: 0.9, x: 0, y: 29.4, z: -187, w: 21, h: 1.2, d: 21, color: SURFACE_COLORS.turntable },
      { kind: 'moving', surface: 'normal', x: 0, y: 31.2, z: -203, w: 13, h: 1.2, d: 10, moveAmp: [5.5, 0, 0], moveSpeed: 1.6, movePhase: Math.PI, color: SURFACE_COLORS.moving },
      // Checkpoint 3 + Mud & Double Pendulum Gauntlet
      { kind: 'box', surface: 'normal', x: 0, y: 32.0, z: -219, w: 20, h: 1.2, d: 15, color: 0x1e293b, trim: 0x22c55e },
      { kind: 'box', surface: 'normal', x: 0, y: 35.5, z: -241, w: 15, h: 1.2, d: 28, rx: 0.24, color: 0x6366f1, trim: 0xf97316 },
      // Final Sky Mega Ramp
      { kind: 'box', surface: 'boost', boostForce: 25, x: 0, y: 41.5, z: -268, w: 16, h: 1.2, d: 24, rx: 0.31, color: SURFACE_COLORS.boost },
      // Summit Podium (+45m)
      { kind: 'box', surface: 'finish', x: 0, y: 44.0, z: -299, w: 28, h: 1.6, d: 26, color: SURFACE_COLORS.finish, trim: 0xfbbf24 },
    ];

    const hazards = [
      { kind: 'pendulum', x: 0, y: 12.6, z: -40, length: 6.2, radius: 1.05, speed: 2.3, phase: 0, axis: 'z', knockPower: 15 },
      { kind: 'bumper', x: 0, y: 21.8, z: -134, radius: 1.4, speed: 1.8, moveAmp: [5.0, 0, 0], knockPower: 15, bounceY: 8.2, color: 0x38bdf8 },
      { kind: 'sweeper', x: 0, y: 30.8, z: -187, length: 14, radius: 0.55, speed: 2.35, phase: 0, knockPower: 16 },
      { kind: 'pendulum', x: 0, y: 41.8, z: -236, length: 6.9, radius: 1.15, speed: 2.5, phase: 0, axis: 'z', knockPower: 16 },
      { kind: 'pendulum', x: 0, y: 44.0, z: -246, length: 6.9, radius: 1.15, speed: 2.5, phase: Math.PI, axis: 'z', knockPower: 16 },
    ];

    const checkpoints = [
      { x: 0, y: 7.4, z: -76, yaw: 0, label: 'Checkpoint 1' },
      { x: 0, y: 27.6, z: -155, yaw: 0, label: 'Checkpoint 2' },
      { x: 0, y: 32.6, z: -219, yaw: 0, label: 'Checkpoint 3' },
    ];

    const coins = [
      { x: 0, y: 4.0, z: -20 }, { x: 0, y: 6.8, z: -40 }, { x: 0, y: 7.8, z: -59 },
      { x: 0, y: 11.2, z: -96 }, { x: 0, y: 18.2, z: -124 }, { x: 0, y: 25.5, z: -144 },
      { x: 0, y: 31.0, z: -187 }, { x: 0, y: 36.8, z: -241 },
      { x: 0, y: 43.0, z: -268 }, { x: 0, y: 47.0, z: -284 },
    ];

    const itemCrates = [
      { x: -3.2, y: 8.0, z: -73 },
      { x: 3.2, y: 8.0, z: -73 },
      { x: 0, y: 28.2, z: -152 },
      { x: 0, y: 33.2, z: -216 },
    ];

    const waypoints = [
      { x: 0, y: 0, z: -10, boost: true },
      { x: 0, y: 6.2, z: -40 },
      { x: 0, y: 7.0, z: -59 },
      { x: 0, y: 7.4, z: -76 },
      { x: -1.2, y: 10.4, z: -96, boost: true },
      { x: 0, y: 13.4, z: -119 },
      { x: 0, y: 20.6, z: -139 },
      { x: 0, y: 27.6, z: -155 },
      { x: 0, y: 28.8, z: -171, jump: true },
      { x: 0, y: 30.0, z: -187, jump: true },
      { x: 0, y: 31.8, z: -203, jump: true },
      { x: 0, y: 32.6, z: -219 },
      { x: 0, y: 36.2, z: -241 },
      { x: 0, y: 42.2, z: -268, boost: true, jump: true },
      { x: 0, y: 45.8, z: -299 },
    ];

    return {
      id: 'gauntlet',
      name: 'Summit Gauntlet',
      difficulty: 'Ekstrem',
      subtitle: 'Jembatan balok sempit, es + angin kencang, & pendulum ganda.',
      skyTop: 0x1d4ed8,
      skyBottom: 0xfdba74,
      fogColor: 0xfed7aa,
      fallLimitY: -12,
      startPos: { x: 0, y: 0.4, z: 4 },
      startYaw: 0,
      finishCenter: { x: 0, y: 45.0, z: -299 },
      finishRadius: 11,
      targetHeight: 45,
      platforms,
      hazards,
      checkpoints,
      coins,
      itemCrates,
      waypoints,
    };
  }

  function buildVolcanoSpireCourse() {
    const platforms = [
      // Start sandstone/basalt deck with fiery orange curb
      { x: 0, y: 0, z: 0, w: 26, h: 1.5, d: 24, color: 0x57534e, trim: 0xf97316 },
      // Forward conveyor ramp
      { x: 0, y: 1.8, z: -23, w: 18, h: 1.2, d: 20, rx: 0.16, surface: 'conveyor', conveyorSpeed: 9, color: 0x1e293b, trim: 0xfacc15 },
      // Checkpoint 1 terrace
      { x: 0, y: 4.5, z: -44, w: 22, h: 1.4, d: 15, color: 0x78716c, trim: 0xf97316 },
      // Blinking lava-glass stepping bridges
      { kind: 'blinking', x: -4.8, y: 5.5, z: -59, w: 9.5, h: 1.1, d: 11, blinkPeriod: 4.4, blinkOffset: 0.0, color: 0x06b6d4, trim: 0xfacc15 },
      { kind: 'blinking', x: 4.8, y: 6.5, z: -72, w: 9.5, h: 1.1, d: 11, blinkPeriod: 4.4, blinkOffset: 2.2, color: 0x06b6d4, trim: 0xfacc15 },
      // Mid deck with twin pendulums
      { x: 0, y: 7.5, z: -92, w: 22, h: 1.4, d: 24, color: 0x57534e, trim: 0xef4444 },
      // Reverse conveyor challenge (pushes backward!)
      { x: 0, y: 9.0, z: -118, w: 17, h: 1.2, d: 22, ry: Math.PI, surface: 'conveyor', conveyorSpeed: 5.5, color: 0x1e293b, trim: 0xef4444 },
      // Checkpoint 2 + Bounce launch
      { x: 0, y: 10.5, z: -140, w: 22, h: 1.4, d: 15, color: 0x78716c, trim: 0xf97316 },
      { x: 0, y: 11.4, z: -154, w: 10, h: 1.1, d: 8, surface: 'bounce', bounceVel: 21, color: 0xec4899, trim: 0xfef08a },
      // Upper bounce landing
      { x: 0, y: 20.5, z: -172, w: 20, h: 1.4, d: 16, color: 0x57534e, trim: 0xf97316 },
      // Turntable sweeper ring
      { kind: 'turntable', x: 0, y: 21.8, z: -194, w: 21, h: 1.2, d: 21, spinSpeed: -0.75, color: 0x78716c, trim: 0xfacc15 },
      // Moving magma bridge
      { kind: 'moving', x: 0, y: 23.2, z: -214, w: 14, h: 1.2, d: 14, moveAmp: [5.0, 0, 0], moveSpeed: 1.25, color: 0xc2410c, trim: 0xfacc15 },
      // Checkpoint 3 + Final Boost Sky Ramp
      { x: 0, y: 24.5, z: -234, w: 22, h: 1.4, d: 15, color: 0x57534e, trim: 0xf97316 },
      { x: 0, y: 31.5, z: -264, w: 18, h: 1.4, d: 42, rx: 0.34, surface: 'boost', boostForce: 24, color: 0x0284c7, trim: 0x38bdf8 },
      // Volcano Summit Finish!
      { x: 0, y: 44.5, z: -308, w: 28, h: 1.8, d: 26, surface: 'finish', color: 0xffffff, trim: 0xfbbf24 },
    ];

    const hazards = [
      { kind: 'pendulum', x: -1.5, y: 15.0, z: -86, length: 6.2, radius: 1.15, speed: 2.3, maxAngle: 0.9, axis: 'z', knockPower: 16 },
      { kind: 'pendulum', x: 1.5, y: 15.0, z: -98, length: 6.2, radius: 1.15, speed: 2.3, phase: Math.PI, maxAngle: 0.9, axis: 'z', knockPower: 16 },
      { kind: 'bumper', x: 0, y: 22.3, z: -172, radius: 1.45, speed: 2.1, moveAmp: [5.6, 0, 0], knockPower: 15, bounceY: 8.5, color: 0xf97316 },
      { kind: 'sweeper', x: 0, y: 23.1, z: -194, length: 13, radius: 0.55, speed: 2.2, knockPower: 16 },
    ];

    const checkpoints = [
      { x: 0, y: 5.2, z: -44, yaw: 0, label: 'Checkpoint 1' },
      { x: 0, y: 11.2, z: -140, yaw: 0, label: 'Checkpoint 2' },
      { x: 0, y: 25.2, z: -234, yaw: 0, label: 'Checkpoint 3' },
    ];

    const coins = [
      { x: 0, y: 3.2, z: -23 }, { x: -3.2, y: 6.8, z: -59 }, { x: 3.2, y: 7.8, z: -72 },
      { x: 0, y: 9.0, z: -92 }, { x: 0, y: 10.6, z: -118 }, { x: 0, y: 17.5, z: -162 },
      { x: 0, y: 23.5, z: -194 }, { x: 0, y: 24.8, z: -214 }, { x: 0, y: 34, z: -264 },
    ];

    const itemCrates = [
      { x: 0, y: 1.8, z: -10 },
      { x: -3, y: 6.2, z: -46 },
      { x: 0, y: 12.2, z: -142 },
      { x: 0, y: 26.2, z: -236 },
    ];

    const waypoints = [
      { x: 0, y: 1, z: -14, boost: true },
      { x: 0, y: 5.2, z: -44 },
      { x: -3.2, y: 6.2, z: -59 },
      { x: 3.2, y: 7.2, z: -72 },
      { x: 0, y: 8.2, z: -92 },
      { x: 0, y: 10.0, z: -118, boost: true },
      { x: 0, y: 11.2, z: -140 },
      { x: 0, y: 12.0, z: -154, jump: true },
      { x: 0, y: 21.2, z: -172 },
      { x: 0, y: 22.5, z: -194 },
      { x: 0, y: 24.0, z: -214, jump: true },
      { x: 0, y: 25.2, z: -234 },
      { x: 0, y: 32, z: -264, boost: true },
      { x: 0, y: 38.5, z: -283, boost: true, jump: true },
      { x: 0, y: 45.5, z: -305 },
    ];

    return {
      id: 'volcano',
      name: 'Volcano Turbo Spire',
      difficulty: 'Chaos',
      badgeColor: '#ef4444',
      subtitle: 'Konveyor turbo, jembatan kaca berkedip, bandul ganda & tanjakan kawah.',
      skyTop: 0x312e81,
      skyMid: 0xea580c,
      skyBottom: 0xfdba74,
      fogColor: 0xfb923c,
      startPos: { x: 0, y: 1.5, z: 7 },
      startYaw: 0,
      fallLimitY: -12,
      finishCenter: { x: 0, y: 45.4, z: -308 },
      finishRadius: 11,
      targetHeight: 46,
      platforms,
      hazards,
      checkpoints,
      coins,
      itemCrates,
      waypoints,
    };
  }

  function buildLavaCalderaCourse() {
    // Course 5: "Lava Caldera" — Pure volcanic crater climb (Zero water!)
    const platforms = [
      // === 1/3 AWAL (MUDAH): Basalt track, side lava pools & slow moving lava stream ===
      { kind: 'box', surface: 'normal', x: 0, y: -0.5, z: 0, w: 26, h: 1.5, d: 24, color: 0x292524, trim: 0xf97316 },
      { kind: 'box', surface: 'normal', x: 0, y: 1.5, z: -22, w: 20, h: 1.4, d: 24, rx: 0.17, color: 0x44403c, trim: 0xea580c },
      // Wide basalt arena with side lava pools (non-fatal slow+bounce)
      { kind: 'box', surface: 'normal', x: 0, y: 3.6, z: -50, w: 24, h: 1.4, d: 34, color: 0x292524, trim: 0x78716c },
      { kind: 'box', surface: 'lava', x: -8.8, y: 4.25, z: -48, w: 5.5, h: 0.35, d: 22, color: 0xf97316 },
      { kind: 'box', surface: 'lava', x: 8.8, y: 4.25, z: -48, w: 5.5, h: 0.35, d: 22, color: 0xf97316 },
      // Slow-moving lava stream crossing one lane
      { kind: 'moving', surface: 'lava', x: 0, y: 4.3, z: -65, w: 8, h: 0.35, d: 5, moveAmp: [6.5, 0, 0], moveSpeed: 0.9, color: 0xf97316 },
      // Checkpoint 1 (1/3 jalur)
      { kind: 'box', surface: 'normal', x: 0, y: 3.8, z: -84, w: 22, h: 1.4, d: 15, color: 0x1c1917, trim: 0x22c55e },

      // === 1/3 TENGAH (MENENGAH): Hot wind, periodic geysers & parabolic magma balls ===
      { kind: 'box', surface: 'normal', x: 0, y: 6.1, z: -106, w: 18, h: 1.4, d: 26, rx: 0.17, color: 0x44403c, trim: 0xf97316 },
      { kind: 'wind', x: 0, y: 8.2, z: -106, w: 20, h: 4.5, d: 22, windForce: [10.5, 0, 0] },
      // Geyser & Magma Arena
      { kind: 'box', surface: 'normal', x: 0, y: 8.6, z: -136, w: 24, h: 1.5, d: 34, color: 0x292524, trim: 0xdc2626 },
      { kind: 'box', surface: 'lava', x: -9.5, y: 9.25, z: -136, w: 4.2, h: 0.35, d: 24, color: 0xf97316 },
      { kind: 'box', surface: 'lava', x: 9.5, y: 9.25, z: -136, w: 4.2, h: 0.35, d: 24, color: 0xf97316 },
      // Uphill basalt ramp to 2/3 checkpoint
      { kind: 'box', surface: 'normal', x: 0, y: 11.4, z: -164, w: 18, h: 1.4, d: 24, rx: 0.21, color: 0x44403c, trim: 0xea580c },
      // Checkpoint 2 (2/3 jalur)
      { kind: 'box', surface: 'normal', x: 0, y: 14.0, z: -184, w: 22, h: 1.4, d: 15, color: 0x1c1917, trim: 0x22c55e },

      // === 1/3 AKHIR (SULIT): Narrow stone bridge + Timed Collapse + Geysers ===
      { kind: 'box', surface: 'normal', x: 0, y: 14.1, z: -203, w: 7.8, h: 1.3, d: 20, color: 0x57534e, trim: 0xf97316 },
      // Cracked timed-collapse basalt stones
      { kind: 'collapse', surface: 'normal', x: -4.2, y: 14.5, z: -219, w: 8.5, h: 1.1, d: 9.5, collapseDelay: 0.85, respawnDelay: 3.0, color: 0x57534e, trim: 0xfacc15 },
      { kind: 'collapse', surface: 'normal', x: 4.2, y: 14.9, z: -228, w: 8.5, h: 1.1, d: 9.5, collapseDelay: 0.85, respawnDelay: 3.0, color: 0x57534e, trim: 0xfacc15 },
      { kind: 'collapse', surface: 'normal', x: 0, y: 15.3, z: -238, w: 9.5, h: 1.1, d: 9.5, collapseDelay: 0.8, respawnDelay: 3.0, color: 0x57534e, trim: 0xef4444 },
      // Checkpoint 3 (3/3 jalur) + Final Crater Boost Ramp
      { kind: 'box', surface: 'normal', x: 0, y: 15.8, z: -252, w: 20, h: 1.4, d: 14, color: 0x1c1917, trim: 0x22c55e },
      { kind: 'box', surface: 'boost', boostForce: 25, x: 0, y: 20.6, z: -273, w: 16, h: 1.4, d: 26, rx: 0.34, color: SURFACE_COLORS.boost },
      // Crater Summit Finish
      { kind: 'box', surface: 'finish', x: 0, y: 25.5, z: -302, w: 28, h: 1.8, d: 26, color: SURFACE_COLORS.finish, trim: 0xfbbf24 },
    ];

    const hazards = [
      // 1/3 Tengah: Periodic geysers with clear warning + Parabolic magma balls with target shadows
      { kind: 'geyser', x: -3.5, y: 9.3, z: -127, radius: 2.1, height: 11, period: 4.8, phase: 0.0, warnDuration: 1.1, eruptDuration: 1.4, knockPower: 16 },
      { kind: 'geyser', x: 3.5, y: 9.3, z: -144, radius: 2.1, height: 11, period: 4.8, phase: 2.4, warnDuration: 1.1, eruptDuration: 1.4, knockPower: 16 },
      { kind: 'magma_ball', x: -26, y: 2.0, z: -132, targetPos: [-2.5, 9.35, -135], radius: 1.3, period: 3.8, phase: 0.4, apexHeight: 14, knockPower: 15 },
      { kind: 'magma_ball', x: 26, y: 2.0, z: -140, targetPos: [2.5, 9.35, -141], radius: 1.3, period: 3.8, phase: 2.3, apexHeight: 14, knockPower: 15 },
      // 1/3 Akhir: Geysers flanking the collapsing bridges + summit magma ball
      { kind: 'geyser', x: 4.2, y: 15.1, z: -219, radius: 1.9, height: 10, period: 4.4, phase: 1.0, warnDuration: 1.1, eruptDuration: 1.3, knockPower: 15 },
      { kind: 'geyser', x: -4.2, y: 15.5, z: -233, radius: 1.9, height: 10, period: 4.4, phase: 3.2, warnDuration: 1.1, eruptDuration: 1.3, knockPower: 15 },
    ];

    const checkpoints = [
      { x: 0, y: 4.5, z: -84, yaw: 0, label: 'Checkpoint 1' },
      { x: 0, y: 14.7, z: -184, yaw: 0, label: 'Checkpoint 2' },
      { x: 0, y: 16.5, z: -252, yaw: 0, label: 'Checkpoint 3' },
    ];

    const coins = [
      { x: 0, y: 2.35, z: -16 }, { x: 0, y: 5.2, z: -48 }, { x: 0, y: 5.2, z: -65 },
      { x: 0, y: 8.0, z: -106 }, { x: 0, y: 10.6, z: -136 },
      { x: 0, y: 15.6, z: -203 }, { x: -4.2, y: 16.2, z: -219 }, { x: 4.2, y: 16.6, z: -228 },
      { x: 0, y: 23.6, z: -273 }, { x: 0, y: 27.5, z: -292 },
    ];

    const itemCrates = [
      { x: -4.0, y: 5.2, z: -81 },
      { x: 4.0, y: 5.2, z: -81 },
      { x: 0, y: 15.5, z: -181 },
      { x: 0, y: 17.3, z: -249 },
    ];

    const waypoints = [
      { x: 0, y: 0.2, z: -12, boost: true },
      { x: 0, y: 4.3, z: -48 },
      { x: 0, y: 4.4, z: -65, jump: true },
      { x: 0, y: 4.5, z: -84 },
      { x: -1.5, y: 6.8, z: -106, boost: true },
      { x: 0, y: 9.3, z: -136 },
      { x: 0, y: 12.1, z: -164, boost: true },
      { x: 0, y: 14.7, z: -184 },
      { x: 0, y: 14.8, z: -203 },
      { x: -4.0, y: 15.2, z: -219, jump: true },
      { x: 4.0, y: 15.6, z: -228, jump: true },
      { x: 0, y: 16.0, z: -238, jump: true },
      { x: 0, y: 16.5, z: -252 },
      { x: 0, y: 21.5, z: -273, boost: true },
      { x: 0, y: 25.0, z: -284, boost: true, jump: true },
      { x: 0, y: 26.4, z: -300 },
    ];

    return {
      id: 'lavacaldera',
      name: 'Lava Caldera',
      difficulty: 'Ekstrem',
      subtitle: 'Batu basalt retak runtuh, kolam lava, geyser & bola magma kawah.',
      theme: 'caldera',
      skyTop: 0x24100d,
      skyMid: 0x5c2312,
      skyBottom: 0x9c3e18,
      fogColor: 0x35160c,
      ocean: false,
      startPos: { x: 0, y: 0.6, z: 5 },
      startYaw: 0,
      fallLimitY: -12,
      finishCenter: { x: 0, y: 26.5, z: -302 },
      finishRadius: 11,
      targetHeight: 27,
      platforms,
      hazards,
      checkpoints,
      coins,
      itemCrates,
      waypoints,
    };
  }

  const COURSE_BUILDERS = [
    buildSkywardCourse,
    buildNeonFactoryCourse,
    buildSummitGauntletCourse,
    buildVolcanoSpireCourse,
    buildLavaCalderaCourse,
  ];

  function getCourseList() {
    return COURSE_BUILDERS.map((fn) => fn());
  }

  function createRoundedBoxGeometry(w, h, d, radius, bevel) {
    const b = Math.min(
      bevel !== undefined ? bevel : 0.16,
      h * 0.34,
      w * 0.14,
      d * 0.14
    );
    const iw = Math.max(0.05, w - 2 * b);
    const id = Math.max(0.05, d - 2 * b);
    const r = Math.min(
      radius !== undefined ? radius : 0.6,
      iw * 0.42,
      id * 0.42
    );
    const hw = iw * 0.5;
    const hd = id * 0.5;

    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

    const extrudeDepth = Math.max(0.02, h - 2 * b);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: b,
      bevelThickness: b,
      curveSegments: 8,
    });
    geo.center();
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();

    // Normalize UVs cleanly so striped/checker textures tile accurately on top & sides
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    if (pos && norm && uv) {
      const safeW = Math.max(0.1, w);
      const safeH = Math.max(0.1, h);
      const safeD = Math.max(0.1, d);
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        const nz = Math.abs(norm.getZ(i));
        if (ny >= nx && ny >= nz) {
          uv.setXY(i, px / safeW + 0.5, 1 - (pz / safeD + 0.5));
        } else if (nx >= nz) {
          uv.setXY(i, pz / safeD + 0.5, py / safeH + 0.5);
        } else {
          uv.setXY(i, px / safeW + 0.5, py / safeH + 0.5);
        }
      }
      uv.needsUpdate = true;
    }
    return geo;
  }

  function createStripeTexture(colorA, colorB) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = colorA;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = colorB;
    for (let y = -128; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y + 32);
      ctx.lineTo(64, y);
      ctx.lineTo(128, y + 32);
      ctx.lineTo(128, y + 48);
      ctx.lineTo(64, y + 16);
      ctx.lineTo(0, y + 48);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3);
    return tex;
  }

  function createCheckerTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#0f172a';
        ctx.fillRect(x * 32, y * 32, 32, 32);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  function createSkyGradientTexture(topHex, midHex, bottomHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const cTop = `#${new THREE.Color(topHex).getHexString()}`;
    const cMid = midHex ? `#${new THREE.Color(midHex).getHexString()}` : null;
    const cBot = `#${new THREE.Color(bottomHex).getHexString()}`;
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, cTop);
    if (cMid) {
      grad.addColorStop(0.42, cMid);
      grad.addColorStop(0.62, cBot);
    } else {
      grad.addColorStop(0.55, cBot);
    }
    grad.addColorStop(1, cBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createOceanTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 64) {
        ctx.beginPath();
        ctx.ellipse(x + ((y / 32) % 2) * 32, y + 14, 24, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(28, 28);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createOceanNormalTexture() {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        const v = (y / size) * Math.PI * 2;
        const nx = Math.cos(u * 2 + v) * 0.25 + Math.cos(u * 3 - v * 2) * 0.18;
        const ny = Math.sin(v * 2 + u) * 0.25 + Math.sin(v * 4 + u * 2) * 0.16;
        const idx = (y * size + x) * 4;
        data[idx] = Math.round(128 + nx * 120);
        data[idx + 1] = Math.round(128 + ny * 120);
        data[idx + 2] = 255;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 36);
    return tex;
  }

  function createToyTileTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 124);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createGlowSpriteTexture(innerColor, outerColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, innerColor || 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.4, outerColor || 'rgba(253, 224, 71, 0.45)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPavingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(0, 0, 256, 256);

    // Interlocking stone paving blocks
    ctx.strokeStyle = 'rgba(28, 25, 23, 0.28)';
    ctx.lineWidth = 4;
    for (let row = 0; row < 4; row++) {
      const y = row * 64;
      const offset = (row % 2) * 32;
      for (let col = -1; col < 5; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#f5f5f4' : '#d6d3d1';
        ctx.fillRect(col * 64 + offset + 3, y + 3, 58, 58);
        ctx.strokeRect(col * 64 + offset + 2, y + 2, 60, 60);
      }
    }
    // Crisp bright edge lane stripes (left & right track borders) with subtle red accent
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 14, 256);
    ctx.fillRect(242, 0, 14, 256);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(14, 0, 4, 256);
    ctx.fillRect(238, 0, 4, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.anisotropy = 4;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createLavaTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#facc15';
    for (let y = 0; y < 128; y += 32) {
      for (let x = 0; x < 128; x += 32) {
        ctx.beginPath();
        ctx.arc(x + ((y / 32) % 2) * 16, y + 14, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 3);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWorldUVSlabGeometry(w, h, d, bevel, tileSize) {
    const geo = createRoundedBoxGeometry(
      w,
      h,
      d,
      Math.min(0.28, w * 0.08, d * 0.08),
      bevel !== undefined ? bevel : 0.09
    );
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const tile = tileSize || 6.5;
    if (pos && norm && uv) {
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        const nz = Math.abs(norm.getZ(i));
        if (ny >= nx && ny >= nz) {
          uv.setXY(i, px / tile, pz / tile);
        } else if (nx >= nz) {
          uv.setXY(i, pz / tile, py / tile);
        } else {
          uv.setXY(i, px / tile, py / tile);
        }
      }
      uv.needsUpdate = true;
    }
    return geo;
  }

  function createDisplacedRockGeometry(radius, detail, seed, sx, sy, sz) {
    const geo = new THREE.IcosahedronGeometry(radius, detail !== undefined ? detail : 1);
    const pos = geo.attributes.position;
    const s = seed || 1.7;
    const fx = sx || 1;
    const fy = sy || 1;
    const fz = sz || 1;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n =
        Math.sin(vx * 1.45 + s * 2.1) *
        Math.cos(vy * 1.75 - s * 1.3) *
        Math.sin(vz * 1.35 + s * 0.7);
      const n2 = Math.cos((vx + vz) * 2.6 + s * 3.1) * 0.14;
      const disp = 1.0 + n * 0.24 + n2;
      pos.setXYZ(i, vx * disp * fx, vy * disp * fy, vz * disp * fz);
    }
    geo.computeVertexNormals();
    // Triplanar-style UVs so rock PBR texture never smears
    const uv = geo.attributes.uv;
    const norm = geo.attributes.normal;
    if (uv && norm) {
      const tile = Math.max(2.0, radius * 1.4);
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        const nz = Math.abs(norm.getZ(i));
        if (ny >= nx && ny >= nz) uv.setXY(i, px / tile, pz / tile);
        else if (nx >= nz) uv.setXY(i, pz / tile, py / tile);
        else uv.setXY(i, px / tile, py / tile);
      }
      uv.needsUpdate = true;
    }
    return geo;
  }

  function createTaperedPierGeometry(topRadius, bottomRadius, height, seed) {
    const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 8, 5, false);
    const pos = geo.attributes.position;
    const s = seed || 0.5;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 0.05) continue;
      const t = (y + height * 0.5) / Math.max(0.1, height); // 0 bottom .. 1 top
      const bulge = 1.0 + Math.sin(t * 9.0 + s * 4.0) * 0.12 + Math.cos(Math.atan2(z, x) * 3.0 + t * 5.0 + s) * 0.16;
      const flareBottom = t < 0.18 ? 1.0 + (0.18 - t) * 1.85 : 1.0;
      pos.setX(i, x * bulge * flareBottom);
      pos.setZ(i, z * bulge * flareBottom);
    }
    geo.computeVertexNormals();
    const uv = geo.attributes.uv;
    if (uv) {
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, uv.getX(i) * Math.max(1.5, topRadius * 0.5), uv.getY(i) * Math.max(1.5, height * 0.16));
      }
      uv.needsUpdate = true;
    }
    return geo;
  }

  function createLavaShaderMaterial(sharedUniforms, opts) {
    const cfg = opts || {};
    const fogHex = cfg.fogColor !== undefined ? cfg.fogColor : 0x2c120a;
    const fogLin = new THREE.Color(fogHex).convertSRGBToLinear();
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: sharedUniforms.uTime,
        uScale: { value: cfg.scale || 0.075 },
        uWaveAmp: { value: cfg.waveAmp || 0.0 },
        uFlowSpeed: { value: cfg.flowSpeed || 0.055 },
        uHeatBoost: { value: cfg.heatBoost || 1.0 },
        uVertical: { value: cfg.vertical ? 1.0 : 0.0 },
        uFogColor: { value: fogLin },
        uFogDensity: { value: cfg.fogDensity !== undefined ? cfg.fogDensity : 0.0029 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uWaveAmp;
        varying vec3 vWorldPos;
        varying float vFogDepth;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          if (uWaveAmp > 0.001) {
            wp.y += sin(wp.x * 0.065 + uTime * 0.75) * cos(wp.z * 0.055 + uTime * 0.62) * uWaveAmp;
          }
          vWorldPos = wp.xyz;
          vec4 mvPos = viewMatrix * wp;
          vFogDepth = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uScale;
        uniform float uFlowSpeed;
        uniform float uHeatBoost;
        uniform float uVertical;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying vec3 vWorldPos;
        varying float vFogDepth;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.345);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.03 + vec2(11.3, 7.7);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 p = (uVertical > 0.5 ? vec2(vWorldPos.z * 0.9, vWorldPos.y * 0.65) : vWorldPos.xz) * uScale;
          float t = uTime * uFlowSpeed;
          vec2 flow = vec2(t * 0.42, t * 1.15);

          float warpX = fbm(p * 0.85 + flow * 0.65);
          float warpY = fbm(p * 0.85 - flow * 0.45 + vec2(4.2, 2.7));
          vec2 wp = p + vec2(warpX - 0.5, warpY - 0.5) * 1.45;

          float r1 = abs(vnoise(wp * 1.7 + flow * 0.4) - 0.5) * 2.0;
          float r2 = abs(vnoise(wp * 3.5 - flow * 0.55 + vec2(3.1, 8.4)) - 0.5) * 2.0;
          float cracks = min(r1, r2 * 1.15 + 0.06);

          float crustDetail = fbm(wp * 4.2 + flow * 0.15);
          // Fade high-frequency veins softly with distance to avoid horizon shimmer/aliasing
          float distFade = 1.0 - smoothstep(65.0, 220.0, vFogDepth);
          float crackWidth = mix(0.62, 0.30, distFade);
          float heat = 1.0 - smoothstep(0.02, crackWidth, cracks);
          float wideGlow = 1.0 - smoothstep(0.0, 0.68, cracks);
          float pulse = 0.86 + 0.14 * sin(uTime * 1.5 + warpX * 6.5 + warpY * 3.8);

          // Rich cooled basalt crust plates with restrained molten fissures
          vec3 crust = mix(vec3(0.020, 0.015, 0.014), vec3(0.068, 0.040, 0.032), crustDetail);
          vec3 rimRed = vec3(0.55, 0.065, 0.010);
          vec3 magmaOrg = vec3(1.18, 0.30, 0.022);
          vec3 hotCore = vec3(1.88, 1.08, 0.22);

          float glowMask = mix(0.32, 1.0, distFade);
          vec3 col = mix(crust, rimRed, wideGlow * 0.72 * pulse);
          col = mix(col, magmaOrg, smoothstep(0.22, 0.72, heat) * pulse * uHeatBoost * glowMask);
          col = mix(col, hotCore, smoothstep(0.70, 0.97, heat) * pulse * uHeatBoost * glowMask);

          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  function createMagmaRockShaderMaterial(sharedUniforms) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: sharedUniforms.uTime,
      },
      vertexShader: `
        varying vec3 vLocalPos;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          vLocalPos = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vLocalPos;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
                mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        void main() {
          float n = noise3(vLocalPos * 2.1 + uTime * 0.35);
          float crack = 1.0 - smoothstep(0.03, 0.25, abs(n - 0.5) * 2.0);
          float rim = pow(1.0 - max(0.0, dot(normalize(vNormalW), normalize(vViewDir))), 2.2);
          float pulse = 0.85 + 0.2 * sin(uTime * 6.0 + vLocalPos.y * 2.5);
          vec3 rock = vec3(0.075, 0.045, 0.035);
          vec3 lava = mix(vec3(1.25, 0.24, 0.02), vec3(2.5, 1.55, 0.35), crack);
          vec3 col = mix(rock, lava, clamp(crack * 1.15 * pulse, 0.0, 1.0)) + vec3(1.1, 0.28, 0.04) * rim * 0.65;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  function createFirePlumeShaderMaterial(sharedUniforms, isCore) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: isCore ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: sharedUniforms.uTime,
        uIsCore: { value: isCore ? 1.0 : 0.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uIsCore;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float h = uv.y;
          float wobble = sin(uTime * 11.0 + h * 7.5 + position.x * 1.8) * (0.14 + h * 0.28);
          float wobbleZ = cos(uTime * 9.5 + h * 6.2 + position.z * 1.6) * (0.14 + h * 0.28);
          p.x += wobble * (1.0 - uIsCore * 0.35);
          p.z += wobbleZ * (1.0 - uIsCore * 0.35);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIsCore;
        varying vec2 vUv;
        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        void main() {
          float h = vUv.y;
          float n1 = vnoise(vec2(vUv.x * 6.0, h * 3.8 - uTime * 5.2));
          float n2 = vnoise(vec2(vUv.x * 12.0 + 3.1, h * 7.0 - uTime * 8.1));
          float flame = n1 * 0.65 + n2 * 0.35;

          float bottomFade = smoothstep(0.0, 0.14, h);
          float topFade = 1.0 - smoothstep(0.55, 1.0, h);
          float alpha = bottomFade * topFade * smoothstep(0.18 + h * 0.28, 0.72, flame + (1.0 - h) * 0.35);

          if (uIsCore > 0.5) {
            vec3 coreCol = mix(vec3(2.2, 1.25, 0.22), vec3(1.15, 0.24, 0.02), h);
            gl_FragColor = vec4(coreCol, alpha * 0.92);
          } else {
            vec3 fireCol = mix(vec3(1.45, 0.38, 0.03), vec3(0.11, 0.08, 0.075), smoothstep(0.28, 0.85, h));
            gl_FragColor = vec4(fireCol, alpha * 0.82);
          }
        }
      `,
    });
  }

  class CourseWorld {
    constructor(scene, enableShadow, maxAmbientParticles, qualityMode) {
      this.scene = scene;
      this.enableShadow = enableShadow;
      this.maxAmbientParticles = maxAmbientParticles || 80;
      this.qualityMode = qualityMode || 'high';
      this.group = new THREE.Group();
      scene.add(this.group);

      this.platforms = [];
      this.hazards = [];
      this.checkpoints = [];
      this.coins = [];
      this.crates = [];
      this.windFans = [];
      this.decorClouds = [];
      this.decorRings = [];
      this.decorDrones = [];
      this.ashInstanced = null;
      this.ashData = [];
      this.smokeInstanced = null;
      this.smokeData = [];
      this.fxInstanced = null;
      this.fxParticles = [];
      this.fxCursor = 0;
      this.collapseStates = [];
      this.finishTrophy = null;
      this.lavaUniforms = { uTime: { value: 0 } };
      this._calderaPBR = null;
      this._calderaPBRMaterials = [];
      this.oceanTex = createOceanTexture();
      this.oceanNormalTex = createOceanNormalTexture();
      this.lavaTex = createLavaTexture();
      this.tileTex = createToyTileTexture();
      this.pavingTex = createPavingTexture();
      this.sunGlowTex = createGlowSpriteTexture('rgba(255, 251, 235, 0.95)', 'rgba(253, 224, 71, 0.35)');
      this.emberGlowTex = createGlowSpriteTexture('rgba(255, 232, 163, 0.95)', 'rgba(234, 88, 12, 0.42)');
      this.cyanGlowTex = createGlowSpriteTexture('rgba(224, 242, 254, 0.9)', 'rgba(56, 189, 248, 0.35)');
      this.boostTex = createStripeTexture('#0284c7', '#67e8f9');
      this.conveyorTex = createStripeTexture('#1e293b', '#f97316');
      this.finishTex = createCheckerTexture();
      this.def = null;
    }

    _getCalderaPBR() {
      if (this._calderaPBR) return this._calderaPBR;
      const canFetchHttp =
        global.location && global.location.protocol && global.location.protocol.startsWith('http');
      if (!canFetchHttp || !THREE.TextureLoader) return null;

      const loader = new THREE.TextureLoader();
      const loadTex = (url, isColor) => {
        const tex = loader.load(url);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = this.qualityMode === 'low' ? 1 : 4;
        if (isColor) tex.encoding = THREE.sRGBEncoding;
        tex.userData = tex.userData || {};
        tex.userData.sharedAsset = true;
        return tex;
      };

      this._calderaPBR = {
        rock: {
          map: loadTex('assets/textures/lava_caldera/dark_rock_diff_1k.jpg', true),
          normalMap: loadTex('assets/textures/lava_caldera/dark_rock_nor_gl_1k.jpg', false),
          roughnessMap: loadTex('assets/textures/lava_caldera/dark_rock_rough_1k.jpg', false),
        },
        cracked: {
          map: loadTex('assets/textures/lava_caldera/rock_boulder_cracked_diff_1k.jpg', true),
          normalMap: loadTex('assets/textures/lava_caldera/rock_boulder_cracked_nor_gl_1k.jpg', false),
          roughnessMap: loadTex('assets/textures/lava_caldera/rock_boulder_cracked_rough_1k.jpg', false),
        },
      };
      return this._calderaPBR;
    }

    setQualityMode(mode) {
      this.qualityMode = mode || 'high';
      const useNormal = this.qualityMode !== 'low';
      for (let i = 0; i < this._calderaPBRMaterials.length; i++) {
        const entry = this._calderaPBRMaterials[i];
        if (!entry || !entry.mat) continue;
        entry.mat.normalMap = useNormal ? entry.normalMap : null;
        entry.mat.needsUpdate = true;
      }
    }

    _registerCalderaPBRMaterial(mat, set) {
      const useNormal = this.qualityMode !== 'low';
      mat.map = set.map;
      mat.roughnessMap = set.roughnessMap;
      mat.normalMap = useNormal ? set.normalMap : null;
      this._calderaPBRMaterials.push({ mat, normalMap: set.normalMap });
      return mat;
    }

    _spawnFxParticle(x, y, z, vx, vy, vz, life, scale, colorHex) {
      if (!this.fxInstanced || this.fxParticles.length === 0) return;
      const p = this.fxParticles[this.fxCursor % this.fxParticles.length];
      this.fxCursor++;
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.age = 0;
      p.life = life;
      p.scale = scale;
      if (!this._tmpColor) this._tmpColor = new THREE.Color();
      this._tmpColor.setHex(colorHex);
      this.fxInstanced.setColorAt(p.index, this._tmpColor);
      if (this.fxInstanced.instanceColor) this.fxInstanced.instanceColor.needsUpdate = true;
    }

    clear() {
      const sharedTextures = new Set([
        this.oceanTex,
        this.oceanNormalTex,
        this.lavaTex,
        this.tileTex,
        this.pavingTex,
        this.sunGlowTex,
        this.emberGlowTex,
        this.cyanGlowTex,
        this.boostTex,
        this.conveyorTex,
        this.finishTex,
      ]);
      const disposedGeos = new Set();
      const disposedMats = new Set();
      this.group.traverse((obj) => {
        if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.sharedAsset) && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m || (m.userData && m.userData.sharedAsset) || disposedMats.has(m)) return;
            disposedMats.add(m);
            if (m.map && !sharedTextures.has(m.map) && !(m.map.userData && m.map.userData.sharedAsset)) {
              m.map.dispose();
            }
            if (m.normalMap && !sharedTextures.has(m.normalMap) && !(m.normalMap.userData && m.normalMap.userData.sharedAsset)) {
              m.normalMap.dispose();
            }
            if (m.roughnessMap && !sharedTextures.has(m.roughnessMap) && !(m.roughnessMap.userData && m.roughnessMap.userData.sharedAsset)) {
              m.roughnessMap.dispose();
            }
            m.dispose();
          });
        }
      });
      while (this.group.children.length > 0) {
        this.group.remove(this.group.children[0]);
      }
      this.platforms = [];
      this.hazards = [];
      this.checkpoints = [];
      this.coins = [];
      this.crates = [];
      this.windFans = [];
      this.decorClouds = [];
      this.decorRings = [];
      this.decorDrones = [];
      this.ashInstanced = null;
      this.ashData = [];
      this.smokeInstanced = null;
      this.smokeData = [];
      this.fxInstanced = null;
      this.fxParticles = [];
      this.collapseStates = [];
      this._calderaPBRMaterials = [];
      this.finishTrophy = null;
    }

    load(courseDef) {
      this.clear();
      this.def = courseDef;

      // Sky Dome & Fog (deep volcanic haze for caldera, crisp light fog otherwise)
      const isCaldera = courseDef.theme === 'caldera';
      const calderaPBR = isCaldera ? this._getCalderaPBR() : null;
      this.scene.background = new THREE.Color(courseDef.skyBottom);
      this.scene.fog = new THREE.FogExp2(courseDef.fogColor, isCaldera ? 0.0029 : 0.0014);

      const skyGeo = new THREE.SphereGeometry(360, 24, 16);
      const skyMat = new THREE.MeshBasicMaterial({
        map: createSkyGradientTexture(courseDef.skyTop, courseDef.skyMid, courseDef.skyBottom),
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      });
      const skyDome = new THREE.Mesh(skyGeo, skyMat);
      skyDome.position.set(0, 18, -145);
      this.group.add(skyDome);

      if (isCaldera) {
        this.lavaUniforms.uTime.value = 0;

        // Shared animated GLSL caldera lava lake far below track (zero water look!)
        const lavaFloorMat = createLavaShaderMaterial(this.lavaUniforms, {
          scale: 0.042,
          waveAmp: 0.35,
          flowSpeed: 0.048,
          heatBoost: 1.05,
          fogColor: courseDef.fogColor,
          fogDensity: 0.0029,
        });
        const calderaFloor = new THREE.Mesh(new THREE.PlaneGeometry(780, 780, 48, 48), lavaFloorMat);
        calderaFloor.rotation.x = -Math.PI / 2;
        calderaFloor.position.set(0, -13.5, -145);
        this.group.add(calderaFloor);

        // Shared dark PBR basalt rock material for crater walls & boulders
        const cliffMat = new THREE.MeshStandardMaterial({
          color: 0x6b6058,
          roughness: 0.94,
          metalness: 0.06,
          envMapIntensity: 0.55,
        });
        if (calderaPBR) this._registerCalderaPBRMaterial(cliffMat, calderaPBR.rock);

        const farRidgeMat = new THREE.MeshStandardMaterial({
          color: 0x261a16,
          roughness: 0.96,
          metalness: 0.02,
          envMapIntensity: 0.28,
        });

        const dummy = new THREE.Object3D();

        // === LAYER 1: Foreground volcanic boulders flanking lower track ===
        const fgRockGeo = createDisplacedRockGeometry(1.0, 1, 2.3, 1.25, 0.95, 1.15);
        const fgCount = 32;
        const fgInst = new THREE.InstancedMesh(fgRockGeo, cliffMat, fgCount);
        fgInst.castShadow = this.enableShadow;
        fgInst.receiveShadow = this.enableShadow;
        for (let i = 0; i < fgCount; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 14 - i * 10.6;
          const sx = 3.2 + (i % 4) * 1.4;
          const sy = 2.6 + (i % 5) * 1.8;
          const sz = 3.0 + (i % 3) * 1.6;
          dummy.position.set(side * (20 + (i % 4) * 4.5), -11.8 + sy * 0.45, z);
          dummy.rotation.set((i % 3) * 0.22, i * 1.17, (i % 2) * 0.14);
          dummy.scale.set(sx, sy, sz);
          dummy.updateMatrix();
          fgInst.setMatrixAt(i, dummy.matrix);
        }
        fgInst.instanceMatrix.needsUpdate = true;
        this.group.add(fgInst);

        // === LAYER 2: Midground tiered crater cliff walls encircling the track ===
        const midWallGeo = createDisplacedRockGeometry(1.0, 1, 5.1, 1.2, 1.55, 1.25);
        const midCount = 46;
        const midInst = new THREE.InstancedMesh(midWallGeo, cliffMat, midCount);
        midInst.receiveShadow = this.enableShadow;
        for (let i = 0; i < midCount; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const tier = i % 3;
          const z = 42 - i * 8.6;
          const dist = 42 + tier * 17 + (i % 4) * 4;
          const sx = 12 + tier * 5 + (i % 3) * 3;
          const sy = 15 + tier * 10 + (i % 5) * 6;
          const sz = 11 + (i % 4) * 4;
          dummy.position.set(side * dist, -12.5 + sy * 0.55, z);
          dummy.rotation.set(0.08 * (i % 3), i * 0.85, side * -0.06);
          dummy.scale.set(sx, sy, sz);
          dummy.updateMatrix();
          midInst.setMatrixAt(i, dummy.matrix);
        }
        midInst.instanceMatrix.needsUpdate = true;
        this.group.add(midInst);

        // Glowing magma fissure veins down select midground crater cliffs
        const veinMat = createLavaShaderMaterial(this.lavaUniforms, {
          scale: 0.11,
          flowSpeed: 0.14,
          heatBoost: 1.15,
          vertical: true,
          fogColor: courseDef.fogColor,
          fogDensity: 0.0029,
        });
        const veinSpots = [
          [-38, 2, -62, 0.35], [40, 5, -96, -0.32],
          [-43, 6, -158, 0.28], [41, 9, -225, -0.25],
          [-36, 12, -285, 0.38], [38, 12, -295, -0.36],
        ];
        veinSpots.forEach((vs) => {
          const vein = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 32), veinMat);
          vein.position.set(vs[0], vs[1], vs[2]);
          vein.rotation.y = vs[3] > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
          vein.rotation.x = 0.08;
          this.group.add(vein);
        });

        // === LAYER 3: Distant caldera rim mountain silhouettes fading into volcanic haze ===
        const rimGeo = createDisplacedRockGeometry(1.0, 1, 9.7, 1.5, 1.25, 1.1);
        const rimCount = 26;
        const rimInst = new THREE.InstancedMesh(rimGeo, farRidgeMat, rimCount);
        for (let i = 0; i < rimCount; i++) {
          const ang = (i / rimCount) * Math.PI * 2;
          const radius = 195 + (i % 4) * 26;
          const sx = 34 + (i % 3) * 14;
          const sy = 44 + (i % 5) * 20;
          const sz = 28 + (i % 3) * 10;
          dummy.position.set(
            Math.cos(ang) * radius,
            -8 + sy * 0.48,
            -148 + Math.sin(ang) * radius
          );
          dummy.rotation.set(0.05 * (i % 3), -ang + Math.PI * 0.5, 0);
          dummy.scale.set(sx, sy, sz);
          dummy.updateMatrix();
          rimInst.setMatrixAt(i, dummy.matrix);
        }
        rimInst.instanceMatrix.needsUpdate = true;
        this.group.add(rimInst);

        // Foreground rising glowing embers (InstancedMesh capped by quality)
        const ashCount = Math.max(24, Math.min(96, this.maxAmbientParticles || 64));
        const ashGeo = new THREE.OctahedronGeometry(0.11, 0);
        const ashMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
        const ashInst = new THREE.InstancedMesh(ashGeo, ashMat, ashCount);
        for (let i = 0; i < ashCount; i++) {
          const x = (Math.random() - 0.5) * 60;
          const y = -8 + Math.random() * 44;
          const z = 12 - Math.random() * 320;
          const speed = 1.6 + Math.random() * 2.8;
          this.ashData.push({ x, y, z, speed, phase: Math.random() * 6.28, scale: 0.65 + Math.random() * 0.95 });
          dummy.position.set(x, y, z);
          dummy.scale.setScalar(this.ashData[i].scale);
          dummy.updateMatrix();
          ashInst.setMatrixAt(i, dummy.matrix);
        }
        ashInst.instanceMatrix.needsUpdate = true;
        this.ashInstanced = ashInst;
        this.group.add(ashInst);

        // Foreground drifting dark volcanic smoke wisps
        const smokeCount = this.qualityMode === 'low' ? 10 : 22;
        const smokeGeo = new THREE.PlaneGeometry(10, 10);
        const smokeTex = createGlowSpriteTexture('rgba(28, 20, 18, 0.34)', 'rgba(42, 24, 18, 0.0)');
        const smokeMat = new THREE.MeshBasicMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const smokeInst = new THREE.InstancedMesh(smokeGeo, smokeMat, smokeCount);
        for (let i = 0; i < smokeCount; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const x = side * (16 + Math.random() * 22);
          const y = -6 + Math.random() * 26;
          const z = -12 - i * 13.5;
          this.smokeData.push({ x, y, z, speed: 0.9 + Math.random() * 1.1, phase: Math.random() * 6.28, scale: 1.4 + Math.random() * 1.5 });
          dummy.position.set(x, y, z);
          dummy.rotation.set(0, Math.random() * 0.6 - 0.3, Math.random() * 6.28);
          dummy.scale.setScalar(this.smokeData[i].scale);
          dummy.updateMatrix();
          smokeInst.setMatrixAt(i, dummy.matrix);
        }
        smokeInst.instanceMatrix.needsUpdate = true;
        this.smokeInstanced = smokeInst;
        this.group.add(smokeInst);

        // Transient pooled FX particles (geyser sparks/steam, magma ball trail, collapse debris)
        const fxCount = this.qualityMode === 'low' ? 28 : 72;
        const fxGeo = new THREE.DodecahedronGeometry(0.32, 0);
        const fxMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
        const fxInst = new THREE.InstancedMesh(fxGeo, fxMat, fxCount);
        fxInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        dummy.position.set(0, -999, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        const defCol = new THREE.Color(0xf97316);
        for (let i = 0; i < fxCount; i++) {
          fxInst.setMatrixAt(i, dummy.matrix);
          fxInst.setColorAt(i, defCol);
          this.fxParticles.push({ index: i, active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, age: 0, life: 1, scale: 1 });
        }
        fxInst.instanceMatrix.needsUpdate = true;
        if (fxInst.instanceColor) fxInst.instanceColor.needsUpdate = true;
        this.fxInstanced = fxInst;
        this.group.add(fxInst);
      } else {
        if (courseDef.id === 'volcano') {
          // Warm volcanic gorge floor + InstancedMesh roadside torch bollards & basalt crystals
          const gorgeFloor = new THREE.Mesh(
            new THREE.PlaneGeometry(720, 720),
            new THREE.MeshStandardMaterial({
              map: this.lavaTex,
              color: 0x9a3412,
              emissive: 0xc2410c,
              emissiveIntensity: 0.42,
              roughness: 0.72,
            })
          );
          gorgeFloor.rotation.x = -Math.PI / 2;
          gorgeFloor.position.set(0, -12.0, -145);
          gorgeFloor.receiveShadow = this.enableShadow;
          this.group.add(gorgeFloor);

          // InstancedMesh: Roadside orange-gold torch bollards along flat platforms
          const postPositions = [];
          courseDef.platforms.forEach((p) => {
            if (p.rx || p.kind === 'moving' || p.kind === 'turntable' || p.kind === 'blinking' || p.surface === 'bounce' || p.surface === 'finish') return;
            const dLen = p.d || 14;
            const halfW = (p.w || 18) * 0.5 - 0.6;
            const steps = Math.max(2, Math.floor(dLen / 8));
            for (let s = 0; s < steps; s++) {
              const zPos = p.z - dLen * 0.4 + (s / Math.max(1, steps - 1)) * (dLen * 0.8);
              postPositions.push([p.x - halfW, p.y + (p.h || 1.2) * 0.5 + 0.65, zPos]);
              postPositions.push([p.x + halfW, p.y + (p.h || 1.2) * 0.5 + 0.65, zPos]);
            }
          });
          if (postPositions.length > 0) {
            const bollardGeo = new THREE.CylinderGeometry(0.24, 0.32, 1.3, 10);
            const bollardMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.25, roughness: 0.35 });
            const bollardInst = new THREE.InstancedMesh(bollardGeo, bollardMat, postPositions.length);
            bollardInst.castShadow = this.enableShadow;
            bollardInst.receiveShadow = this.enableShadow;

            const capGeo = new THREE.SphereGeometry(0.28, 10, 8);
            const capMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
            const capInst = new THREE.InstancedMesh(capGeo, capMat, postPositions.length);

            const dummy = new THREE.Object3D();
            for (let i = 0; i < postPositions.length; i++) {
              const pp = postPositions[i];
              dummy.position.set(pp[0], pp[1], pp[2]);
              dummy.scale.set(1, 1, 1);
              dummy.updateMatrix();
              bollardInst.setMatrixAt(i, dummy.matrix);
              dummy.position.set(pp[0], pp[1] + 0.72, pp[2]);
              dummy.updateMatrix();
              capInst.setMatrixAt(i, dummy.matrix);
            }
            bollardInst.instanceMatrix.needsUpdate = true;
            capInst.instanceMatrix.needsUpdate = true;
            this.group.add(bollardInst);
            this.group.add(capInst);
          }

          // CC0 Basalt rock sculptures & glowing amber magma crystals flanking the gorge
          const modelsLib = FourWheel.models;
          if (modelsLib && modelsLib.has('rock_tall')) {
            for (let i = 0; i < 22; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              const rockModel = modelsLib.clone(i % 2 === 0 ? 'rock_tall' : 'rock_large', {
                targetHeight: 8 + (i % 4) * 3.2,
                rotY: i * 1.1,
                castShadow: this.enableShadow,
                receiveShadow: this.enableShadow,
                materialMap: {
                  dirt: { color: 0x3b3532, roughness: 0.88 },
                  grass: { color: 0x57534e, roughness: 0.84 },
                  _defaultMat: { color: 0x292524, roughness: 0.9 },
                },
              });
              rockModel.position.set(side * (23 + (i % 3) * 8), -12, 8 - i * 14.5);
              this.group.add(rockModel);
            }
          } else {
            const rockCount = 36;
            const rockGeo = new THREE.DodecahedronGeometry(2.6, 0);
            const rockMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85, metalness: 0.08 });
            const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
            const rDummy = new THREE.Object3D();
            for (let i = 0; i < rockCount; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              rDummy.position.set(side * (24 + (i % 4) * 9), -7 + (i % 3) * 4, 8 - i * 9);
              rDummy.scale.set(1 + (i % 3) * 0.45, 0.8 + (i % 4) * 0.5, 1 + (i % 2) * 0.4);
              rDummy.rotation.set(i * 0.4, i * 0.9, 0);
              rDummy.updateMatrix();
              rockInst.setMatrixAt(i, rDummy.matrix);
            }
            rockInst.instanceMatrix.needsUpdate = true;
            rockInst.castShadow = this.enableShadow;
            rockInst.receiveShadow = this.enableShadow;
            this.group.add(rockInst);
          }

          if (modelsLib && modelsLib.has('jewel')) {
            for (let i = 0; i < 16; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              const jewel = modelsLib.clone('jewel', {
                targetHeight: 3.4 + (i % 3) * 1.1,
                rotY: i * 0.8,
                tint: 0xfbbf24,
                emissive: 0xf97316,
                emissiveIntensity: 0.55,
                castShadow: this.enableShadow,
              });
              jewel.position.set(side * (20 + (i % 3) * 6.5), -6.5 + (i % 3) * 2.5, -10 - i * 18.5);
              this.group.add(jewel);
            }
          } else {
            // Fallback glowing amber crystals
            const crystalCount = 24;
            const crystalGeo = new THREE.OctahedronGeometry(1.15, 0);
            const crystalMat = new THREE.MeshStandardMaterial({
              color: 0xfbbf24,
              emissive: 0xf97316,
              emissiveIntensity: 0.45,
              roughness: 0.25,
              metalness: 0.15,
            });
            const crystalInst = new THREE.InstancedMesh(crystalGeo, crystalMat, crystalCount);
            const cDummy = new THREE.Object3D();
            for (let i = 0; i < crystalCount; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              cDummy.position.set(
                side * (20 + (i % 3) * 7),
                -4 + (i % 3) * 3.5,
                -8 - i * 12.5
              );
              cDummy.scale.set(0.75 + (i % 2) * 0.35, 1.5 + (i % 3) * 0.7, 0.75 + (i % 2) * 0.3);
              cDummy.rotation.set((i % 3) * 0.18, i * 0.7, side * 0.24);
              cDummy.updateMatrix();
              crystalInst.setMatrixAt(i, cDummy.matrix);
            }
            crystalInst.instanceMatrix.needsUpdate = true;
            crystalInst.castShadow = this.enableShadow;
            this.group.add(crystalInst);
          }

          // InstancedMesh: Distant low-poly crater silhouette ring around the horizon
          const ridgeCount = 16;
          const ridgeGeo = new THREE.DodecahedronGeometry(18, 0);
          const ridgeMat = new THREE.MeshStandardMaterial({
            color: 0x431407,
            roughness: 0.92,
            metalness: 0.04,
          });
          const ridgeInst = new THREE.InstancedMesh(ridgeGeo, ridgeMat, ridgeCount);
          const mDummy = new THREE.Object3D();
          for (let i = 0; i < ridgeCount; i++) {
            const ang = (i / ridgeCount) * Math.PI * 2;
            const radius = 210 + (i % 3) * 28;
            mDummy.position.set(
              Math.cos(ang) * radius,
              14 + (i % 4) * 14,
              -155 + Math.sin(ang) * radius
            );
            mDummy.scale.set(2.2 + (i % 3) * 0.6, 2.0 + (i % 4) * 0.75, 1.9 + (i % 2) * 0.5);
            mDummy.rotation.set(0.15 * (i % 3), ang, 0.08 * (i % 2));
            mDummy.updateMatrix();
            ridgeInst.setMatrixAt(i, mDummy.matrix);
          }
          ridgeInst.instanceMatrix.needsUpdate = true;
          this.group.add(ridgeInst);
        }

        // Glowing Sun Disc & Halo in Horizon for non-caldera arenas
        const sunOrb = new THREE.Mesh(
          new THREE.SphereGeometry(14, 20, 16),
          new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
        );
        sunOrb.position.set(58, 72, -395);
        this.group.add(sunOrb);
        const sunHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sunGlowTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        );
        sunHalo.scale.set(92, 92, 1);
        sunHalo.position.copy(sunOrb.position);
        this.group.add(sunHalo);
      }

      // Sunny Turquoise Ocean, Sand Islands & Palm Trees (4Wheel Challenge signature beach bay)
      if (courseDef.ocean) {
        const oceanMat = new THREE.MeshStandardMaterial({
          map: this.oceanTex,
          normalMap: this.oceanNormalTex,
          normalScale: new THREE.Vector2(0.45, 0.45),
          color: 0x38bdf8,
          roughness: 0.08,
          metalness: 0.55,
          envMapIntensity: 1.5,
        });
        const ocean = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), oceanMat);
        ocean.rotation.x = -Math.PI / 2;
        ocean.position.set(0, -5.6, -140);
        ocean.receiveShadow = this.enableShadow;
        this.group.add(ocean);

        const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 });
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 });
        const islands = [
          { x: -34, z: -18, r: 16 },
          { x: 36, z: -26, r: 14 },
          { x: -38, z: -96, r: 18 },
          { x: 38, z: -118, r: 15 },
        ];
        islands.forEach((isl, islIdx) => {
          const mound = new THREE.Mesh(new THREE.SphereGeometry(isl.r, 20, 14), sandMat);
          mound.scale.set(1, 0.22, 1);
          mound.position.set(isl.x, -5.4, isl.z);
          mound.receiveShadow = this.enableShadow;
          this.group.add(mound);

          const modelsLib = FourWheel.models;
          if (modelsLib && modelsLib.has('palm_tall')) {
            const palmA = modelsLib.clone('palm_tall', {
              targetHeight: 11.5,
              rotY: islIdx * 1.4,
              castShadow: this.enableShadow,
            });
            palmA.position.set(isl.x - 1.4, -2.5, isl.z);
            this.group.add(palmA);

            if (modelsLib.has('palm_bend')) {
              const palmB = modelsLib.clone('palm_bend', {
                targetHeight: 9.2,
                rotY: islIdx * 1.9 + 2.1,
                castShadow: this.enableShadow,
              });
              palmB.position.set(isl.x + (isl.x < 0 ? 2.6 : -2.6), -2.8, isl.z + 2.2);
              this.group.add(palmB);
            }
            if (modelsLib.has('rock_large')) {
              const shoreRock = modelsLib.clone('rock_large', {
                targetHeight: 2.8,
                rotY: islIdx * 0.9,
                castShadow: this.enableShadow,
              });
              shoreRock.position.set(isl.x + 2.8, -3.4, isl.z - 2.4);
              this.group.add(shoreRock);
            }
          } else {
            // Fallback stylized rounded palm tree
            const palm = new THREE.Group();
            palm.position.set(isl.x, -2.5, isl.z);
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 7.5, 12), trunkMat);
            trunk.position.y = 3.5;
            trunk.rotation.z = isl.x < 0 ? -0.14 : 0.14;
            palm.add(trunk);
            for (let lf = 0; lf < 5; lf++) {
              const leaf = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 10), leafMat);
              leaf.scale.set(1.6, 0.32, 0.65);
              const ang = (lf * Math.PI * 2) / 5;
              leaf.position.set(Math.cos(ang) * 2.1, 7.2, Math.sin(ang) * 2.1);
              leaf.rotation.y = -ang;
              palm.add(leaf);
            }
            this.group.add(palm);
          }
        });

        // Blue/White Start Grid Strip & Beach Balls on Start Plaza
        const startLine = new THREE.Mesh(
          createRoundedBoxGeometry(24, 0.08, 2.2, 0.4, 0.02),
          new THREE.MeshStandardMaterial({ map: this.finishTex, roughness: 0.35 })
        );
        startLine.position.set(0, 0.21, -5.5);
        this.group.add(startLine);

        const ballPalette = [0xef4444, 0xfacc15, 0x22c55e, 0xec4899];
        const ballSpots = [
          [-11.2, 1.3, 6], [11.2, 1.3, 6], [-11.2, 1.3, -8], [11.2, 1.3, -8],
          [-16, -4.4, -46], [16, -4.4, -68],
        ];
        ballSpots.forEach((bs, bi) => {
          const bGroup = new THREE.Group();
          bGroup.position.set(bs[0], bs[1], bs[2]);
          const ball = new THREE.Mesh(
            new THREE.SphereGeometry(1.15, 18, 14),
            new THREE.MeshStandardMaterial({ color: ballPalette[bi % ballPalette.length], roughness: 0.25 })
          );
          const band = new THREE.Mesh(
            new THREE.TorusGeometry(1.13, 0.14, 10, 22),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
          );
          bGroup.add(ball);
          bGroup.add(band);
          this.group.add(bGroup);
        });
      }

      // Floating Balloons & Drones (only in sunny skyward/factory/gauntlet arenas)
      if (courseDef.theme !== 'caldera' && courseDef.id !== 'volcano') {
        const balloonColors = [0xf43f5e, 0xfbbf24, 0x06b6d4, 0x22c55e, 0xa855f7, 0xf97316];
        const bSphereGeo = new THREE.SphereGeometry(3.4, 20, 16);
        const bStripeGeo = new THREE.TorusGeometry(3.38, 0.28, 10, 24);
        const bBasketGeo = createRoundedBoxGeometry(1.5, 1.2, 1.5, 0.3, 0.1);
        const basketMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
        const ropeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });

        for (let i = 0; i < 10; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const col = balloonColors[i % balloonColors.length];
          const balloon = new THREE.Group();
          const bMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 });
          const wMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });

          const hull = new THREE.Mesh(bSphereGeo, bMat);
          hull.scale.set(1, 1.18, 1);
          balloon.add(hull);

          const stripe = new THREE.Mesh(bStripeGeo, wMat);
          stripe.rotation.x = Math.PI / 2;
          balloon.add(stripe);

          const basket = new THREE.Mesh(bBasketGeo, basketMat);
          basket.position.y = -5.6;
          balloon.add(basket);

          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), ropeMat);
          cord.position.set(-0.45, -4.3, 0);
          balloon.add(cord);
          const cordR = cord.clone();
          cordR.position.x = 0.45;
          balloon.add(cordR);

          balloon.position.set(side * (28 + (i % 3) * 14), 16 + (i % 4) * 7, -18 - i * 28);
          this.group.add(balloon);
          this.decorRings.push({ mesh: balloon, baseY: balloon.position.y, phase: i * 0.85, spinY: 0.18 });
        }

        const droneBodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.28 });
        const droneRotorMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
        for (let i = 0; i < 4; i++) {
          const drone = new THREE.Group();
          const pod = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), droneBodyMat);
          pod.scale.set(1.2, 0.75, 1.2);
          drone.add(pod);
          [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach((pos) => {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 16), droneRotorMat);
            ring.rotation.x = Math.PI / 2;
            ring.position.set(pos[0], 0.35, pos[1]);
            drone.add(ring);
          });
          drone.position.set((i % 2 === 0 ? -1 : 1) * 18, 12 + i * 5, -45 - i * 55);
          this.group.add(drone);
          this.decorDrones.push({ mesh: drone, baseX: drone.position.x, baseY: drone.position.y, phase: i * 1.4 });
        }
      }

      // Decorative fluffy spherical clouds positioned high & wide (omitted on dark volcanic Lava Caldera)
      if (!isCaldera) {
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
        const cloudGeo = new THREE.SphereGeometry(1, 12, 10);
        const cloudCount = courseDef.id === 'volcano' ? 10 : 18;
        for (let i = 0; i < cloudCount; i++) {
          const cloud = new THREE.Group();
          const side = i % 2 === 0 ? -1 : 1;
          cloud.position.set(
            side * (42 + (i % 3) * 16),
            28 + (i % 4) * 7,
            10 - i * (300 / cloudCount)
          );
          const puffCount = 3;
          for (let p = 0; p < puffCount; p++) {
            const puff = new THREE.Mesh(cloudGeo, cloudMat);
            puff.scale.set(3.2 + Math.random() * 2.2, 1.8 + Math.random() * 1.1, 2.6 + Math.random() * 1.8);
            puff.position.set((p - 1) * 3.4, Math.random() * 1.1, 0);
            cloud.add(puff);
          }
          this.group.add(cloud);
          this.decorClouds.push({ mesh: cloud, baseX: cloud.position.x, phase: i * 0.7 });
        }
      }

      // Build Platforms
      for (let i = 0; i < courseDef.platforms.length; i++) {
        const def = courseDef.platforms[i];
        const plat = new FourWheel.physics.DynamicPlatform(def);
        this.platforms.push(plat);

        if (def.kind === 'wind') {
          // Visual wind zone fans + air ribbons
          const fanGroup = new THREE.Group();
          fanGroup.position.set(
            def.x - Math.sign(def.windForce[2] || def.windForce[0]) * 6,
            def.y,
            def.z - (def.windForce[2] ? Math.sign(def.windForce[2]) * 7 : 0)
          );
          const housing = new THREE.Mesh(
            new THREE.TorusGeometry(2.0, 0.32, 10, 20),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 })
          );
          if (Math.abs(def.windForce[0]) > 0.1) housing.rotation.y = Math.PI / 2;
          fanGroup.add(housing);

          const blades = new THREE.Group();
          const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.32 });
          const bladeGeo = createRoundedBoxGeometry(0.42, 1.7, 0.12, 0.18, 0.04);
          for (let b = 0; b < 4; b++) {
            const blade = new THREE.Mesh(bladeGeo, bladeMat);
            blade.rotation.z = (b * Math.PI) / 2;
            blades.add(blade);
          }
          if (Math.abs(def.windForce[0]) > 0.1) blades.rotation.y = Math.PI / 2;
          fanGroup.add(blades);
          this.group.add(fanGroup);
          this.windFans.push(blades);
          continue;
        }

        const geo = isCaldera
          ? createWorldUVSlabGeometry(def.w, def.h, def.d, 0.09, def.kind === 'collapse' ? 5.2 : 6.8)
          : createRoundedBoxGeometry(
              def.w,
              def.h,
              def.d,
              Math.min(1.15, def.w * 0.2, def.d * 0.2),
              Math.min(0.22, def.h * 0.26)
            );
        let mat;
        if (isCaldera && def.surface === 'lava') {
          mat = createLavaShaderMaterial(this.lavaUniforms, {
            scale: 0.145,
            waveAmp: 0.0,
            flowSpeed: 0.09,
            heatBoost: 1.18,
            fogColor: courseDef.fogColor,
            fogDensity: 0.0029,
          });
        } else if (isCaldera && def.kind === 'collapse') {
          mat = new THREE.MeshStandardMaterial({
            color: 0xa48872,
            emissive: 0x000000,
            emissiveIntensity: 0,
            roughness: 0.92,
            metalness: 0.04,
            envMapIntensity: 0.65,
          });
          if (calderaPBR) this._registerCalderaPBRMaterial(mat, calderaPBR.cracked);
        } else if (isCaldera) {
          mat = new THREE.MeshStandardMaterial({
            color: def.surface === 'finish' ? 0xb7a99b : 0xb0a398,
            roughness: 0.9,
            metalness: 0.06,
            envMapIntensity: 0.72,
          });
          if (calderaPBR) this._registerCalderaPBRMaterial(mat, calderaPBR.rock);
        } else if (def.surface === 'boost') {
          mat = new THREE.MeshStandardMaterial({
            map: this.boostTex,
            emissive: 0x0891b2,
            emissiveIntensity: 0.32,
            roughness: 0.35,
          });
        } else if (def.surface === 'conveyor') {
          mat = new THREE.MeshStandardMaterial({
            map: this.conveyorTex,
            emissive: 0x9a3412,
            emissiveIntensity: 0.22,
            roughness: 0.5,
          });
        } else if (def.kind === 'blinking') {
          mat = new THREE.MeshStandardMaterial({
            color: def.color || 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.25,
            transparent: true,
            opacity: 0.92,
            roughness: 0.2,
          });
        } else if (def.surface === 'lava') {
          mat = new THREE.MeshStandardMaterial({
            map: this.lavaTex,
            color: 0xf97316,
            emissive: 0xea580c,
            emissiveIntensity: 0.75,
            roughness: 0.25,
          });
        } else if (def.kind === 'collapse') {
          mat = new THREE.MeshStandardMaterial({
            map: this.tileTex,
            color: def.color || 0x57534e,
            emissive: 0x000000,
            emissiveIntensity: 0,
            roughness: 0.65,
            envMapIntensity: 0.25,
          });
        } else if (def.surface === 'finish') {
          mat = new THREE.MeshStandardMaterial({
            map: this.finishTex,
            roughness: 0.45,
          });
        } else {
          const usePaving = courseDef.id === 'volcano' && def.surface !== 'ice' && def.surface !== 'mud';
          mat = new THREE.MeshStandardMaterial({
            map: def.surface === 'ice' || def.surface === 'mud' ? null : (usePaving ? this.pavingTex : this.tileTex),
            color: def.color || 0x2563eb,
            roughness: def.surface === 'ice' ? 0.14 : 0.45,
            metalness: def.surface === 'ice' ? 0.18 : 0.05,
            envMapIntensity: 0.3,
          });
        }

        const mesh = new THREE.Mesh(geo, mat);
        mesh.receiveShadow = this.enableShadow;
        mesh.castShadow = this.enableShadow && (!isCaldera || def.surface !== 'lava');
        mesh.position.copy(plat.pos);
        mesh.quaternion.copy(plat.quat);

        if (isCaldera) {
          this._decorateCalderaPlatform(plat, mesh, def, i, calderaPBR, courseDef);
        } else {
          // Two-tone chamfered lower hull skirt so platforms have crafted solid thickness
          if ((def.h || 1) >= 1.1 && def.surface !== 'finish' && def.surface !== 'lava' && def.surface !== 'bounce' && def.kind !== 'blinking') {
            const hullColor = courseDef.id === 'volcano' ? 0x1c1917 : 0x0f172a;
            const hullH = Math.max(0.42, (def.h || 1.2) * 0.45);
            const hullGeo = createRoundedBoxGeometry(
              Math.max(1.2, (def.w || 4) - 0.55),
              hullH,
              Math.max(1.2, (def.d || 4) - 0.55),
              Math.min(1.0, (def.w || 4) * 0.18, (def.d || 4) * 0.18),
              0.12
            );
            const hullMesh = new THREE.Mesh(
              hullGeo,
              new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.65, metalness: 0.15 })
            );
            hullMesh.position.y = -(def.h || 1.2) * 0.42;
            mesh.add(hullMesh);
          }

          // Racing barrier curbs or rounded guard rails along deck sides
          const modelsLib = FourWheel.models;
          const canPlaceBarriers =
            !def.rx &&
            !def.ry &&
            !def.rz &&
            (!def.kind || def.kind === 'box') &&
            def.surface === 'normal' &&
            (def.w || 4) >= 18 &&
            (def.d || 4) >= 14 &&
            courseDef.id !== 'volcano' &&
            modelsLib &&
            modelsLib.has('barrier_red') &&
            modelsLib.has('barrier_white');

          if (canPlaceBarriers) {
            const topY = (def.h || 1.2) * 0.5;
            const sideX = (def.w || 18) * 0.5 - 0.38;
            const stepLen = 1.48;
            const countPerSide = Math.max(3, Math.floor(((def.d || 14) - 2.0) / stepLen));
            for (let bi = 0; bi < countPerSide; bi++) {
              const zOff = -((countPerSide - 1) * stepLen) * 0.5 + bi * stepLen;
              const key = bi % 2 === 0 ? 'barrier_red' : 'barrier_white';
              [-sideX, sideX].forEach((sx) => {
                const bar = modelsLib.clone(key, {
                  targetHeight: 0.66,
                  rotY: sx < 0 ? Math.PI / 2 : -Math.PI / 2,
                  castShadow: this.enableShadow,
                  receiveShadow: this.enableShadow,
                });
                if (bar) {
                  bar.position.set(sx, topY - 0.04, zOff);
                  mesh.add(bar);
                }
              });
            }
          } else if (def.trim) {
            const trimMat = new THREE.MeshStandardMaterial({ color: def.trim, roughness: 0.32, metalness: 0.1 });
            const railLen = Math.max(0.5, def.d - 1.0);
            const railGeo = new THREE.CylinderGeometry(0.22, 0.22, railLen, 12);
            const capGeo = new THREE.SphereGeometry(0.22, 10, 8);
            const sideX = def.w * 0.5 - 0.12;
            const railY = def.h * 0.36;

            [-sideX, sideX].forEach((sx) => {
              const rail = new THREE.Mesh(railGeo, trimMat);
              rail.rotation.x = Math.PI / 2;
              rail.position.set(sx, railY, 0);
              mesh.add(rail);

              const capF = new THREE.Mesh(capGeo, trimMat);
              capF.position.set(sx, railY, -railLen * 0.5);
              mesh.add(capF);

              const capB = new THREE.Mesh(capGeo, trimMat);
              capB.position.set(sx, railY, railLen * 0.5);
              mesh.add(capB);
            });
          }

          if (def.surface === 'bounce') {
            const springRim = new THREE.Mesh(
              createRoundedBoxGeometry(def.w + 0.45, 0.36, def.d + 0.45, 0.9, 0.12),
              new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xec4899, emissiveIntensity: 0.35, roughness: 0.3 })
            );
            springRim.position.y = -0.15;
            mesh.add(springRim);
          }

          if (def.surface === 'finish') {
            this._decorateFinish(mesh, def);
          }
        }

        plat.mesh = mesh;
        this.group.add(mesh);
      }

      // Start Gate Arch (compact theme-matched stone gate on Lava Caldera, no sightline blocking!)
      const startDeck = courseDef.platforms && courseDef.platforms[0];
      const archY = startDeck ? (startDeck.y || 0) + (startDeck.h || 1.2) * 0.5 : 0.2;
      if (isCaldera) {
        this._buildCalderaGate(0, archY, -6.5, 22, false, calderaPBR);
      } else {
        const isVolcanic = courseDef.id === 'volcano';
        const archPillar = isVolcanic ? 0x44403c : 0x38bdf8;
        const archBeam = isVolcanic ? 0xfacc15 : 0xf97316;
        this._buildArch(0, archY, -7, 24, archPillar, archBeam);
      }

      // Corner turn markers (especially helpful on zig-zag courses like Neon Factory)
      if (courseDef.id === 'factory') {
        this._buildTurnArrow(0, 5.5, -39, -Math.PI / 2);
        this._buildTurnArrow(38, 6.7, -36, 0);
        this._buildTurnArrow(38, 21.3, -152, Math.PI / 2);
        this._buildTurnArrow(-15, 22.7, -152, 0);
      }

      // Build Hazards (high-contrast saturated red + subtle emissive so dangers stand out clearly)
      const hazardMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.28,
        roughness: 0.3,
        metalness: 0.15,
      });
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 });

      for (let i = 0; i < courseDef.hazards.length; i++) {
        const def = courseDef.hazards[i];
        const hz = new FourWheel.physics.HazardObstacle(def);
        this.hazards.push(hz);

        const group = new THREE.Group();
        group.position.copy(hz.origin);

        if (hz.kind === 'sweeper') {
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 1.3, 20), poleMat);
          group.add(hub);
          const hubCap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 12), stripeMat);
          hubCap.position.y = 0.58;
          hubCap.scale.y = 0.45;
          group.add(hubCap);

          const bar = new THREE.Mesh(new THREE.CylinderGeometry(hz.radius, hz.radius, hz.length, 20), hazardMat);
          bar.rotation.z = Math.PI / 2;
          bar.castShadow = this.enableShadow;
          group.add(bar);

          const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
          const bandGeo = new THREE.CylinderGeometry(hz.radius * 1.03, hz.radius * 1.03, 0.9, 18);
          for (let bx = -hz.length * 0.36; bx <= hz.length * 0.36; bx += 2.4) {
            if (Math.abs(bx) < 0.9) continue;
            const band = new THREE.Mesh(bandGeo, whiteMat);
            band.rotation.z = Math.PI / 2;
            band.position.x = bx;
            group.add(band);
          }

          const tipGeo = new THREE.SphereGeometry(hz.radius * 1.15, 16, 14);
          const tipL = new THREE.Mesh(tipGeo, stripeMat);
          tipL.position.x = -hz.length * 0.5;
          group.add(tipL);
          const tipR = tipL.clone();
          tipR.position.x = hz.length * 0.5;
          group.add(tipR);
        } else if (hz.kind === 'pendulum') {
          const anchor = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 14), poleMat);
          group.add(anchor);

          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, hz.length, 14), poleMat);
          rod.position.y = -hz.length * 0.5;
          group.add(rod);

          const head = new THREE.Mesh(new THREE.CylinderGeometry(hz.radius, hz.radius, 2.0, 22), hazardMat);
          head.rotation.x = hz.axis === 'z' ? Math.PI / 2 : 0;
          head.rotation.z = hz.axis === 'x' ? Math.PI / 2 : 0;
          head.position.y = -hz.length;
          head.castShadow = this.enableShadow;
          group.add(head);

          // Rounded spherical caps on pendulum hammer ends
          const endOffset = 1.0;
          const capGeo = new THREE.SphereGeometry(hz.radius * 0.99, 18, 14);
          const capA = new THREE.Mesh(capGeo, stripeMat);
          const capB = new THREE.Mesh(capGeo, stripeMat);
          if (hz.axis === 'z') {
            capA.position.set(0, -hz.length, -endOffset);
            capB.position.set(0, -hz.length, endOffset);
          } else {
            capA.position.set(-endOffset, -hz.length, 0);
            capB.position.set(endOffset, -hz.length, 0);
          }
          group.add(capA);
          group.add(capB);
        } else if (hz.kind === 'bumper') {
          const bumperMat = new THREE.MeshStandardMaterial({
            color: hz.color || 0xec4899,
            emissive: hz.color || 0xec4899,
            emissiveIntensity: 0.18,
            roughness: 0.22,
          });
          const ball = new THREE.Mesh(new THREE.SphereGeometry(hz.radius, 22, 16), bumperMat);
          ball.castShadow = this.enableShadow;
          group.add(ball);

          const belt = new THREE.Mesh(
            new THREE.TorusGeometry(hz.radius * 0.98, 0.14, 10, 24),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
          );
          belt.rotation.x = Math.PI / 2;
          group.add(belt);
        } else if (hz.kind === 'geyser') {
          // Basalt crater vent chimney seated flush on track
          const ventMat = new THREE.MeshStandardMaterial({ color: 0x3a322d, roughness: 0.95, metalness: 0.06 });
          if (calderaPBR) this._registerCalderaPBRMaterial(ventMat, calderaPBR.rock);
          const ventGeo = createTaperedPierGeometry(hz.radius * 0.92, hz.radius * 1.28, 0.72, i * 1.7 + 0.5);
          const vent = new THREE.Mesh(ventGeo, ventMat);
          vent.position.y = 0.28;
          vent.castShadow = this.enableShadow;
          vent.receiveShadow = this.enableShadow;
          group.add(vent);

          // Rugged rock rim chunks around vent lip
          const rimRockGeo = createDisplacedRockGeometry(0.45, 0, i + 3.1, 1.2, 0.65, 1.0);
          for (let ri = 0; ri < 6; ri++) {
            const ang = (ri / 6) * Math.PI * 2;
            const rk = new THREE.Mesh(rimRockGeo, ventMat);
            rk.position.set(Math.cos(ang) * hz.radius * 0.95, 0.56, Math.sin(ang) * hz.radius * 0.95);
            rk.rotation.y = ang;
            group.add(rk);
          }

          // Molten throat warning ring (keeps exact physics.js contract: userData.ring)
          const ringMat = new THREE.MeshStandardMaterial({
            color: 0x9a3412,
            emissive: 0xea580c,
            emissiveIntensity: 0.45,
            roughness: 0.3,
          });
          const ring = new THREE.Mesh(new THREE.TorusGeometry(hz.radius * 0.78, 0.24, 10, 22), ringMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = 0.58;
          group.add(ring);

          // Layered animated fire + smoke plume group (centered on Y=0 so physics.js scales from vent upward)
          const pillar = new THREE.Group();
          const outerCone = new THREE.Mesh(
            new THREE.CylinderGeometry(hz.radius * 1.05, hz.radius * 0.58, hz.height, 14, 6, true),
            createFirePlumeShaderMaterial(this.lavaUniforms, false)
          );
          const innerCore = new THREE.Mesh(
            new THREE.CylinderGeometry(hz.radius * 0.48, hz.radius * 0.42, hz.height * 0.92, 12, 4, true),
            createFirePlumeShaderMaterial(this.lavaUniforms, true)
          );
          const plumeHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.emberGlowTex,
              transparent: true,
              opacity: 0.78,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          plumeHalo.scale.set(hz.radius * 3.4, hz.radius * 2.6, 1);
          plumeHalo.position.y = -hz.height * 0.42;
          pillar.add(outerCone);
          pillar.add(innerCore);
          pillar.add(plumeHalo);
          pillar.visible = false;
          group.add(pillar);
          group.userData.ring = ring;
          group.userData.pillar = pillar;
        } else if (hz.kind === 'magma_ball') {
          // Craggy tumbling molten boulder wrapped in HDR glowing crack shader
          const rockGeo = createDisplacedRockGeometry(hz.radius, 2, i * 2.9 + 1.3, 1.06, 0.94, 1.02);
          const ball = new THREE.Mesh(rockGeo, createMagmaRockShaderMaterial(this.lavaUniforms));
          ball.castShadow = this.enableShadow;
          group.add(ball);

          const mHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.emberGlowTex,
              transparent: true,
              opacity: 0.72,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          mHalo.scale.set(hz.radius * 3.2, hz.radius * 3.2, 1);
          group.add(mHalo);

          // Scorch mark disc + clear pulsing target ring on ground
          const scorch = new THREE.Mesh(
            new THREE.CircleGeometry(hz.radius * 1.1, 20),
            new THREE.MeshBasicMaterial({ color: 0x0b0706, transparent: true, opacity: 0.45, depthWrite: false })
          );
          scorch.rotation.x = -Math.PI / 2;
          scorch.position.set(hz.targetPos.x, hz.targetPos.y + 0.04, hz.targetPos.z);
          this.group.add(scorch);

          const shadowMesh = new THREE.Mesh(
            new THREE.RingGeometry(hz.radius * 0.55, hz.radius * 1.32, 24),
            new THREE.MeshBasicMaterial({
              color: 0xf97316,
              transparent: true,
              opacity: 0.72,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          shadowMesh.rotation.x = -Math.PI / 2;
          shadowMesh.position.set(hz.targetPos.x, hz.targetPos.y + 0.08, hz.targetPos.z);
          this.group.add(shadowMesh);
          hz.shadowMesh = shadowMesh;
        }

        hz.mesh = group;
        this.group.add(group);
      }

      // Build Checkpoints
      for (let i = 0; i < courseDef.checkpoints.length; i++) {
        const cp = courseDef.checkpoints[i];
        const cpObj = this._buildCheckpointMesh(cp, i + 1, isCaldera, calderaPBR);
        this.checkpoints.push(cpObj);
      }

      // Build Coins (CC0 Golden Coin GLB with soft glow halo, upright Y spin)
      const coinGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.16, 24);
      const coinRimGeo = new THREE.TorusGeometry(0.62, 0.08, 10, 24);
      const coinMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.3,
        metalness: 0.65,
        roughness: 0.22,
      });
      const modelsLib = FourWheel.models;
      const hasCoinGlb = modelsLib && modelsLib.has('coin_gold');
      for (let i = 0; i < courseDef.coins.length; i++) {
        const raw = courseDef.coins[i];
        const cx = Array.isArray(raw) ? raw[0] : raw.x;
        const cy = Array.isArray(raw) ? raw[1] : raw.y;
        const cz = Array.isArray(raw) ? raw[2] : raw.z;
        const coinGroup = new THREE.Group();
        if (hasCoinGlb) {
          const glbCoin = modelsLib.clone('coin_gold', {
            targetHeight: 1.25,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.22,
            castShadow: this.enableShadow,
          });
          coinGroup.add(glbCoin);
        } else {
          const disc = new THREE.Mesh(coinGeo, coinMat);
          coinGroup.add(disc);
          const rim = new THREE.Mesh(coinRimGeo, coinMat);
          rim.rotation.x = Math.PI / 2;
          coinGroup.add(rim);
          coinGroup.rotation.x = Math.PI / 2;
        }
        const cHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sunGlowTex,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        cHalo.scale.set(2.2, 2.2, 1);
        cHalo.position.y = hasCoinGlb ? 0.62 : 0;
        coinGroup.add(cHalo);
        coinGroup.position.set(cx, cy - (hasCoinGlb ? 0.45 : 0), cz);
        this.group.add(coinGroup);
        this.coins.push({
          mesh: coinGroup,
          pos: new THREE.Vector3(cx, cy, cz),
          baseY: cy - (hasCoinGlb ? 0.45 : 0),
          spinY: hasCoinGlb,
          collected: false,
          phase: i * 0.6,
        });
      }

      // Build Mystery Item Crates (CC0 Toy-Car Item Box GLB with fallback rounded dice)
      const crateGeo = createRoundedBoxGeometry(1.38, 1.38, 1.38, 0.34, 0.16);
      const crateMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.45,
        roughness: 0.22,
        metalness: 0.25,
      });
      const hasBoxGlb = modelsLib && modelsLib.has('item_box');
      for (let i = 0; i < courseDef.itemCrates.length; i++) {
        const raw = courseDef.itemCrates[i];
        const kx = Array.isArray(raw) ? raw[0] : raw.x;
        const ky = Array.isArray(raw) ? raw[1] : raw.y;
        const kz = Array.isArray(raw) ? raw[2] : raw.z;
        const mesh = hasBoxGlb
          ? modelsLib.clone('item_box', {
              targetHeight: 1.45,
              emissive: 0x0284c7,
              emissiveIntensity: 0.28,
              castShadow: this.enableShadow,
            })
          : new THREE.Mesh(crateGeo, crateMat);
        const crateHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.cyanGlowTex,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        crateHalo.scale.set(2.8, 2.8, 1);
        crateHalo.position.y = hasBoxGlb ? 0.72 : 0;
        mesh.add(crateHalo);
        mesh.position.set(kx, ky - (hasBoxGlb ? 0.55 : 0), kz);
        this.group.add(mesh);
        this.crates.push({
          mesh,
          pos: new THREE.Vector3(kx, ky, kz),
          baseY: ky - (hasBoxGlb ? 0.55 : 0),
          cooldown: 0,
          phase: i * 0.9,
        });
      }
    }

    _decorateCalderaPlatform(plat, mesh, def, idx, calderaPBR, courseDef) {
      const halfW = (def.w || 4) * 0.5;
      const halfH = (def.h || 1.2) * 0.5;
      const halfD = (def.d || 4) * 0.5;

      // Shared basalt stone, forged iron & ember materials
      const rockTrimMat = new THREE.MeshStandardMaterial({
        color: 0x62564d,
        roughness: 0.94,
        metalness: 0.05,
        envMapIntensity: 0.52,
      });
      if (calderaPBR) this._registerCalderaPBRMaterial(rockTrimMat, calderaPBR.rock);

      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x1b1715,
        roughness: 0.82,
        metalness: 0.3,
        envMapIntensity: 0.4,
      });

      // Surface-specific flat inlays (strictly visual, zero collision shift!)
      if (def.surface === 'lava') {
        const frameMat = ironMat;
        if (def.kind === 'moving') {
          // Guide rails anchored on track beneath the moving lava stream
          const railSpan = 22;
          const guide = new THREE.Group();
          [-halfD - 0.18, halfD + 0.18].forEach((rz) => {
            const beam = new THREE.Mesh(new THREE.BoxGeometry(railSpan, 0.24, 0.28), frameMat);
            beam.position.set(def.x, def.y - 0.02, def.z + rz);
            guide.add(beam);
          });
          [-railSpan * 0.45, railSpan * 0.45].forEach((rx) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.7, 8), frameMat);
            post.position.set(def.x + rx, def.y + 0.1, def.z - halfD - 0.18);
            guide.add(post);
            const post2 = post.clone();
            post2.position.z = def.z + halfD + 0.18;
            guide.add(post2);
          });
          this.group.add(guide);
        }
        return;
      }

      if (def.surface === 'boost') {
        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(Math.min(def.w * 0.58, 7.6), def.d - 0.8),
          new THREE.MeshStandardMaterial({
            map: this.boostTex,
            color: 0x7dd3fc,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.85,
            roughness: 0.25,
          })
        );
        strip.rotation.x = -Math.PI / 2;
        strip.position.y = halfH + 0.025;
        mesh.add(strip);
      } else if (def.surface === 'finish') {
        const finishLine = new THREE.Mesh(
          new THREE.PlaneGeometry(def.w - 3.6, 4.2),
          new THREE.MeshStandardMaterial({ map: this.finishTex, roughness: 0.6 })
        );
        finishLine.rotation.x = -Math.PI / 2;
        finishLine.position.set(0, halfH + 0.025, 2.2);
        mesh.add(finishLine);
        this._decorateCalderaFinish(mesh, def, calderaPBR);
      }

      // Crisp low stone/forged-iron side curb stones matching exact flat OBB edges
      if (def.kind !== 'collapse' && def.surface !== 'finish') {
        const curbMat = def.trim === 0x22c55e
          ? new THREE.MeshStandardMaterial({ color: 0x3b4d3e, emissive: 0x15803d, emissiveIntensity: 0.28, roughness: 0.72 })
          : ironMat;
        const curbGeo = new THREE.BoxGeometry(0.32, 0.18, def.d - 0.6);
        [-halfW + 0.18, halfW - 0.18].forEach((cx) => {
          const curb = new THREE.Mesh(curbGeo, curbMat);
          curb.position.set(cx, halfH + 0.06, 0);
          curb.castShadow = this.enableShadow;
          curb.receiveShadow = this.enableShadow;
          mesh.add(curb);
        });
      }

      // Irregular rocky basalt rim outcrops tucked strictly below/outside flat driving edge (visual only!)
      const rimStep = def.kind === 'collapse' ? 3.2 : 4.6;
      const rimCount = Math.max(2, Math.floor(def.d / rimStep));
      const rimGeo = createDisplacedRockGeometry(1.0, 0, idx * 1.9 + 0.7, 1.0, 0.72, 1.25);
      for (let ri = 0; ri < rimCount; ri++) {
        const zOff = -halfD + 1.6 + (rimCount === 1 ? 0 : (ri / (rimCount - 1)) * (def.d - 3.2));
        [-1, 1].forEach((side) => {
          const rScale = def.kind === 'collapse' ? 0.78 + ((ri + idx) % 2) * 0.22 : 1.05 + ((ri + idx) % 3) * 0.28;
          const outcrop = new THREE.Mesh(rimGeo, rockTrimMat);
          outcrop.position.set(side * (halfW - 0.05), -halfH * 0.42 - 0.28, zOff);
          outcrop.scale.set(rScale * 0.75, rScale * 0.9, rScale * 1.1);
          outcrop.rotation.y = (ri * 1.3 + side * 0.5);
          mesh.add(outcrop);
        });
      }

      // Cracked ember glow strip beneath collapsing stones + sagging forged-iron anchor chains
      if (def.kind === 'collapse') {
        const underGlow = new THREE.Mesh(
          new THREE.BoxGeometry(def.w * 0.78, 0.12, def.d * 0.78),
          new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.42 })
        );
        underGlow.position.y = -halfH - 0.04;
        mesh.add(underGlow);

        const chainStartZ = -213;
        const chainEndZ = -245;
        const anchorZ = Math.abs(def.z - chainStartZ) < Math.abs(def.z - chainEndZ) ? chainStartZ : chainEndZ;
        [-halfW + 0.4, halfW - 0.4].forEach((ox) => {
          const pts = [];
          for (let s = 0; s <= 5; s++) {
            const t = s / 5;
            pts.push(new THREE.Vector3(
              def.x + ox,
              THREE.MathUtils.lerp(def.y - halfH, 14.5, t) - Math.sin(t * Math.PI) * 1.1,
              THREE.MathUtils.lerp(def.z, anchorZ, t)
            ));
          }
          const curve = new THREE.CatmullRomCurve3(pts);
          const chainMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.09, 5, false), ironMat);
          this.group.add(chainMesh);
        });

        this.collapseStates.push({ plat, lastState: plat.collapseState });
        return;
      }

      // Tapered basalt cliff support piers reaching down into caldera lava floor (NO floating platforms!)
      const floorY = -14.8;
      const worldTopY = def.y - halfH;
      const pierHeight = Math.max(4, worldTopY - floorY + 0.8);
      const midY = floorY + pierHeight * 0.5;
      const rxSlope = Math.sin(def.rx || 0);

      const pierSpots = [];
      if (def.d >= 26) {
        pierSpots.push([-halfW * 0.52, -halfD * 0.48], [halfW * 0.52, -halfD * 0.48], [-halfW * 0.52, halfD * 0.48], [halfW * 0.52, halfD * 0.48]);
      } else if (def.w >= 16) {
        pierSpots.push([-halfW * 0.5, 0], [halfW * 0.5, 0]);
      } else {
        pierSpots.push([0, -halfD * 0.36], [0, halfD * 0.36]);
      }

      pierSpots.forEach((sp, pi) => {
        const adjTopY = def.y + sp[1] * rxSlope - halfH * 0.65;
        const pH = Math.max(4, adjTopY - floorY);
        const topR = Math.min(2.6, Math.max(1.3, def.w * 0.14));
        const botR = topR * 1.68;
        const pier = new THREE.Mesh(createTaperedPierGeometry(topR, botR, pH, idx * 2.1 + pi * 1.3), rockTrimMat);
        pier.position.set(def.x + sp[0], floorY + pH * 0.5, def.z + sp[1]);
        pier.receiveShadow = this.enableShadow;
        pier.castShadow = this.enableShadow;
        this.group.add(pier);
      });

      // Small corner ember braziers on checkpoints for dramatic diorama foreground lighting
      if (def.trim === 0x22c55e && def.w >= 18) {
        [-halfW + 0.85, halfW - 0.85].forEach((bx) => {
          const brazier = this._createBrazier(ironMat, 1.05);
          brazier.position.set(bx, halfH, halfD - 1.2);
          mesh.add(brazier);
        });
      }
      // Subtle iron guide posts along steep caldera ramps
      if (def.rx && def.rx > 0.15) {
        const postCount = Math.max(2, Math.floor(def.d / 9));
        for (let pi = 0; pi < postCount; pi++) {
          const pz = -halfD + 2.5 + (pi / Math.max(1, postCount - 1)) * (def.d - 5);
          [-halfW + 0.25, halfW - 0.25].forEach((px) => {
            const pMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.9, 6), ironMat);
            pMesh.position.set(px, halfH + 0.45, pz);
            mesh.add(pMesh);
          });
        }
      }
      void midY;
      void courseDef;
    }

    _createBrazier(ironMat, height) {
      const g = new THREE.Group();
      const h = height || 1.2;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, h, 8), ironMat);
      stand.position.y = h * 0.5;
      g.add(stand);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.24, 0.32, 8), ironMat);
      bowl.position.y = h + 0.1;
      g.add(bowl);
      const coal = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.28, 0),
        new THREE.MeshBasicMaterial({ color: 0xff9a2e })
      );
      coal.scale.set(1.1, 0.65, 1.1);
      coal.position.y = h + 0.28;
      g.add(coal);
      const flame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.emberGlowTex,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      flame.scale.set(1.65, 1.9, 1);
      flame.position.y = h + 0.65;
      g.add(flame);
      return g;
    }

    _buildCalderaGate(x, y, z, width, isFinish, calderaPBR) {
      const group = new THREE.Group();
      group.position.set(x, y, z);

      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x7c6f64,
        roughness: 0.94,
        metalness: 0.06,
        envMapIntensity: 0.65,
      });
      if (calderaPBR) this._registerCalderaPBRMaterial(stoneMat, calderaPBR.rock);

      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x191513,
        roughness: 0.84,
        metalness: 0.28,
        envMapIntensity: 0.35,
      });

      const pillarH = isFinish ? 7.6 : 6.8;
      const halfSpan = width * 0.5;
      const pGeo = createWorldUVSlabGeometry(1.5, pillarH, 1.65, 0.08, 4.0);
      const baseGeo = createWorldUVSlabGeometry(2.15, 0.75, 2.3, 0.08, 4.0);
      const capGeo = createWorldUVSlabGeometry(1.9, 0.55, 2.05, 0.07, 4.0);

      [-halfSpan, halfSpan].forEach((px) => {
        const base = new THREE.Mesh(baseGeo, stoneMat);
        base.position.set(px, 0.375, 0);
        base.castShadow = this.enableShadow;
        base.receiveShadow = this.enableShadow;
        group.add(base);

        const pillar = new THREE.Mesh(pGeo, stoneMat);
        pillar.position.set(px, pillarH * 0.5, 0);
        pillar.castShadow = this.enableShadow;
        pillar.receiveShadow = this.enableShadow;
        group.add(pillar);

        const cap = new THREE.Mesh(capGeo, stoneMat);
        cap.position.set(px, pillarH + 0.15, 0);
        cap.castShadow = this.enableShadow;
        group.add(cap);

        const brazier = this._createBrazier(ironMat, 0.55);
        brazier.position.set(px, pillarH + 0.42, 0);
        group.add(brazier);
      });

      // Riveted iron lintel crossbar (compact & thin so sightline stays completely open!)
      const barY = pillarH - 0.18;
      const upperBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.36, 0.42), ironMat);
      upperBar.position.set(0, barY, 0);
      upperBar.castShadow = this.enableShadow;
      group.add(upperBar);

      const lowerBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.22, 0.34), ironMat);
      lowerBar.position.set(0, barY - 0.62, 0);
      group.add(lowerBar);

      // Subtle iron truss struts
      const strutCount = 8;
      for (let si = 0; si <= strutCount; si++) {
        const sx = -halfSpan + 1.4 + (si / strutCount) * (width - 2.8);
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.18), ironMat);
        strut.position.set(sx, barY - 0.31, 0);
        group.add(strut);
      }

      // Compact banner strip in center (checkered for finish, forged ember-gold emblem for start)
      if (isFinish) {
        const banner = new THREE.Mesh(
          new THREE.BoxGeometry(10.5, 0.72, 0.12),
          new THREE.MeshStandardMaterial({ map: this.finishTex, roughness: 0.55 })
        );
        banner.position.set(0, barY - 0.31, 0.2);
        group.add(banner);
      } else {
        const emblem = new THREE.Mesh(
          new THREE.BoxGeometry(6.8, 0.48, 0.14),
          new THREE.MeshStandardMaterial({ color: 0x3d190a, emissive: 0xc2410c, emissiveIntensity: 0.18, roughness: 0.75, metalness: 0.18 })
        );
        emblem.position.set(0, barY - 0.31, 0.22);
        group.add(emblem);
      }

      this.group.add(group);
    }

    _decorateCalderaFinish(mesh, def, calderaPBR) {
      const topY = (def.h || 1.8) * 0.5;
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x26211f, roughness: 0.5, metalness: 0.78 });
      const gateLocal = new THREE.Group();
      // Place compact stone finish gate centered over the finish podium
      this._buildCalderaGate(def.x, def.y + topY, def.z - 2.0, def.w * 0.78, true, calderaPBR);
      void gateLocal;

      const modelsLib = FourWheel.models;
      if (modelsLib && modelsLib.has('trophy')) {
        const pedestal = new THREE.Mesh(
          createWorldUVSlabGeometry(3.4, 1.0, 3.4, 0.08, 3.5),
          new THREE.MeshStandardMaterial({ color: 0x3a322d, roughness: 0.8, metalness: 0.2 })
        );
        pedestal.position.set(0, topY + 0.5, -6.5);
        pedestal.receiveShadow = this.enableShadow;
        mesh.add(pedestal);

        const trophy = modelsLib.clone('trophy', {
          targetHeight: 3.4,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.4,
          castShadow: this.enableShadow,
        });
        trophy.position.set(0, topY + 1.05, -6.5);
        mesh.add(trophy);
        this.finishTrophy = trophy;
      }

      [-def.w * 0.36, def.w * 0.36].forEach((bx) => {
        const b = this._createBrazier(ironMat, 1.4);
        b.position.set(bx, topY, 6.2);
        mesh.add(b);
      });
    }

    _buildArch(x, y, z, width, colorA, colorB) {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      const modelsLib = FourWheel.models;
      if (modelsLib && modelsLib.has('gate_start')) {
        const gate = modelsLib.clone('gate_start', {
          scale: 1,
          castShadow: this.enableShadow,
          receiveShadow: this.enableShadow,
        });
        gate.scale.set(15.2, 7.8, 9.0);
        gate.position.set(0, 0, 0);
        group.add(gate);
        if (modelsLib.has('overhead_lights')) {
          const lights = modelsLib.clone('overhead_lights', {
            scale: 4.5,
            castShadow: this.enableShadow,
          });
          lights.position.set(0, 8.6, 0.3);
          group.add(lights);
        }
        if (modelsLib.has('flag_checkers')) {
          [-width * 0.48, width * 0.48].forEach((fx) => {
            const flag = modelsLib.clone('flag_checkers', {
              targetHeight: 5.5,
              castShadow: this.enableShadow,
            });
            flag.position.set(fx, 0.0, 0.6);
            group.add(flag);
          });
        }
        if (modelsLib.has('cone')) {
          [-width * 0.46, width * 0.46].forEach((cx) => {
            const cone = modelsLib.clone('cone', {
              targetHeight: 1.35,
              castShadow: this.enableShadow,
            });
            cone.position.set(cx, 0.0, 2.5);
            group.add(cone);
          });
        }
        this.group.add(group);
        return;
      }

      const pillarMat = new THREE.MeshStandardMaterial({ color: colorA, roughness: 0.32 });
      const topMat = new THREE.MeshStandardMaterial({ color: colorB, roughness: 0.3 });

      const pGeo = new THREE.CylinderGeometry(0.48, 0.52, 6.0, 18);
      const jGeo = new THREE.SphereGeometry(0.62, 16, 14);
      const pL = new THREE.Mesh(pGeo, pillarMat);
      pL.position.set(-width * 0.5, 3, 0);
      group.add(pL);
      const jL = new THREE.Mesh(jGeo, topMat);
      jL.position.set(-width * 0.5, 6.1, 0);
      group.add(jL);

      const pR = pL.clone();
      pR.position.x = width * 0.5;
      group.add(pR);
      const jR = jL.clone();
      jR.position.x = width * 0.5;
      group.add(jR);

      const banner = new THREE.Mesh(
        createRoundedBoxGeometry(width + 1.2, 1.25, 1.05, 0.45, 0.2),
        topMat
      );
      banner.position.set(0, 6.2, 0);
      group.add(banner);
      this.group.add(group);
    }

    _buildTurnArrow(x, y, z, yaw) {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = yaw;
      const mat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.45,
        roughness: 0.28,
      });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.0, 14), mat);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.set(0, 1.8, 0.3);
      group.add(shaft);

      // Smooth rounded chevron head instead of pointy cone
      const armGeo = new THREE.CylinderGeometry(0.26, 0.26, 1.3, 14);
      const armL = new THREE.Mesh(armGeo, mat);
      armL.rotation.x = Math.PI / 2;
      armL.rotation.z = -0.65;
      armL.position.set(-0.4, 1.8, -0.85);
      group.add(armL);
      const armR = new THREE.Mesh(armGeo, mat);
      armR.rotation.x = Math.PI / 2;
      armR.rotation.z = 0.65;
      armR.position.set(0.4, 1.8, -0.85);
      group.add(armR);
      const tipOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mat);
      tipOrb.position.set(0, 1.8, -1.35);
      group.add(tipOrb);
      this.group.add(group);
    }

    _buildCheckpointMesh(cp, index, isCaldera, calderaPBR) {
      const group = new THREE.Group();
      group.position.set(cp.x, cp.y - 0.1, cp.z);

      const poleMat = isCaldera
        ? new THREE.MeshStandardMaterial({ color: 0x574c44, roughness: 0.9, metalness: 0.1 })
        : new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.3 });
      if (isCaldera && calderaPBR) this._registerCalderaPBRMaterial(poleMat, calderaPBR.rock);

      const flagMat = new THREE.MeshStandardMaterial({
        color: isCaldera ? 0xf59e0b : 0x38bdf8,
        emissive: isCaldera ? 0xd97706 : 0x0284c7,
        emissiveIntensity: isCaldera ? 0.52 : 0.4,
        roughness: 0.28,
      });

      const poleL = isCaldera
        ? new THREE.Mesh(createWorldUVSlabGeometry(0.65, 4.4, 0.65, 0.06, 3.0), poleMat)
        : new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 5, 16), poleMat);
      poleL.position.set(-5.8, isCaldera ? 2.2 : 2.5, 0);
      group.add(poleL);

      const poleR = poleL.clone();
      poleR.position.x = 5.8;
      group.add(poleR);

      const orbGeo = new THREE.SphereGeometry(isCaldera ? 0.28 : 0.34, 14, 12);
      const orbL = new THREE.Mesh(orbGeo, flagMat);
      orbL.position.set(-5.8, isCaldera ? 4.5 : 4.9, 0);
      group.add(orbL);
      const orbR = orbL.clone();
      orbR.position.x = 5.8;
      group.add(orbR);

      const strip = new THREE.Mesh(new THREE.CylinderGeometry(isCaldera ? 0.13 : 0.22, isCaldera ? 0.13 : 0.22, 11.6, 14), flagMat);
      strip.rotation.z = Math.PI / 2;
      strip.position.set(0, isCaldera ? 4.5 : 4.9, 0);
      group.add(strip);

      const modelsLib = FourWheel.models;
      if (!isCaldera && modelsLib && modelsLib.has('flag_checkers')) {
        [-5.8, 5.8].forEach((fx) => {
          const fl = modelsLib.clone('flag_checkers', { targetHeight: 2.2, castShadow: this.enableShadow });
          fl.position.set(fx, 5.0, 0);
          group.add(fl);
        });
      }

      this.group.add(group);
      return {
        index,
        pos: new THREE.Vector3(cp.x, cp.y, cp.z),
        yaw: cp.yaw || 0,
        label: cp.label,
        activated: false,
        flagMat,
      };
    }

    _decorateFinish(mesh, def) {
      const topY = (def.h || 1.6) * 0.5;
      const modelsLib = FourWheel.models;
      if (modelsLib && modelsLib.has('gate_finish')) {
        const finGate = modelsLib.clone('gate_finish', {
          scale: 1,
          castShadow: this.enableShadow,
          receiveShadow: this.enableShadow,
        });
        finGate.scale.set(15.5, 8.2, 9.2);
        finGate.position.set(0, topY, -2);
        mesh.add(finGate);

        if (modelsLib.has('flag_checkers')) {
          [-def.w * 0.42, def.w * 0.42].forEach((fx) => {
            const flag = modelsLib.clone('flag_checkers', {
              targetHeight: 6.2,
              castShadow: this.enableShadow,
            });
            flag.position.set(fx, topY, -1.6);
            mesh.add(flag);
          });
        }

        if (modelsLib.has('trophy')) {
          const pedestal = new THREE.Mesh(
            new THREE.CylinderGeometry(1.75, 2.1, 1.0, 20),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 })
          );
          pedestal.position.set(0, topY + 0.5, -7.2);
          pedestal.receiveShadow = this.enableShadow;
          mesh.add(pedestal);

          const trophy = modelsLib.clone('trophy', {
            targetHeight: 3.4,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.28,
            castShadow: this.enableShadow,
          });
          trophy.position.set(0, topY + 1.1, -7.2);
          mesh.add(trophy);
          this.finishTrophy = trophy;
        }
        return;
      }

      const postMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.22 });
      const bannerMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.35,
        roughness: 0.28,
      });
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 8.5, 18), postMat);
      pL.position.set(-def.w * 0.42, 4.5, -2);
      mesh.add(pL);
      const pR = pL.clone();
      pR.position.x = def.w * 0.42;
      mesh.add(pR);

      const orbGeo = new THREE.SphereGeometry(0.68, 16, 14);
      const oL = new THREE.Mesh(orbGeo, postMat);
      oL.position.set(-def.w * 0.42, 8.85, -2);
      mesh.add(oL);
      const oR = oL.clone();
      oR.position.x = def.w * 0.42;
      mesh.add(oR);

      const top = new THREE.Mesh(
        createRoundedBoxGeometry(def.w * 0.88, 1.85, 1.15, 0.55, 0.24),
        bannerMat
      );
      top.position.set(0, 8.8, -2);
      mesh.add(top);
    }

    update(simTime, dt) {
      for (let i = 0; i < this.platforms.length; i++) {
        this.platforms[i].update(simTime, dt);
      }
      for (let i = 0; i < this.hazards.length; i++) {
        this.hazards[i].update(simTime);
      }
      for (let i = 0; i < this.windFans.length; i++) {
        this.windFans[i].rotation.z += 9 * dt;
      }
      for (let i = 0; i < this.decorClouds.length; i++) {
        const c = this.decorClouds[i];
        c.mesh.position.x = c.baseX + Math.sin(simTime * 0.15 + c.phase) * 3.5;
      }
      for (let i = 0; i < this.decorRings.length; i++) {
        const dr = this.decorRings[i];
        dr.mesh.rotation.y += (dr.spinY || 0.2) * dt;
        dr.mesh.position.y = dr.baseY + Math.sin(simTime * 0.9 + dr.phase) * 1.3;
      }
      for (let i = 0; i < this.decorDrones.length; i++) {
        const dd = this.decorDrones[i];
        dd.mesh.position.x = dd.baseX + Math.sin(simTime * 0.8 + dd.phase) * 4.5;
        dd.mesh.position.y = dd.baseY + Math.cos(simTime * 1.6 + dd.phase) * 0.9;
        dd.mesh.rotation.y = Math.sin(simTime * 0.5 + dd.phase) * 0.4;
      }
      this.lavaUniforms.uTime.value = simTime;
      this.oceanTex.offset.x += 0.08 * dt;
      this.oceanTex.offset.y += 0.05 * dt;
      this.oceanNormalTex.offset.x -= 0.09 * dt;
      this.oceanNormalTex.offset.y += 0.06 * dt;
      this.lavaTex.offset.y -= 0.45 * dt;

      if (this.ashInstanced && this.ashData.length > 0) {
        const dummy = this._ashDummy || (this._ashDummy = new THREE.Object3D());
        for (let i = 0; i < this.ashData.length; i++) {
          const a = this.ashData[i];
          a.y += a.speed * dt;
          if (a.y > 40) a.y = -8;
          dummy.position.set(a.x + Math.sin(simTime * 1.3 + a.phase) * 0.9, a.y, a.z);
          dummy.rotation.set(simTime * 0.8 + a.phase, simTime * 1.1, 0);
          dummy.scale.setScalar(a.scale);
          dummy.updateMatrix();
          this.ashInstanced.setMatrixAt(i, dummy.matrix);
        }
        this.ashInstanced.instanceMatrix.needsUpdate = true;
      }

      if (this.smokeInstanced && this.smokeData.length > 0) {
        const dummy = this._smokeDummy || (this._smokeDummy = new THREE.Object3D());
        for (let i = 0; i < this.smokeData.length; i++) {
          const s = this.smokeData[i];
          s.y += s.speed * dt;
          if (s.y > 30) s.y = -9;
          dummy.position.set(s.x + Math.sin(simTime * 0.45 + s.phase) * 1.8, s.y, s.z);
          dummy.rotation.set(0, Math.sin(simTime * 0.25 + s.phase) * 0.25, simTime * 0.12 + s.phase);
          dummy.scale.setScalar(s.scale * (0.9 + Math.sin(simTime * 0.5 + s.phase) * 0.15));
          dummy.updateMatrix();
          this.smokeInstanced.setMatrixAt(i, dummy.matrix);
        }
        this.smokeInstanced.instanceMatrix.needsUpdate = true;
      }

      // Dynamic volcanic FX bursts: geyser plumes, magma ball trails & collapsing stone debris
      if (this.fxInstanced && this.fxParticles.length > 0) {
        for (let i = 0; i < this.hazards.length; i++) {
          const hz = this.hazards[i];
          if (hz.kind === 'geyser') {
            if (hz.geyserState === 'warning' && Math.random() < 0.35) {
              this._spawnFxParticle(
                hz.origin.x + (Math.random() - 0.5) * hz.radius,
                hz.origin.y + 0.65,
                hz.origin.z + (Math.random() - 0.5) * hz.radius,
                (Math.random() - 0.5) * 1.5,
                4.2 + Math.random() * 2.5,
                (Math.random() - 0.5) * 1.5,
                0.7,
                0.55 + Math.random() * 0.4,
                0xfacc15
              );
            } else if (hz.geyserState === 'erupting' && Math.random() < 0.85) {
              this._spawnFxParticle(
                hz.origin.x + (Math.random() - 0.5) * hz.radius * 0.9,
                hz.origin.y + 1.0,
                hz.origin.z + (Math.random() - 0.5) * hz.radius * 0.9,
                (Math.random() - 0.5) * 3.8,
                9.5 + Math.random() * 6.0,
                (Math.random() - 0.5) * 3.8,
                0.85,
                0.85 + Math.random() * 0.65,
                Math.random() < 0.6 ? 0xf97316 : 0x3b312d
              );
            }
          } else if (hz.kind === 'magma_ball' && hz.active && Math.random() < 0.7) {
            this._spawnFxParticle(
              hz.headPos.x + (Math.random() - 0.5) * 0.9,
              hz.headPos.y + (Math.random() - 0.5) * 0.7,
              hz.headPos.z + (Math.random() - 0.5) * 0.9,
              (Math.random() - 0.5) * 1.8,
              1.6 + Math.random() * 2.2,
              (Math.random() - 0.5) * 1.8,
              0.65,
              0.7 + Math.random() * 0.5,
              Math.random() < 0.55 ? 0xfb923c : 0x2d2522
            );
          }
        }

        for (let i = 0; i < this.collapseStates.length; i++) {
          const cs = this.collapseStates[i];
          const cur = cs.plat.collapseState;
          if (cur === 'cracking' && Math.random() < 0.4) {
            this._spawnFxParticle(
              cs.plat.pos.x + (Math.random() - 0.5) * cs.plat.half.x * 1.6,
              cs.plat.pos.y - cs.plat.half.y,
              cs.plat.pos.z + (Math.random() - 0.5) * cs.plat.half.z * 1.6,
              (Math.random() - 0.5) * 2.0,
              -3.5,
              (Math.random() - 0.5) * 2.0,
              0.7,
              0.65,
              0x7c6f64
            );
          } else if (cs.lastState === 'cracking' && cur === 'collapsed') {
            for (let k = 0; k < 10; k++) {
              this._spawnFxParticle(
                cs.plat.pos.x + (Math.random() - 0.5) * cs.plat.half.x * 1.8,
                cs.plat.pos.y,
                cs.plat.pos.z + (Math.random() - 0.5) * cs.plat.half.z * 1.8,
                (Math.random() - 0.5) * 5.0,
                1.5 + Math.random() * 3.5,
                (Math.random() - 0.5) * 5.0,
                1.1,
                1.0 + Math.random() * 0.7,
                k % 3 === 0 ? 0xf97316 : 0x574c44
              );
            }
          }
          cs.lastState = cur;
        }

        const fDummy = this._fxDummy || (this._fxDummy = new THREE.Object3D());
        for (let i = 0; i < this.fxParticles.length; i++) {
          const p = this.fxParticles[i];
          if (!p.active) continue;
          p.age += dt;
          if (p.age >= p.life) {
            p.active = false;
            fDummy.position.set(0, -999, 0);
            fDummy.scale.setScalar(0.001);
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            p.vy -= 4.5 * dt;
            const fade = 1 - p.age / p.life;
            fDummy.position.set(p.x, p.y, p.z);
            fDummy.rotation.set(p.age * 3.0, p.age * 2.2, 0);
            fDummy.scale.setScalar(p.scale * (0.35 + fade * 0.85));
          }
          fDummy.updateMatrix();
          this.fxInstanced.setMatrixAt(i, fDummy.matrix);
        }
        this.fxInstanced.instanceMatrix.needsUpdate = true;
      }
      for (let i = 0; i < this.coins.length; i++) {
        const coin = this.coins[i];
        if (!coin.collected) {
          if (coin.spinY) {
            coin.mesh.rotation.y = simTime * 2.8 + coin.phase;
          } else {
            coin.mesh.rotation.z = simTime * 2.8 + coin.phase;
          }
          coin.mesh.position.y = (coin.baseY !== undefined ? coin.baseY : coin.pos.y) + Math.sin(simTime * 3.2 + coin.phase) * 0.25;
        }
      }
      if (this.finishTrophy) {
        this.finishTrophy.rotation.y = simTime * 1.1;
      }
      for (let i = 0; i < this.crates.length; i++) {
        const cr = this.crates[i];
        if (cr.cooldown > 0) {
          cr.cooldown -= dt;
          cr.mesh.visible = cr.cooldown <= 0;
        }
        if (cr.mesh.visible) {
          cr.mesh.rotation.y = simTime * 1.9 + cr.phase;
          cr.mesh.rotation.x = Math.sin(simTime * 1.3 + cr.phase) * 0.18;
          cr.mesh.position.y = (cr.baseY !== undefined ? cr.baseY : cr.pos.y) + Math.sin(simTime * 2.6 + cr.phase) * 0.22;
        }
      }
      this.boostTex.offset.y -= 1.6 * dt;
      this.conveyorTex.offset.y -= 1.2 * dt;
    }
  }

  FourWheel.courses = {
    getCourseList,
    CourseWorld,
  };
})(window);
