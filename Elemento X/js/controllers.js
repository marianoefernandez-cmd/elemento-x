(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  class HumanController {
    constructor() {
      this.keys = {};
      this.jumpQueued = false;
      this.touchMove = { dx: 0, dy: 0 };

      this._onKeyDown = (e) => {
        const code = e.code;
        if (
          code === 'ArrowUp' ||
          code === 'ArrowDown' ||
          code === 'ArrowLeft' ||
          code === 'ArrowRight' ||
          code === 'Space'
        ) {
          if (document.activeElement && document.activeElement.tagName !== 'BUTTON') {
            e.preventDefault();
          }
        }
        if ((code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') && !this.keys[code]) {
          this.jumpQueued = true;
        }
        this.keys[code] = true;
      };

      this._onKeyUp = (e) => {
        this.keys[e.code] = false;
      };

      this._onBlur = () => {
        this.keys = {};
        this.jumpQueued = false;
      };

      window.addEventListener('keydown', this._onKeyDown, { passive: false });
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', this._onBlur);
    }

    triggerTouchJump() {
      this.jumpQueued = true;
    }

    setTouchVector(dx, dy) {
      this.touchMove.dx = dx;
      this.touchMove.dy = dy;
    }

    getInput() {
      let dx = this.touchMove.dx;
      let dy = this.touchMove.dy;

      if (this.keys['ArrowRight'] || this.keys['KeyD']) dx += 1;
      if (this.keys['ArrowLeft'] || this.keys['KeyA']) dx -= 1;
      if (this.keys['ArrowDown'] || this.keys['KeyS']) dy += 1;
      if (this.keys['ArrowUp'] || this.keys['KeyW']) dy -= 1;

      const jump = this.jumpQueued;
      this.jumpQueued = false;
      return { dx, dy, jump };
    }

    destroy() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
    }
  }

  class BotController {
    getInputs(engine, dt) {
      const inputs = {};
      for (const racer of engine.racers) {
        if (racer.isHuman || racer.qualified) continue;
        inputs[racer.id] = this._computeBotInput(engine, racer, dt);
      }
      return inputs;
    }

    _computeBotInput(engine, bot, dt) {
      const stage = engine.stages[bot.stageIndex];
      if (!stage) return { dx: 0, dy: 0, jump: false };

      const profile = bot.botProfile;
      if (profile.thinkTimer > 0) {
        profile.thinkTimer -= dt;
      }

      // Select target portal once thinkTimer completes or if none selected
      if (profile.currentTargetPortalIdx === null && profile.thinkTimer <= 0) {
        const correctIdx = stage.portals.findIndex((p) => p.isCorrect);
        if (Math.random() < profile.accuracy) {
          profile.currentTargetPortalIdx = correctIdx;
        } else {
          const wrongIndices = stage.portals
            .map((p, idx) => (p.isCorrect ? -1 : idx))
            .filter((idx) => idx >= 0);
          profile.currentTargetPortalIdx =
            wrongIndices[Math.floor(Math.random() * wrongIndices.length)] ?? correctIdx;
        }
      }

      const targetPortal =
        profile.currentTargetPortalIdx !== null
          ? stage.portals[profile.currentTargetPortalIdx]
          : stage.portals[1];

      let targetX = targetPortal ? targetPortal.x : stage.endX - 80;
      let targetY = targetPortal ? targetPortal.y : engine.arenaHeight / 2;

      // Respect minimum cognitive window on human's active stage!
      if (targetPortal && targetPortal.isCorrect && !engine.canBotEnterCorrectPortal(stage)) {
        const distToPortal = Math.hypot(targetPortal.x - bot.x, targetPortal.y - bot.y);
        if (distToPortal < 130) {
          profile.hesitateAngle += dt * 2.6;
          targetX = targetPortal.x - 105 + Math.cos(profile.hesitateAngle) * 28;
          targetY = targetPortal.y + Math.sin(profile.hesitateAngle) * 58;
        }
      }

      let dx = targetX - bot.x;
      let dy = targetY - bot.y;
      const dist = Math.hypot(dx, dy) || 1;
      dx /= dist;
      dy /= dist;

      let jump = false;

      // Simple obstacle avoidance & jumping
      for (const obs of stage.obstacles) {
        if (obs.type === 'slime') {
          const aheadX = bot.x + 48;
          if (
            aheadX > obs.x - 10 &&
            bot.x < obs.x + obs.w + 10 &&
            bot.y > obs.y - 16 &&
            bot.y < obs.y + obs.h + 16
          ) {
            if (obs.w <= 95 && bot.jumpCooldown <= 0) {
              jump = true;
            } else {
              // Steer around wide slime pit
              const centerSlimeY = obs.y + obs.h / 2;
              dy += bot.y < centerSlimeY ? -1.4 : 1.4;
            }
          }
        } else if (obs.type === 'bumper') {
          const gapX = obs.x - bot.x;
          if (gapX > -20 && gapX < 85 && Math.abs(bot.y - obs.y) < obs.h / 2 + 28) {
            dy += bot.y < obs.y ? -1.35 : 1.35;
          }
        } else if (obs.type === 'sweeper') {
          const dHub = Math.hypot(bot.x - obs.cx, bot.y - obs.cy);
          if (dHub < obs.length + 25 && bot.jumpCooldown <= 0 && Math.random() < 0.08) {
            jump = true;
          }
        }
      }

      return { dx, dy, jump };
    }
  }

  EX.HumanController = HumanController;
  EX.BotController = BotController;
})(window);
