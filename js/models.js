(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});

  // Curated open-source CC0 3D models from Kenney (kenney.nl)
  const MODEL_MANIFEST = {
    wheelchair_classic: 'assets/models/mini-characters/wheelchair.glb',
    wheelchair_deluxe: 'assets/models/mini-characters/wheelchair-deluxe.glb',
    wheelchair_power: 'assets/models/mini-characters/wheelchair-power.glb',
    wheelchair_power_deluxe: 'assets/models/mini-characters/wheelchair-power-deluxe.glb',
    char_male: 'assets/models/mini-characters/character-male-a.glb',
    char_female: 'assets/models/mini-characters/character-female-a.glb',
    sunglasses: 'assets/models/mini-characters/aid-sunglasses.glb',
    trophy: 'assets/models/mini-arena/trophy.glb',
    gate_start: 'assets/models/toy-car/gate.glb',
    gate_finish: 'assets/models/toy-car/gate-finish.glb',
    item_box: 'assets/models/toy-car/item-box.glb',
    coin_gold: 'assets/models/toy-car/item-coin-gold.glb',
    cone: 'assets/models/toy-car/item-cone.glb',
    palm_tall: 'assets/models/nature/tree_palmDetailedTall.glb',
    palm_bend: 'assets/models/nature/tree_palmBend.glb',
    rock_large: 'assets/models/nature/rock_largeA.glb',
    rock_tall: 'assets/models/nature/rock_tallA.glb',
    barrier_red: 'assets/models/racing/barrierRed.glb',
    barrier_white: 'assets/models/racing/barrierWhite.glb',
    flag_checkers: 'assets/models/racing/flagCheckers.glb',
    overhead_lights: 'assets/models/racing/overheadLights.glb',
    jewel: 'assets/models/platformer/jewel.glb',
    star: 'assets/models/platformer/star.glb',
    bomb: 'assets/models/platformer/bomb.glb',
  };

  class ModelLibrary {
    constructor() {
      this.entries = {};
      this.loadingPromise = null;
      this.loaded = false;
    }

    has(id) {
      return !!this.entries[id];
    }

    getMeta(id) {
      return this.entries[id] || null;
    }

    _preparePrototype(gltf) {
      const root = gltf.scene;
      let isSkinned = false;

      root.traverse((obj) => {
        if (obj.isSkinnedMesh) isSkinned = true;
        if (obj.geometry) {
          obj.geometry.userData = obj.geometry.userData || {};
          obj.geometry.userData.sharedAsset = true;
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            m.userData = m.userData || {};
            m.userData.sharedAsset = true;
            if (m.map) {
              m.map.encoding = THREE.sRGBEncoding;
              m.map.userData = m.map.userData || {};
              m.map.userData.sharedAsset = true;
            }
            if (m.emissiveMap) {
              m.emissiveMap.encoding = THREE.sRGBEncoding;
              m.emissiveMap.userData = m.emissiveMap.userData || {};
              m.emissiveMap.userData.sharedAsset = true;
            }
            if (m.isMeshStandardMaterial) {
              m.roughness = Math.max(0.32, m.roughness !== undefined ? m.roughness : 0.45);
              m.metalness = Math.min(0.35, m.metalness !== undefined ? m.metalness : 0.08);
              m.envMapIntensity = 0.42;
            }
          });
        }
      });

      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      return {
        scene: root,
        animations: gltf.animations || [],
        isSkinned,
        boxMin: box.min.clone(),
        boxMax: box.max.clone(),
        size,
        center,
      };
    }

    preloadAll(timeoutMs, onProgress) {
      if (this.loadingPromise) return this.loadingPromise;

      const canFetchHttp =
        global.location && global.location.protocol && global.location.protocol.startsWith('http');
      if (!canFetchHttp || !global.THREE || !THREE.GLTFLoader) {
        this.loaded = true;
        this.loadingPromise = Promise.resolve();
        return this.loadingPromise;
      }

      const loader = new THREE.GLTFLoader();
      const keys = Object.keys(MODEL_MANIFEST);
      let doneCount = 0;

      const tasks = keys.map(
        (key) =>
          new Promise((resolve) => {
            loader.load(
              MODEL_MANIFEST[key],
              (gltf) => {
                this.entries[key] = this._preparePrototype(gltf);
                doneCount++;
                if (onProgress) onProgress(doneCount, keys.length);
                resolve();
              },
              undefined,
              () => {
                doneCount++;
                if (onProgress) onProgress(doneCount, keys.length);
                resolve();
              }
            );
          })
      );

      const allLoaded = Promise.all(tasks).then(() => {
        this.loaded = true;
      });

      if (timeoutMs && timeoutMs > 0) {
        const timer = new Promise((resolve) => setTimeout(resolve, timeoutMs));
        this.loadingPromise = Promise.race([allLoaded, timer]);
      } else {
        this.loadingPromise = allLoaded;
      }
      return this.loadingPromise;
    }

    clone(id, opts) {
      const entry = this.entries[id];
      if (!entry) return null;

      const cfg = opts || {};
      const wrapper = new THREE.Group();
      const rawClone =
        entry.isSkinned && THREE.SkeletonUtils && THREE.SkeletonUtils.clone
          ? THREE.SkeletonUtils.clone(entry.scene)
          : entry.scene.clone(true);

      // Center XZ and align bottom Y=0 in wrapper coordinates
      if (cfg.centerXZ !== false) {
        rawClone.position.x -= entry.center.x;
        rawClone.position.z -= entry.center.z;
      }
      if (cfg.groundY !== false) {
        rawClone.position.y -= entry.boxMin.y;
      }
      wrapper.add(rawClone);

      // Compute scale factor from target dimension if specified
      let s = cfg.scale || 1;
      if (cfg.targetHeight && entry.size.y > 1e-4) {
        s = cfg.targetHeight / entry.size.y;
      } else if (cfg.targetWidth && entry.size.x > 1e-4) {
        s = cfg.targetWidth / entry.size.x;
      } else if (cfg.targetDepth && entry.size.z > 1e-4) {
        s = cfg.targetDepth / entry.size.z;
      }
      wrapper.scale.setScalar(s);

      if (cfg.rotY) wrapper.rotation.y = cfg.rotY;

      const needsMatClone =
        cfg.tint !== undefined ||
        cfg.emissive !== undefined ||
        cfg.roughness !== undefined ||
        cfg.metalness !== undefined ||
        cfg.materialMap;

      rawClone.traverse((obj) => {
        if (!obj.isMesh && !obj.isSkinnedMesh) return;
        obj.castShadow = !!cfg.castShadow;
        obj.receiveShadow = !!cfg.receiveShadow;

        if (!needsMatClone || !obj.material) return;
        const cloneMat = (m) => {
          const mat = m.clone();
          mat.userData = mat.userData || {};
          mat.userData.sharedAsset = false;
          if (cfg.materialMap && m.name && cfg.materialMap[m.name] !== undefined) {
            const ov = cfg.materialMap[m.name];
            if (ov.color !== undefined) mat.color.setHex(ov.color);
            if (ov.emissive !== undefined && mat.emissive) mat.emissive.setHex(ov.emissive);
            if (ov.emissiveIntensity !== undefined) mat.emissiveIntensity = ov.emissiveIntensity;
            if (ov.roughness !== undefined) mat.roughness = ov.roughness;
          } else {
            if (cfg.tint !== undefined && mat.color) mat.color.setHex(cfg.tint);
            if (cfg.emissive !== undefined && mat.emissive) {
              mat.emissive.setHex(cfg.emissive);
              mat.emissiveIntensity = cfg.emissiveIntensity !== undefined ? cfg.emissiveIntensity : 0.3;
            }
            if (cfg.roughness !== undefined) mat.roughness = cfg.roughness;
            if (cfg.metalness !== undefined) mat.metalness = cfg.metalness;
          }
          return mat;
        };

        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(cloneMat);
        } else {
          obj.material = cloneMat(obj.material);
        }
      });

      wrapper.userData.rawModel = rawClone;
      return wrapper;
    }

    findNode(root, name) {
      let found = null;
      if (!root) return null;
      root.traverse((obj) => {
        if (!found && obj.name === name) found = obj;
      });
      return found;
    }
  }

  FourWheel.models = new ModelLibrary();
})(window);
