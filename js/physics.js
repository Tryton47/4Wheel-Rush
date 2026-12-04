(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});

  const TEMP_V1 = new THREE.Vector3();
  const TEMP_V2 = new THREE.Vector3();
  const TEMP_V3 = new THREE.Vector3();
  const TEMP_LOCAL = new THREE.Vector3();
  const TEMP_CLOSEST = new THREE.Vector3();
  const TEMP_DELTA = new THREE.Vector3();
  const TEMP_QUAT = new THREE.Quaternion();
  const TEMP_INV_QUAT = new THREE.Quaternion();
  const TEMP_EULER = new THREE.Euler(0, 0, 0, 'YXZ');

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function shortestAngleDiff(current, target) {
    let diff = (target - current) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  class DynamicPlatform {
    constructor(def) {
      this.id = def.id || '';
      this.kind = def.kind || 'box'; // 'box', 'moving', 'seesaw', 'turntable', 'wind'
      this.surface = def.surface || 'normal'; // 'normal', 'boost', 'ice', 'mud', 'bounce'
      this.basePos = new THREE.Vector3(def.x || 0, def.y || 0, def.z || 0);
      this.pos = this.basePos.clone();
      this.prevPos = this.basePos.clone();
      this.vel = new THREE.Vector3();

      this.half = new THREE.Vector3(
        (def.w || 4) * 0.5,
        (def.h || 1) * 0.5,
        (def.d || 4) * 0.5
      );

      this.baseRot = new THREE.Euler(def.rx || 0, def.ry || 0, def.rz || 0, 'YXZ');
      this.quat = new THREE.Quaternion().setFromEuler(this.baseRot);
      this.invQuat = this.quat.clone().invert();

      // Dynamic properties
      this.moveAmp = def.moveAmp ? new THREE.Vector3(def.moveAmp[0], def.moveAmp[1], def.moveAmp[2]) : null;
      this.moveSpeed = def.moveSpeed || 1.2;
      this.movePhase = def.movePhase || 0;

      this.spinSpeed = def.spinSpeed || 0;
      this.spinAngle = def.spinPhase || 0;

      // Seesaw state
      this.seesawAxis = def.seesawAxis || 'x'; // tilt axis in local space
      this.seesawAngle = 0;
      this.seesawAngVel = 0;
      this.seesawTorque = 0;

      // Wind zone vector
      this.windForce = def.windForce ? new THREE.Vector3(def.windForce[0], def.windForce[1], def.windForce[2]) : null;
      this.bounceVel = def.bounceVel || 19;
      this.boostForce = def.boostForce || 21;
      this.conveyorSpeed = def.conveyorSpeed || 8.5;
      this.blinkPeriod = def.blinkPeriod || 3.6;
      this.blinkOffset = def.blinkOffset || 0;
      this.collapseDelay = def.collapseDelay || 0.75;
      this.respawnDelay = def.respawnDelay || 3.2;
      this.collapseState = 'solid'; // 'solid' | 'cracking' | 'collapsed'
      this.collapseTimer = 0;
      this.active = true;
      this.mesh = null;
    }

    triggerCollapse() {
      if (this.kind === 'collapse' && this.collapseState === 'solid') {
        this.collapseState = 'cracking';
        this.collapseTimer = this.collapseDelay;
      }
    }

    update(simTime, dt) {
      this.prevPos.copy(this.pos);

      if (this.kind === 'moving' && this.moveAmp) {
        const s = Math.sin(simTime * this.moveSpeed + this.movePhase);
        this.pos.set(
          this.basePos.x + this.moveAmp.x * s,
          this.basePos.y + this.moveAmp.y * s,
          this.basePos.z + this.moveAmp.z * s
        );
      }

      if (dt > 0) {
        this.vel.subVectors(this.pos, this.prevPos).divideScalar(dt);
      } else {
        this.vel.set(0, 0, 0);
      }

      if (this.kind === 'turntable') {
        this.spinAngle += this.spinSpeed * dt;
        TEMP_EULER.set(this.baseRot.x, this.baseRot.y + this.spinAngle, this.baseRot.z, 'YXZ');
        this.quat.setFromEuler(TEMP_EULER);
        this.invQuat.copy(this.quat).invert();
      } else if (this.kind === 'seesaw') {
        // Spring-damper seesaw restoration + accumulated weight torque
        const springK = 5.5;
        const damping = 3.2;
        const accel = this.seesawTorque - springK * this.seesawAngle - damping * this.seesawAngVel;
        this.seesawAngVel += accel * dt;
        this.seesawAngle = clamp(this.seesawAngle + this.seesawAngVel * dt, -0.42, 0.42);
        this.seesawTorque = 0;

        if (this.seesawAxis === 'z') {
          TEMP_EULER.set(this.baseRot.x, this.baseRot.y, this.baseRot.z + this.seesawAngle, 'YXZ');
        } else {
          TEMP_EULER.set(this.baseRot.x + this.seesawAngle, this.baseRot.y, this.baseRot.z, 'YXZ');
        }
        this.quat.setFromEuler(TEMP_EULER);
        this.invQuat.copy(this.quat).invert();
      }

      if (this.kind === 'blinking') {
        const cycle = ((simTime + this.blinkOffset) % this.blinkPeriod + this.blinkPeriod) % this.blinkPeriod;
        const onPhase = this.blinkPeriod * 0.62;
        this.active = cycle < onPhase;
        if (this.mesh && this.mesh.material) {
          const aboutToFade = this.active && cycle > onPhase - 0.55;
          if (!this.active) {
            this.mesh.material.opacity = 0.14;
            this.mesh.material.emissiveIntensity = 0.05;
          } else if (aboutToFade) {
            this.mesh.material.opacity = Math.floor(simTime * 14) % 2 === 0 ? 0.85 : 0.35;
            this.mesh.material.emissiveIntensity = 0.45;
          } else {
            this.mesh.material.opacity = 0.92;
            this.mesh.material.emissiveIntensity = 0.25;
          }
        }
      }

      if (this.kind === 'collapse') {
        if (this.collapseState === 'cracking') {
          this.collapseTimer -= dt;
          this.pos.set(
            this.basePos.x + Math.sin(simTime * 55) * 0.14,
            this.basePos.y - 0.06,
            this.basePos.z + Math.cos(simTime * 48) * 0.1
          );
          if (this.mesh && this.mesh.material && this.mesh.material.emissive) {
            this.mesh.material.emissive.setHex(0xea580c);
            this.mesh.material.emissiveIntensity = 0.55 + Math.sin(simTime * 30) * 0.3;
          }
          if (this.collapseTimer <= 0) {
            this.collapseState = 'collapsed';
            this.collapseTimer = this.respawnDelay;
            this.active = false;
            if (this.mesh) this.mesh.visible = false;
          }
        } else if (this.collapseState === 'collapsed') {
          this.collapseTimer -= dt;
          if (this.collapseTimer <= 0) {
            this.collapseState = 'solid';
            this.active = true;
            this.pos.copy(this.basePos);
            if (this.mesh) {
              this.mesh.visible = true;
              if (this.mesh.material && this.mesh.material.emissive) {
                this.mesh.material.emissive.setHex(0x000000);
                this.mesh.material.emissiveIntensity = 0;
              }
            }
          }
        }
      }

      if (this.mesh) {
        this.mesh.position.copy(this.pos);
        this.mesh.quaternion.copy(this.quat);
      }
    }
  }

  class HazardObstacle {
    constructor(def) {
      this.kind = def.kind; // 'sweeper' | 'pendulum' | 'bumper'
      this.origin = new THREE.Vector3(def.x || 0, def.y || 0, def.z || 0);
      this.length = def.length || 7;
      this.radius = def.radius || 0.55;
      this.speed = def.speed || 2.0;
      this.phase = def.phase || 0;
      this.maxAngle = def.maxAngle || 0.95; // pendulum swing amplitude
      this.axis = def.axis || 'z'; // pendulum swing plane
      this.knockPower = def.knockPower || 15;
      this.bounceY = def.bounceY || 7.5;
      this.moveAmp = def.moveAmp ? new THREE.Vector3(def.moveAmp[0], def.moveAmp[1], def.moveAmp[2]) : null;
      this.color = def.color || 0xec4899;

      // Geyser & Magma Ball parameters
      this.period = def.period || 4.6;
      this.warnDuration = def.warnDuration || 1.1;
      this.eruptDuration = def.eruptDuration || 1.4;
      this.height = def.height || 10.5;
      this.geyserState = 'idle'; // 'idle' | 'warning' | 'erupting'

      this.targetPos = def.targetPos
        ? new THREE.Vector3(def.targetPos[0], def.targetPos[1], def.targetPos[2])
        : this.origin.clone();
      this.apexHeight = def.apexHeight || 13;
      this.active = true;
      this.shadowMesh = null;

      this.angle = 0;
      this.angVel = 0;
      this.headPos = this.origin.clone();
      this.segA = new THREE.Vector3();
      this.segB = new THREE.Vector3();
      this.mesh = null;
    }

    update(simTime) {
      if (this.kind === 'bumper') {
        if (this.moveAmp) {
          const s = Math.sin(simTime * this.speed + this.phase);
          this.headPos.set(
            this.origin.x + this.moveAmp.x * s,
            this.origin.y + this.moveAmp.y * s,
            this.origin.z + this.moveAmp.z * s
          );
        } else {
          this.headPos.copy(this.origin);
        }
        if (this.kind === 'collapse') {
        if (this.collapseState === 'cracking') {
          this.collapseTimer -= dt;
          this.pos.set(
            this.basePos.x + Math.sin(simTime * 55) * 0.14,
            this.basePos.y - 0.06,
            this.basePos.z + Math.cos(simTime * 48) * 0.1
          );
          if (this.mesh && this.mesh.material && this.mesh.material.emissive) {
            this.mesh.material.emissive.setHex(0xea580c);
            this.mesh.material.emissiveIntensity = 0.55 + Math.sin(simTime * 30) * 0.3;
          }
          if (this.collapseTimer <= 0) {
            this.collapseState = 'collapsed';
            this.collapseTimer = this.respawnDelay;
            this.active = false;
            if (this.mesh) this.mesh.visible = false;
          }
        } else if (this.collapseState === 'collapsed') {
          this.collapseTimer -= dt;
          if (this.collapseTimer <= 0) {
            this.collapseState = 'solid';
            this.active = true;
            this.pos.copy(this.basePos);
            if (this.mesh) {
              this.mesh.visible = true;
              if (this.mesh.material && this.mesh.material.emissive) {
                this.mesh.material.emissive.setHex(0x000000);
                this.mesh.material.emissiveIntensity = 0;
              }
            }
          }
        }
      }

      if (this.mesh) {
          this.mesh.position.copy(this.headPos);
          this.mesh.rotation.y = simTime * 1.4 + this.phase;
        }
      } else if (this.kind === 'sweeper') {
        this.angle = simTime * this.speed + this.phase;
        this.angVel = this.speed;
        const dx = Math.cos(this.angle) * (this.length * 0.5);
        const dz = Math.sin(this.angle) * (this.length * 0.5);
        this.segA.set(this.origin.x - dx, this.origin.y, this.origin.z - dz);
        this.segB.set(this.origin.x + dx, this.origin.y, this.origin.z + dz);
        if (this.kind === 'collapse') {
        if (this.collapseState === 'cracking') {
          this.collapseTimer -= dt;
          this.pos.set(
            this.basePos.x + Math.sin(simTime * 55) * 0.14,
            this.basePos.y - 0.06,
            this.basePos.z + Math.cos(simTime * 48) * 0.1
          );
          if (this.mesh && this.mesh.material && this.mesh.material.emissive) {
            this.mesh.material.emissive.setHex(0xea580c);
            this.mesh.material.emissiveIntensity = 0.55 + Math.sin(simTime * 30) * 0.3;
          }
          if (this.collapseTimer <= 0) {
            this.collapseState = 'collapsed';
            this.collapseTimer = this.respawnDelay;
            this.active = false;
            if (this.mesh) this.mesh.visible = false;
          }
        } else if (this.collapseState === 'collapsed') {
          this.collapseTimer -= dt;
          if (this.collapseTimer <= 0) {
            this.collapseState = 'solid';
            this.active = true;
            this.pos.copy(this.basePos);
            if (this.mesh) {
              this.mesh.visible = true;
              if (this.mesh.material && this.mesh.material.emissive) {
                this.mesh.material.emissive.setHex(0x000000);
                this.mesh.material.emissiveIntensity = 0;
              }
            }
          }
        }
      }

      if (this.mesh) {
          this.mesh.rotation.y = -this.angle;
        }
      } else if (this.kind === 'pendulum') {
        const t = simTime * this.speed + this.phase;
        this.angle = Math.sin(t) * this.maxAngle;
        this.angVel = Math.cos(t) * this.maxAngle * this.speed;
        if (this.axis === 'z') {
          this.headPos.set(
            this.origin.x + Math.sin(this.angle) * this.length,
            this.origin.y - Math.cos(this.angle) * this.length,
            this.origin.z
          );
          if (this.mesh) this.mesh.rotation.z = this.angle;
        } else {
          this.headPos.set(
            this.origin.x,
            this.origin.y - Math.cos(this.angle) * this.length,
            this.origin.z + Math.sin(this.angle) * this.length
          );
          if (this.mesh) this.mesh.rotation.x = -this.angle;
        }
      } else if (this.kind === 'geyser') {
        const cyc = ((simTime + this.phase) % this.period + this.period) % this.period;
        const warnStart = this.period - this.warnDuration - this.eruptDuration;
        const eruptStart = this.period - this.eruptDuration;
        if (cyc >= eruptStart) {
          this.geyserState = 'erupting';
        } else if (cyc >= warnStart) {
          this.geyserState = 'warning';
        } else {
          this.geyserState = 'idle';
        }
        if (this.mesh) {
          const ring = this.mesh.userData.ring;
          const pillar = this.mesh.userData.pillar;
          if (ring) {
            if (this.geyserState === 'warning') {
              const pulse = 1 + Math.sin(simTime * 28) * 0.18;
              ring.scale.set(pulse, pulse, 1);
              ring.material.color.setHex(0xfacc15);
              ring.material.emissiveIntensity = 0.85;
            } else if (this.geyserState === 'erupting') {
              ring.scale.set(1.25, 1.25, 1);
              ring.material.color.setHex(0xf97316);
              ring.material.emissiveIntensity = 1.0;
            } else {
              ring.scale.set(1, 1, 1);
              ring.material.color.setHex(0x9a3412);
              ring.material.emissiveIntensity = 0.25;
            }
          }
          if (pillar) {
            if (this.geyserState === 'erupting') {
              pillar.visible = true;
              const grow = Math.min(1, (cyc - eruptStart) / 0.18);
              pillar.scale.set(1 + Math.sin(simTime * 35) * 0.08, grow, 1 + Math.cos(simTime * 35) * 0.08);
              pillar.position.y = (this.height * grow) * 0.5;
            } else {
              pillar.visible = false;
            }
          }
        }
      } else if (this.kind === 'magma_ball') {
        const cyc = ((simTime + this.phase) % this.period + this.period) % this.period;
        const u = cyc / this.period;
        const flightShare = 0.68;
        if (u <= flightShare) {
          const t = u / flightShare;
          this.active = true;
          const x = lerp(this.origin.x, this.targetPos.x, t);
          const z = lerp(this.origin.z, this.targetPos.z, t);
          const y = lerp(this.origin.y, this.targetPos.y, t) + 4 * this.apexHeight * t * (1 - t);
          this.headPos.set(x, y, z);
          if (this.mesh) {
            this.mesh.visible = true;
            this.mesh.position.copy(this.headPos);
            this.mesh.rotation.x += 0.08;
            this.mesh.rotation.y += 0.06;
          }
          if (this.shadowMesh) {
            this.shadowMesh.visible = true;
            const s = 0.35 + t * 0.85;
            this.shadowMesh.scale.set(s, s, 1);
            this.shadowMesh.material.opacity = 0.25 + t * 0.55;
          }
        } else {
          this.active = false;
          if (this.mesh) this.mesh.visible = false;
          if (this.shadowMesh) this.shadowMesh.visible = false;
        }
      }
    }
  }

  function closestPointOnSegment(p, a, b, out) {
    TEMP_V1.subVectors(b, a);
    const lenSq = TEMP_V1.lengthSq();
    if (lenSq < 1e-6) {
      return out.copy(a);
    }
    TEMP_V2.subVectors(p, a);
    const t = clamp(TEMP_V2.dot(TEMP_V1) / lenSq, 0, 1);
    return out.copy(a).addScaledVector(TEMP_V1, t);
  }

  class RacerPhysics {
    constructor(stats) {
      this.radius = 0.85;
      this.pos = new THREE.Vector3();
      this.prevPos = new THREE.Vector3();
      this.vel = new THREE.Vector3();
      this.yaw = 0; // 0 faces -Z
      this.angularYaw = 0;

      this.stats = Object.assign(
        {
          topSpeed: 22,
          accel: 34,
          turnRate: 2.8,
          jumpVel: 12.6,
          boostMult: 1.38,
          boostDrain: 30,
        },
        stats || {}
      );

      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.groundNormal = new THREE.Vector3(0, 1, 0);
      this.groundPlatform = null;
      this.surface = 'normal';

      this.boostEnergy = 100;
      this.isBoosting = false;
      this.isDrifting = false;
      this.airHopAvailable = true;
      this.wheeliePitch = 0;
      this.visualRoll = 0;
      this.airFlipAngle = 0;
      this.airTime = 0;
      this.squash = 1;
      this.squashVel = 0;

      this.tumbleTimer = 0;
      this.knockCooldown = 0;
      this.boostPadTimer = 0;

      this.checkpointPos = new THREE.Vector3(0, 1, 0);
      this.checkpointYaw = 0;
      this.checkpointIndex = 0;
      this.respawnTimer = 0;
      this.gadget = null; // 'shock' | 'rocket' | null
      this.finished = false;
      this.finishTime = 0;

      // Callback hooks
      this.onEvent = null;
    }

    setStats(stats) {
      Object.assign(this.stats, stats);
    }

    resetTo(pos, yaw) {
      this.pos.copy(pos);
      this.prevPos.copy(pos);
      this.vel.set(0, 0, 0);
      this.yaw = yaw || 0;
      this.angularYaw = 0;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.tumbleTimer = 0;
      this.knockCooldown = 0;
      this.boostPadTimer = 0;
      this.wheeliePitch = 0;
      this.visualRoll = 0;
      this.airFlipAngle = 0;
      this.airTime = 0;
      this.squash = 1;
      this.squashVel = 0;
      this.boostEnergy = 100;
      this.respawnTimer = 0;
    }

    requestJump() {
      this.jumpBufferTimer = 0.14;
    }

    step(dt, input, platforms, hazards, fallLimitY) {
      this.prevPos.copy(this.pos);

      if (this.knockCooldown > 0) this.knockCooldown -= dt;
      if (this.boostPadTimer > 0) this.boostPadTimer -= dt;
      if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;

      if (this.tumbleTimer > 0) {
        this.tumbleTimer -= dt;
      }

      // Respawn sequence if fallen
      if (this.respawnTimer > 0) {
        this.respawnTimer -= dt;
        if (this.respawnTimer <= 0) {
          this.resetTo(this.checkpointPos, this.checkpointYaw);
          if (this.onEvent) this.onEvent('respawn');
        }
        return;
      }

      const wasGrounded = this.grounded;
      const preLandingVy = this.vel.y;

      // 1. Apply platform carry from previous frame if standing on moving/rotating platform
      if (this.grounded && this.groundPlatform) {
        const gp = this.groundPlatform;
        if (gp.kind === 'moving') {
          this.pos.addScaledVector(gp.vel, dt);
        } else if (gp.kind === 'turntable') {
          const deltaAngle = gp.spinSpeed * dt;
          const relX = this.pos.x - gp.pos.x;
          const relZ = this.pos.z - gp.pos.z;
          const cosA = Math.cos(deltaAngle);
          const sinA = Math.sin(deltaAngle);
          this.pos.x = gp.pos.x + relX * cosA - relZ * sinA;
          this.pos.z = gp.pos.z + relX * sinA + relZ * cosA;
          this.yaw -= deltaAngle;
        } else if (gp.kind === 'seesaw') {
          // Apply torque proportional to racer offset on seesaw
          TEMP_V1.subVectors(this.pos, gp.pos).applyQuaternion(gp.invQuat);
          if (gp.seesawAxis === 'z') {
            gp.seesawTorque += clamp(-TEMP_V1.x * 1.45, -6, 6);
          } else {
            gp.seesawTorque += clamp(TEMP_V1.z * 1.45, -6, 6);
          }
        } else if (gp.kind === 'collapse') {
          gp.triggerCollapse();
        }
      }

      // 2. Steering & Throttle
      const steerInput = clamp(input.steer || 0, -1, 1);
      const throttleInput = clamp(input.throttle || 0, -1, 1);
      const canControl = this.tumbleTimer <= 0 && !this.finished;

      const forwardX = -Math.sin(this.yaw);
      const forwardZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      const forwardSpeed = this.vel.x * forwardX + this.vel.z * forwardZ;
      const lateralSpeed = this.vel.x * rightX + this.vel.z * rightZ;

      // Boost / Wheelie logic
      const wantsBoost = canControl && input.boost && this.boostEnergy > 1;
      if (wantsBoost) {
        this.isBoosting = true;
        this.boostEnergy = Math.max(0, this.boostEnergy - this.stats.boostDrain * dt);
      } else {
        this.isBoosting = false;
        const regenRate = this.grounded ? 7.5 : 3;
        this.boostEnergy = Math.min(100, this.boostEnergy + regenRate * dt);
      }

      if (canControl) {
        const turnFactor = this.grounded ? 1.0 : 0.62;
        const speedTurnAssist = Math.abs(forwardSpeed) < 2 ? 0.85 : 1.0;
        const targetYawRate = -steerInput * this.stats.turnRate * turnFactor * speedTurnAssist;
        this.angularYaw = lerp(this.angularYaw, targetYawRate, Math.min(1, dt * 14));
        this.yaw += this.angularYaw * dt;
      } else {
        this.angularYaw = lerp(this.angularYaw, 0, Math.min(1, dt * 6));
      }

      // Recompute basis after yaw update
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);

      let curFwd = this.vel.x * fx + this.vel.z * fz;
      let curLat = this.vel.x * rx + this.vel.z * rz;

      // Surface modifiers
      let maxSpd = this.stats.topSpeed;
      let accel = this.stats.accel;
      let latGrip = this.grounded ? 10.5 : 1.8;
      let rollDrag = this.grounded ? 2.4 : 0.35;

      if (this.grounded) {
        if (this.surface === 'ice') {
          latGrip = 1.6;
          rollDrag = 0.45;
          maxSpd *= 1.15;
        } else if (this.surface === 'mud') {
          maxSpd *= 0.56;
          accel *= 0.65;
          rollDrag = 6.2;
        } else if (this.surface === 'lava') {
          maxSpd *= 0.36;
          accel *= 0.45;
          rollDrag = 8.5;
        }
      }

      if (this.isBoosting || this.boostPadTimer > 0) {
        maxSpd *= this.boostPadTimer > 0 ? 1.48 : this.stats.boostMult;
        accel *= 1.55;
      }

      if (canControl) {
        if (this.grounded) {
          const drive = this.isBoosting && throttleInput >= 0 ? Math.max(throttleInput, 0.95) : throttleInput;
          if (Math.abs(drive) > 0.02) {
            const targetSpd = drive > 0 ? maxSpd * drive : maxSpd * 0.48 * drive;
            const rate = drive > 0 && curFwd < targetSpd ? accel : accel * 1.15;
            curFwd = lerp(curFwd, targetSpd, Math.min(1, (rate * dt) / Math.max(8, maxSpd)));
          } else {
            curFwd = lerp(curFwd, 0, Math.min(1, rollDrag * dt));
          }
          // Subtle downhill boost when rolling on steep descent
          if (this.groundNormal.y < 0.96) {
            const slopePush = (this.groundNormal.x * fx + this.groundNormal.z * fz) * 18;
            curFwd += slopePush * dt;
          }
        } else {
          // Air forward/backward nudge
          curFwd += throttleInput * 10.5 * dt;
          curFwd = clamp(curFwd, -maxSpd * 0.6, maxSpd * 1.35);
        }
      } else {
        curFwd = lerp(curFwd, 0, Math.min(1, dt * 1.4));
      }

      // Apply lateral tire grip (drifting builds a touch of boost!)
      this.isDrifting = this.grounded && Math.abs(curLat) > 3.2;
      if (this.isDrifting && this.surface !== 'ice') {
        this.boostEnergy = Math.min(100, this.boostEnergy + 12 * dt);
      }
      curLat = lerp(curLat, 0, Math.min(1, latGrip * dt));

      this.vel.x = fx * curFwd + rx * curLat;
      this.vel.z = fz * curFwd + rz * curLat;

      // Gravity
      this.vel.y -= 28.5 * dt;
      if (this.vel.y < -42) this.vel.y = -42;

      // Wind zones
      for (let i = 0; i < platforms.length; i++) {
        const p = platforms[i];
        if (p.kind !== 'wind' || !p.windForce) continue;
        TEMP_LOCAL.copy(this.pos).sub(p.pos).applyQuaternion(p.invQuat);
        if (
          Math.abs(TEMP_LOCAL.x) <= p.half.x &&
          Math.abs(TEMP_LOCAL.y) <= p.half.y + 1.2 &&
          Math.abs(TEMP_LOCAL.z) <= p.half.z
        ) {
          this.vel.addScaledVector(p.windForce, dt);
        }
      }

      // Coyote & Buffered Jump + Mid-Air Bunny Hop
      if (this.grounded) {
        this.coyoteTimer = 0.13;
        this.airHopAvailable = true;
      } else if (this.coyoteTimer > 0) {
        this.coyoteTimer -= dt;
      }

      if (this.jumpBufferTimer > 0 && canControl) {
        if (this.coyoteTimer > 0) {
          const jumpPower = this.stats.jumpVel * (this.isBoosting ? 1.08 : 1.0);
          this.vel.y = Math.max(this.vel.y, jumpPower);
          this.grounded = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.squash = 1.24;
          if (this.onEvent) this.onEvent('jump');
        } else if (this.airHopAvailable && this.airTime > 0.12 && this.boostEnergy >= 18) {
          this.vel.y = Math.max(this.vel.y, this.stats.jumpVel * 0.74);
          this.boostEnergy -= 18;
          this.airHopAvailable = false;
          this.jumpBufferTimer = 0;
          this.squash = 1.2;
          if (this.onEvent) this.onEvent('airhop');
        }
      }

      // 3. Integrate & Resolve Platform Collisions
      this.pos.addScaledVector(this.vel, dt);

      this.grounded = false;
      this.groundPlatform = null;
      this.surface = 'normal';

      const sphereCenter = TEMP_V3.set(this.pos.x, this.pos.y + this.radius, this.pos.z);
      let bestGroundNormalY = 0;

      for (let i = 0; i < platforms.length; i++) {
        const p = platforms[i];
        if (p.kind === 'wind' || !p.active) continue;

        // Broadphase sphere check
        const maxExtent = p.half.length() + this.radius + 0.5;
        if (sphereCenter.distanceToSquared(p.pos) > maxExtent * maxExtent) continue;

        TEMP_LOCAL.copy(sphereCenter).sub(p.pos).applyQuaternion(p.invQuat);

        TEMP_CLOSEST.set(
          clamp(TEMP_LOCAL.x, -p.half.x, p.half.x),
          clamp(TEMP_LOCAL.y, -p.half.y, p.half.y),
          clamp(TEMP_LOCAL.z, -p.half.z, p.half.z)
        );

        TEMP_DELTA.subVectors(TEMP_LOCAL, TEMP_CLOSEST);
        const distSq = TEMP_DELTA.lengthSq();

        if (distSq >= this.radius * this.radius) continue;

        let localNormal = TEMP_V1;
        let penetration = 0;

        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          localNormal.copy(TEMP_DELTA).divideScalar(dist);
          penetration = this.radius - dist;
        } else {
          // Center inside OBB: push out nearest face
          const dx = p.half.x - Math.abs(TEMP_LOCAL.x);
          const dy = p.half.y - Math.abs(TEMP_LOCAL.y);
          const dz = p.half.z - Math.abs(TEMP_LOCAL.z);
          if (dy <= dx && dy <= dz) {
            localNormal.set(0, TEMP_LOCAL.y >= 0 ? 1 : -1, 0);
            penetration = dy + this.radius;
          } else if (dx <= dz) {
            localNormal.set(TEMP_LOCAL.x >= 0 ? 1 : -1, 0, 0);
            penetration = dx + this.radius;
          } else {
            localNormal.set(0, 0, TEMP_LOCAL.z >= 0 ? 1 : -1);
            penetration = dz + this.radius;
          }
        }

        const worldNormal = TEMP_V2.copy(localNormal).applyQuaternion(p.quat).normalize();

        // Seam-snag prevention: ignore tiny lateral edge hits near top surface when moving smoothly
        const isTopEdge = TEMP_LOCAL.y > p.half.y - 0.35 && worldNormal.y > 0.15;
        if (worldNormal.y > 0.46) {
          // Ground surface contact
          sphereCenter.addScaledVector(worldNormal, penetration);
          const vn = this.vel.dot(worldNormal);
          if (vn < 0) {
            this.vel.addScaledVector(worldNormal, -vn);
          }

          if (worldNormal.y >= bestGroundNormalY) {
            bestGroundNormalY = worldNormal.y;
            this.grounded = true;
            this.groundNormal.copy(worldNormal);
            this.groundPlatform = p;
            this.surface = p.surface;
          }
        } else if (!isTopEdge) {
          // Wall or underside hit
          sphereCenter.addScaledVector(worldNormal, penetration);
          const vn = this.vel.dot(worldNormal);
          if (vn < 0) {
            // Slight bounce off walls
            this.vel.addScaledVector(worldNormal, -vn * 1.18);
          }
        }
      }

      this.pos.set(sphereCenter.x, sphereCenter.y - this.radius, sphereCenter.z);

      // Surface triggers upon grounding
      if (this.grounded && this.groundPlatform) {
        if (this.surface === 'lava') {
          if (this.knockCooldown <= 0) {
            this.vel.y = Math.max(this.vel.y, 10.5);
            this.vel.x *= 0.55;
            this.vel.z *= 0.55;
            this.grounded = false;
            this.squash = 1.26;
            this.knockCooldown = 0.55;
            if (this.onEvent) this.onEvent('lava');
          }
        } else if (this.surface === 'conveyor') {
          const pushDir = TEMP_V1.set(0, 0, -1).applyQuaternion(this.groundPlatform.quat);
          pushDir.y = 0;
          if (pushDir.lengthSq() > 0.01) {
            pushDir.normalize();
            this.pos.addScaledVector(pushDir, this.groundPlatform.conveyorSpeed * dt);
          }
        } else if (this.surface === 'bounce') {
          this.vel.y = Math.max(this.vel.y, this.groundPlatform.bounceVel);
          this.grounded = false;
          this.coyoteTimer = 0;
          this.squash = 1.32;
          if (this.onEvent) this.onEvent('bounce');
        } else if (this.surface === 'boost') {
          if (this.boostPadTimer <= 0.1) {
            this.boostEnergy = Math.min(100, this.boostEnergy + 30);
            if (this.onEvent) this.onEvent('boostpad');
          }
          this.boostPadTimer = 0.75;
          const pushDir = TEMP_V1.set(0, 0, -1).applyQuaternion(this.groundPlatform.quat);
          pushDir.y = 0;
          if (pushDir.lengthSq() > 0.01) {
            pushDir.normalize();
            const currentAlong = this.vel.x * pushDir.x + this.vel.z * pushDir.z;
            if (currentAlong < this.groundPlatform.boostForce) {
              this.vel.x = lerp(this.vel.x, pushDir.x * this.groundPlatform.boostForce, 0.55);
              this.vel.z = lerp(this.vel.z, pushDir.z * this.groundPlatform.boostForce, 0.55);
            }
          }
        }
      }

      // Landing detection & air stunt reward
      if (!wasGrounded && this.grounded && preLandingVy < -5) {
        const impact = Math.min(1, Math.abs(preLandingVy) / 22);
        this.squash = Math.max(0.7, 1 - impact * 0.28);
        if (this.airTime > 0.55 && Math.abs(this.airFlipAngle) > 2.2) {
          this.boostEnergy = Math.min(100, this.boostEnergy + 28);
          this.boostPadTimer = Math.max(this.boostPadTimer, 0.45);
          if (this.onEvent) this.onEvent('stunt');
        } else if (this.onEvent) {
          this.onEvent('land', impact);
        }
      }

      if (this.grounded) {
        this.airTime = 0;
        this.airFlipAngle = lerp(this.airFlipAngle, 0, Math.min(1, dt * 16));
      } else {
        this.airTime += dt;
        if (this.isBoosting && canControl) {
          this.airFlipAngle += 6.2 * dt;
        }
      }

      // 4. Hazard Collisions (Sweepers & Pendulums)
      if (this.knockCooldown <= 0) {
        for (let i = 0; i < hazards.length; i++) {
          const h = hazards[i];
          if (h.kind === 'sweeper') {
            closestPointOnSegment(sphereCenter, h.segA, h.segB, TEMP_CLOSEST);
            const hitRad = this.radius + h.radius;
            if (sphereCenter.distanceToSquared(TEMP_CLOSEST) < hitRad * hitRad) {
              TEMP_DELTA.subVectors(sphereCenter, TEMP_CLOSEST);
              TEMP_DELTA.y = 0;
              if (TEMP_DELTA.lengthSq() < 1e-4) TEMP_DELTA.set(1, 0, 0);
              TEMP_DELTA.normalize();

              this.vel.x = TEMP_DELTA.x * h.knockPower;
              this.vel.z = TEMP_DELTA.z * h.knockPower;
              this.vel.y = Math.max(this.vel.y, 9.5);
              this.grounded = false;
              this.tumbleTimer = 0.65;
              this.knockCooldown = 0.6;
              if (this.onEvent) this.onEvent('hit');
              break;
            }
          } else if (h.kind === 'pendulum') {
            const hitRad = this.radius + h.radius;
            if (sphereCenter.distanceToSquared(h.headPos) < hitRad * hitRad) {
              TEMP_DELTA.subVectors(sphereCenter, h.headPos).normalize();
              this.vel.x = TEMP_DELTA.x * h.knockPower + (h.axis === 'z' ? h.angVel * 3.5 : 0);
              this.vel.z = TEMP_DELTA.z * h.knockPower + (h.axis === 'x' ? -h.angVel * 3.5 : 0);
              this.vel.y = Math.max(this.vel.y, 10.5);
              this.grounded = false;
              this.tumbleTimer = 0.72;
              this.knockCooldown = 0.65;
              if (this.onEvent) this.onEvent('hit');
              break;
            }
          } else if (h.kind === 'bumper') {
            const hitRad = this.radius + h.radius;
            if (sphereCenter.distanceToSquared(h.headPos) < hitRad * hitRad) {
              TEMP_DELTA.subVectors(sphereCenter, h.headPos);
              TEMP_DELTA.y = 0;
              if (TEMP_DELTA.lengthSq() < 1e-4) TEMP_DELTA.set(1, 0, 0);
              TEMP_DELTA.normalize();

              const pushOut = hitRad - Math.sqrt(Math.max(1e-5, sphereCenter.distanceToSquared(h.headPos)));
              this.pos.x += TEMP_DELTA.x * pushOut;
              this.pos.z += TEMP_DELTA.z * pushOut;
              this.vel.x = TEMP_DELTA.x * h.knockPower;
              this.vel.z = TEMP_DELTA.z * h.knockPower;
              this.vel.y = Math.max(this.vel.y, h.bounceY || 7.5);
              this.grounded = false;
              this.squash = 1.28;
              this.knockCooldown = 0.25;
              if (this.onEvent) this.onEvent('bumper');
              break;
            }
          } else if (h.kind === 'geyser' && h.geyserState === 'erupting') {
            const dx = sphereCenter.x - h.origin.x;
            const dz = sphereCenter.z - h.origin.z;
            const hitRad = this.radius + h.radius;
            if (
              dx * dx + dz * dz < hitRad * hitRad &&
              this.pos.y >= h.origin.y - 0.8 &&
              this.pos.y <= h.origin.y + h.height
            ) {
              this.vel.y = Math.max(this.vel.y, h.knockPower);
              this.grounded = false;
              this.tumbleTimer = 0.32;
              this.knockCooldown = 0.55;
              if (this.onEvent) this.onEvent('lava');
              break;
            }
          } else if (h.kind === 'magma_ball' && h.active) {
            const hitRad = this.radius + h.radius;
            if (sphereCenter.distanceToSquared(h.headPos) < hitRad * hitRad) {
              TEMP_DELTA.subVectors(sphereCenter, h.headPos);
              TEMP_DELTA.y = 0;
              if (TEMP_DELTA.lengthSq() < 1e-4) TEMP_DELTA.set(1, 0, 0);
              TEMP_DELTA.normalize();
              this.vel.x = TEMP_DELTA.x * h.knockPower;
              this.vel.z = TEMP_DELTA.z * h.knockPower;
              this.vel.y = Math.max(this.vel.y, 10.5);
              this.grounded = false;
              this.tumbleTimer = 0.55;
              this.knockCooldown = 0.6;
              if (this.onEvent) this.onEvent('hit');
              break;
            }
          }
        }
      }

      // 5. Visual squash spring & wheelie/roll smoothing
      const squashAccel = (1 - this.squash) * 140 - this.squashVel * 14;
      this.squashVel += squashAccel * dt;
      this.squash = clamp(this.squash + this.squashVel * dt, 0.65, 1.38);

      const targetWheelie = this.isBoosting && this.grounded ? 0.34 : this.grounded ? clamp(curFwd / 65, -0.08, 0.14) : 0.18;
      this.wheeliePitch = lerp(this.wheeliePitch, targetWheelie, Math.min(1, dt * 10));

      const targetRoll = clamp(steerInput * 0.22 * clamp(Math.abs(curFwd) / 14, 0.2, 1), -0.24, 0.24);
      this.visualRoll = lerp(this.visualRoll, targetRoll, Math.min(1, dt * 10));

      // 6. Fall-off detection
      if (this.pos.y < fallLimitY) {
        this.respawnTimer = 0.55;
        if (this.onEvent) this.onEvent('fall');
      }
    }

    applyImpulse(dirX, dirY, dirZ) {
      this.vel.x += dirX;
      this.vel.y = Math.max(this.vel.y, dirY);
      this.vel.z += dirZ;
      this.grounded = false;
      this.tumbleTimer = 0.55;
      this.knockCooldown = 0.4;
    }
  }

  FourWheel.physics = {
    DynamicPlatform,
    HazardObstacle,
    RacerPhysics,
    clamp,
    lerp,
    shortestAngleDiff,
  };
})(window);
