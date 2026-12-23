(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});
  const GHOST_STORAGE_KEY = 'fourwheel_rush_ghost_v1';

  function loadAllGhosts() {
    try {
      const raw = global.localStorage.getItem(GHOST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_e) {
      return {};
    }
  }

  function saveGhostRun(key, rigId, frames, totalTime) {
    if (!frames || frames.length < 4) return;
    try {
      const all = loadAllGhosts();
      all[key] = {
        rig: rigId,
        time: totalTime || frames[frames.length - 1][0],
        frames,
      };
      global.localStorage.setItem(GHOST_STORAGE_KEY, JSON.stringify(all));
    } catch (_e) {
      // Ignore storage quota errors
    }
  }

  function getGhostRun(key) {
    const all = loadAllGhosts();
    return all[key] || null;
  }

  class GhostRecorder {
    constructor() {
      this.frames = [];
      this.nextSampleTime = 0;
    }

    reset() {
      this.frames = [];
      this.nextSampleTime = 0;
    }

    sample(time, phys) {
      if (time < this.nextSampleTime || this.frames.length >= 1800) return;
      this.nextSampleTime = time + 0.1;
      this.frames.push([
        Math.round(time * 100) / 100,
        Math.round(phys.pos.x * 100) / 100,
        Math.round(phys.pos.y * 100) / 100,
        Math.round(phys.pos.z * 100) / 100,
        Math.round(phys.yaw * 1000) / 1000,
      ]);
    }
  }

  class GhostPlayer {
    constructor(scene, ghostData) {
      this.scene = scene;
      this.frames = ghostData && Array.isArray(ghostData.frames) ? ghostData.frames : [];
      this.bestTime = ghostData && ghostData.time ? ghostData.time : (this.frames.length ? this.frames[this.frames.length - 1][0] : 0);
      this.mesh = null;
      this.cursor = 0;
      this.currentPos = new THREE.Vector3();

      if (this.frames.length >= 2 && FourWheel.wheelchair) {
        this.mesh = new FourWheel.wheelchair.WheelchairMesh(ghostData.rig || 'classic', 0x38bdf8, false);
        this.mesh.root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            obj.material = obj.material.clone();
            obj.material.transparent = true;
            obj.material.opacity = 0.36;
            obj.material.depthWrite = false;
            if (obj.material.emissive) {
              obj.material.emissive.setHex(0x0ea5e9);
              obj.material.emissiveIntensity = 0.35;
            }
          }
        });
        if (this.mesh.blobShadow) this.mesh.blobShadow.visible = false;
        if (this.mesh.auraRing) this.mesh.auraRing.visible = false;
        scene.add(this.mesh.root);
      }
    }

    update(time) {
      if (!this.mesh || this.frames.length < 2) return;
      while (this.cursor < this.frames.length - 2 && this.frames[this.cursor + 1][0] <= time) {
        this.cursor++;
      }
      const a = this.frames[this.cursor];
      const b = this.frames[Math.min(this.frames.length - 1, this.cursor + 1)];
      const span = Math.max(0.001, b[0] - a[0]);
      const t = Math.max(0, Math.min(1, (time - a[0]) / span));

      const x = a[1] + (b[1] - a[1]) * t;
      const y = a[2] + (b[2] - a[2]) * t;
      const z = a[3] + (b[3] - a[3]) * t;
      const diffYaw = FourWheel.physics.shortestAngleDiff(a[4], b[4]);
      const yaw = a[4] + diffYaw * t;

      this.mesh.root.position.set(x, y, z);
      this.mesh.root.rotation.y = yaw;
      this.currentPos.set(x, y, z);
    }

    getGapMeters(playerPos, finishCenter) {
      if (!this.mesh || this.frames.length < 2 || !finishCenter) return null;
      const gDist = Math.hypot(finishCenter.x - this.currentPos.x, finishCenter.z - this.currentPos.z);
      const pDist = Math.hypot(finishCenter.x - playerPos.x, finishCenter.z - playerPos.z);
      return Math.round((gDist - pDist) * 10) / 10;
    }

    dispose() {
      if (this.mesh && this.mesh.root) {
        if (typeof this.mesh.dispose === 'function') {
          this.mesh.dispose();
        }
        this.mesh.root.traverse((obj) => {
          if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.sharedAsset)) {
            obj.geometry.dispose();
          }
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m && !(m.userData && m.userData.sharedAsset)) m.dispose();
            });
          }
        });
        this.scene.remove(this.mesh.root);
        this.mesh = null;
      }
    }
  }

  FourWheel.ghost = {
    GhostRecorder,
    GhostPlayer,
    saveGhostRun,
    getGhostRun,
  };
})(window);
