(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  class CanvasRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cameraX = 0;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.particles = [];
      this.floatingTexts = [];
      this.time = 0;
      this.viewW = 1040;
      this.viewH = EX.ARENA_HEIGHT;

      this._resize();
      window.addEventListener('resize', () => this._resize());
    }

    _resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(640, Math.floor(rect.width));
      const h = Math.max(420, Math.floor(rect.height));

      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.displayW = w;
      this.displayH = h;
    }

    resetVisuals() {
      this.particles = [];
      this.floatingTexts = [];
      this.cameraX = 0;
      this.shakeTimer = 0;
    }

    triggerShake(duration = 0.2, intensity = 6) {
      this.shakeTimer = Math.max(this.shakeTimer, duration);
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }

    spawnBurst(x, y, color, count = 22) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          size: 3 + Math.random() * 5,
          color,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1.0
        });
      }
    }

    spawnConfetti(x, y) {
      const colors = ['#38bdf8', '#ff5722', '#facc15', '#c084fc', '#34d399', '#ffffff'];
      for (let i = 0; i < 65; i++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = 90 + Math.random() * 280;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 60,
          size: 4 + Math.random() * 6,
          color: colors[i % colors.length],
          life: 1.0 + Math.random() * 0.8,
          maxLife: 1.8
        });
      }
    }

    addFloatingText(x, y, text, color = '#ffffff') {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.15,
        maxLife: 1.15
      });
    }

    updateEffects(dt) {
      this.time += dt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.25, dt);
        p.vy *= Math.pow(0.25, dt);
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 36 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    render(engine, dt) {
      this.updateEffects(dt);
      const ctx = this.ctx;
      const w = this.displayW;
      const h = this.displayH;

      // Scale vertical arena height to fit canvas cleanly while preserving aspect
      const minimapBarH = 38;
      const playableH = h - minimapBarH;
      const scale = playableH / engine.arenaHeight;
      const visibleWorldW = w / scale;

      // Smooth camera tracking slightly ahead of human player
      const human = engine.getHuman();
      if (human) {
        const desiredCamX = Math.max(
          0,
          Math.min(engine.worldWidth - visibleWorldW, human.x - visibleWorldW * 0.3)
        );
        this.cameraX += (desiredCamX - this.cameraX) * Math.min(1, dt * 6.5);
      }

      // Clear background (deep obsidian matching Elemento X Logo)
      ctx.fillStyle = '#090d14';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, playableH);
      ctx.clip();

      let shakeX = 0;
      let shakeY = 0;
      if (this.shakeTimer > 0) {
        shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
        shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
      }

      ctx.scale(scale, scale);
      ctx.translate(-this.cameraX + shakeX, shakeY);

      this._drawHexBackground(ctx, this.cameraX, visibleWorldW, engine.arenaHeight);
      this._drawArenaWalls(ctx, engine, this.cameraX, visibleWorldW);

      for (const stage of engine.stages) {
        if (stage.endX < this.cameraX - 100 || stage.startX > this.cameraX + visibleWorldW + 100) {
          continue;
        }
        this._drawStage(ctx, engine, stage);
      }

      // Draw racers sorted by y for clean 2.5D overlap
      const sortedRacers = engine.racers.slice().sort((a, b) => a.y - b.y);
      const leaderId = this._findLeaderId(engine);
      for (const racer of sortedRacers) {
        if (racer.qualified) continue;
        this._drawRacer(ctx, racer, racer.id === leaderId);
      }

      // Draw particles and floating text
      this._drawParticles(ctx);
      this._drawFloatingTexts(ctx);

      ctx.restore();

      // Draw bottom minimap progress bar
      this._drawMinimap(ctx, engine, w, h, minimapBarH);
    }

    _findLeaderId(engine) {
      let best = null;
      let bestScore = -1;
      for (const r of engine.racers) {
        if (r.qualified) continue;
        const score = r.stageIndex * 10000 + r.x;
        if (score > bestScore) {
          bestScore = score;
          best = r.id;
        }
      }
      return best;
    }

    _drawHexBackground(ctx, camX, visW, arenaH) {
      const r = 30;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      const startCol = Math.floor((camX - 60) / dx);
      const endCol = Math.ceil((camX + visW + 60) / dx);
      const rows = Math.ceil(arenaH / dy) + 1;

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.065)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();

      for (let col = startCol; col <= endCol; col++) {
        const cx = col * dx;
        const offsetY = (col % 2 !== 0) ? dy / 2 : 0;
        for (let row = 0; row <= rows; row++) {
          const cy = row * dy + offsetY;
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const px = cx + r * Math.cos(ang);
            const py = cy + r * Math.sin(ang);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
      }
      ctx.stroke();
    }

    _drawArenaWalls(ctx, engine, camX, visW) {
      const m = engine.wallMargin;
      const h = engine.arenaHeight;

      // Top and bottom neon rails
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(camX - 40, 0, visW + 80, m);
      ctx.fillRect(camX - 40, h - m, visW + 80, m);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(camX - 40, m);
      ctx.lineTo(camX + visW + 40, m);
      ctx.moveTo(camX - 40, h - m);
      ctx.lineTo(camX + visW + 40, h - m);
      ctx.stroke();
    }

    _drawStage(ctx, engine, stage) {
      const m = engine.wallMargin;
      const h = engine.arenaHeight;
      const elem = stage.problem.element;

      // Checkpoint safe strip
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(stage.startX, m, 115, h - m * 2);

      // Subtle elemental glow line at stage entrance
      ctx.fillStyle = elem.color;
      ctx.globalAlpha = 0.2;
      ctx.fillRect(stage.startX, m, 8, h - m * 2);
      ctx.globalAlpha = 1;

      // Stage number watermark on floor
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`TRAMO ${stage.index + 1}`, stage.startX + 58, m + 34);
      ctx.restore();

      // Stage end barrier line (you must pass through portal!)
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(stage.endX - 6, m);
      ctx.lineTo(stage.endX - 6, h - m);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw obstacles
      for (const obs of stage.obstacles) {
        this._drawObstacle(ctx, obs);
      }

      // Draw faint ghost rings at previous/next portal bays for spatial clarity
      const bayX = stage.startX + stage.bayOffsets[stage.bayIndex];

      // Relocation flash banner
      if (stage.relocationFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, stage.relocationFlash);
        ctx.fillStyle = '#facc15';
        ctx.font = '800 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ ¡3/3! PORTAL MOVIDO ADELANTE →', bayX - 85, m + 26);
        ctx.restore();
      }

      // Draw Bay Quota Header (shows 3-slot urgency WITHOUT spoiling which portal is right!)
      this._drawBayQuotaHeader(ctx, engine, stage, bayX, m);

      // Draw the 4 portals in the active bay
      for (const portal of stage.portals) {
        this._drawPortal(ctx, portal, stage);
      }
    }

    _drawBayQuotaHeader(ctx, engine, stage, bayX, marginTop) {
      ctx.save();
      const boxW = stage.isFinalPortalStage ? 186 : 164;
      const boxH = 30;
      const bx = bayX - boxW / 2;
      const by = marginTop - boxH - 6;

      ctx.fillStyle = stage.isFinalPortalStage ? 'rgba(120, 53, 15, 0.92)' : 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = stage.isFinalPortalStage ? '#facc15' : stage.problem.element.color;
      ctx.lineWidth = 2;
      this._roundRect(ctx, bx, by, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (stage.isFinalPortalStage) {
        ctx.fillStyle = '#fde047';
        ctx.fillText('👑 CORONA — 1.º EN ACERTAR', bayX, by + boxH / 2);
      } else if (stage.isPractice) {
        ctx.fillStyle = stage.problem.element.color;
        ctx.fillText(`⏱️ PRÁCTICA · ${stage.index + 1}/${engine.stages.length}`, bayX, by + boxH / 2);
      } else {
        ctx.fillStyle = '#e2e8f0';
        const pips = [];
        for (let i = 0; i < stage.maxEntries; i++) {
          pips.push(i < stage.portalEntries ? '●' : '○');
        }
        ctx.fillText(`CUPO: ${pips.join(' ')} (${stage.portalEntries}/${stage.maxEntries})`, bayX, by + boxH / 2);
      }
      ctx.restore();
    }

    _drawPortal(ctx, portal, stage) {
      const elem = stage.problem.element;
      const pulse = 1 + Math.sin(portal.pulsePhase) * 0.06;
      const r = portal.radius * pulse;

      ctx.save();
      ctx.translate(portal.x, portal.y);

      const isWrongFlashing = portal.wrongFlash > 0;
      const ringColor = isWrongFlashing
        ? '#ef4444'
        : stage.isFinalPortalStage
          ? '#facc15'
          : elem.color;

      // Outer glowing aura
      const grad = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 1.45);
      grad.addColorStop(0, isWrongFlashing ? 'rgba(239, 68, 68, 0.55)' : elem.glow);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed vortex ring
      ctx.save();
      ctx.rotate(this.time * 1.8 + portal.index);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Solid inner core for high number legibility
      ctx.fillStyle = isWrongFlashing ? '#450a0a' : '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Answer number
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(portal.value), 0, 1);

      ctx.restore();
    }

    _drawObstacle(ctx, obs) {
      ctx.save();

      if (obs.type === 'boost') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 2;
        this._roundRect(ctx, obs.x, obs.y, obs.w, obs.h, 10);
        ctx.fill();
        ctx.stroke();

        // Animated chevrons
        const shift = (this.time * 48) % 24;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        for (let cx = obs.x + 14 + shift * 0.5; cx < obs.x + obs.w - 14; cx += 22) {
          ctx.beginPath();
          ctx.moveTo(cx - 7, obs.y + obs.h * 0.28);
          ctx.lineTo(cx + 5, obs.y + obs.h * 0.5);
          ctx.lineTo(cx - 7, obs.y + obs.h * 0.72);
          ctx.stroke();
        }
      } else if (obs.type === 'slime') {
        // Bubbling magenta Fall Guys slime pit
        ctx.fillStyle = '#db2777';
        this._roundRect(ctx, obs.x, obs.y, obs.w, obs.h, 14);
        ctx.fill();

        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Bubbles
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        for (let i = 0; i < 4; i++) {
          const bx = obs.x + 18 + ((i * 23) % Math.max(20, obs.w - 30));
          const by = obs.y + 22 + ((i * 41) % Math.max(20, obs.h - 40));
          const br = 4 + Math.sin(this.time * 4 + i * 2) * 2.5;
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(1.5, br), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = '800 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SLIME', obs.x + obs.w / 2, obs.y + obs.h / 2 + 4);
      } else if (obs.type === 'bumper') {
        const x = obs.x - obs.w / 2;
        const y = obs.y - obs.h / 2;
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#fed7aa';
        ctx.lineWidth = 2.5;
        this._roundRect(ctx, x, y, obs.w, obs.h, 8);
        ctx.fill();
        ctx.stroke();

        // Warning stripes
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        for (let sy = y + 10; sy < y + obs.h - 12; sy += 20) {
          ctx.fillRect(x + 4, sy, obs.w - 8, 8);
        }
      } else if (obs.type === 'sweeper') {
        const cos = Math.cos(obs.angle);
        const sin = Math.sin(obs.angle);
        const x1 = obs.cx - cos * obs.length;
        const y1 = obs.cy - sin * obs.length;
        const x2 = obs.cx + cos * obs.length;
        const y2 = obs.cy + sin * obs.length;

        // Beam shadow
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.lineWidth = obs.thickness + 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1 + 5);
        ctx.lineTo(x2, y2 + 5);
        ctx.stroke();

        // Neon spinning beam
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = obs.thickness;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 14]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Center hub
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(obs.cx, obs.cy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    _drawRacer(ctx, r, isLeader) {
      ctx.save();
      const jumpLift = r.z * 0.58;
      const jumpScale = 1 + r.z * 0.004;
      const speedMag = Math.hypot(r.vx || 0, r.vy || 0);
      const runBounce = r.z === 0 && speedMag > 20 ? Math.abs(Math.sin(r.walkCycle)) * 2.6 : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(
        r.x,
        r.y + 13,
        15 * Math.max(0.55, 1 - r.z * 0.0045),
        7.5 * Math.max(0.55, 1 - r.z * 0.0045),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Ground golden highlight ring for human player
      if (r.isHuman) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(
          r.x,
          r.y + 11,
          20 + Math.sin(this.time * 6) * 1.6,
          10 + Math.sin(this.time * 6) * 0.8,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      ctx.translate(r.x, r.y - jumpLift - runBounce);
      ctx.scale(jumpScale, jumpScale);

      // Subtle dynamic tilt in movement direction
      const tilt = Math.max(-0.18, Math.min(0.18, (r.vx || 0) * 0.00055));
      ctx.rotate(tilt);

      // Invulnerability blink
      if (r.invulnTimer > 0 && Math.floor(this.time * 16) % 2 === 0) {
        ctx.globalAlpha = 0.6;
      }

      const skin = r.skin || {
        archetype: 'ninja',
        bodyColor: r.bodyColor,
        trimColor: '#facc15',
        bellyColor: r.bellyColor,
        accentColor: r.accentColor || '#38bdf8',
        visorColor: r.bellyColor,
        eyeColor: '#0f172a',
        bootColor: '#0f172a'
      };

      CanvasRenderer.drawCharacterShape(ctx, skin, {
        walkCycle: r.walkCycle,
        facingX: r.facingX,
        facingY: r.facingY,
        isJumping: r.z > 6,
        isHuman: r.isHuman,
        cosmetics: r.cosmetics || null,
        time: this.time
      });

      ctx.restore();

      // Un-tilted labels (Leader crown + Human tag)
      ctx.save();
      ctx.translate(r.x, r.y - jumpLift - runBounce);
      if (isLeader) {
        ctx.font = '14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👑', 0, -29);
      }
      if (r.isHuman) {
        ctx.fillStyle = '#facc15';
        ctx.font = '900 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(7, 11, 18, 0.9)';
        ctx.lineWidth = 3;
        const tagY = isLeader ? -43 : -28;
        ctx.strokeText('TÚ', 0, tagY);
        ctx.fillText('TÚ', 0, tagY);
      }
      ctx.restore();
    }

    static drawCharacterShape(ctx, skin, opts = {}) {
      const walk = opts.walkCycle || 0;
      const fx = opts.facingX !== undefined ? opts.facingX : 1;
      const fy = opts.facingY !== undefined ? opts.facingY : 0;
      const isJumping = Boolean(opts.isJumping);
      const isHuman = Boolean(opts.isHuman);
      const time = opts.time || 0;
      const cosmetics = opts.cosmetics || {};
      const swing = opts.swingProgress || 0;

      const stride = isJumping ? 0 : Math.sin(walk) * 4.5;
      const armSwing = isJumping ? -0.95 : Math.sin(walk) * 0.45;
      const faceDir = fx >= -0.05 ? 1 : -1;

      const roundRectPath = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      // 0a. Back Aura effects (Spark / Arcane)
      if (cosmetics.aura === 'aura_spark') {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const ang = time * 4.2 + (Math.PI / 2) * i;
          const sx = Math.cos(ang) * 21;
          const sy = Math.sin(ang) * 16 - 2;
          ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#38bdf8';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (cosmetics.aura === 'aura_frost') {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -2, 22, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const ang = time * 2.5 + (Math.PI / 3) * i;
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 22, -2 + Math.sin(ang) * 22, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (cosmetics.aura === 'aura_music') {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const ang = time * 2.6 + (Math.PI / 2) * i;
          const sx = Math.cos(ang) * 23;
          const sy = Math.sin(ang) * 16 - 4;
          ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#38bdf8';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('♪', sx, sy);
        }
        ctx.restore();
      } else if (cosmetics.aura === 'aura_arcane') {
        ctx.save();
        ctx.rotate(time * 2.2);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.78)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, -2, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 0b. Forged Cape / Backpack (drawn behind body)
      if (cosmetics.cape === 'cape_backpack') {
        const backX = -faceDir * 11;
        ctx.save();
        ctx.fillStyle = '#0ea5e9';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        roundRectPath(backX - 6, -9, 12, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(backX - 4, -2, 8, 5);
        ctx.restore();
      } else if (cosmetics.cape) {
        const tailDir = -faceDir;
        const flutter = Math.sin(time * 9 + walk) * 3.5;
        const capePal =
          cosmetics.cape === 'cape_flame'
            ? { main: '#ea580c', edge: '#fde047' }
            : cosmetics.cape === 'cape_royal'
              ? { main: '#7e22ce', edge: '#facc15' }
              : cosmetics.cape === 'cape_emerald'
                ? { main: '#16a34a', edge: '#fde047' }
                : { main: '#0284c7', edge: '#7dd3fc' };
        ctx.save();
        ctx.fillStyle = capePal.main;
        ctx.strokeStyle = capePal.edge;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tailDir * 6, -6);
        ctx.quadraticCurveTo(tailDir * 19, 0 + flutter * 0.5, tailDir * 24, 12 + flutter);
        ctx.lineTo(tailDir * 11, 14 + flutter * 0.4);
        ctx.lineTo(tailDir * 4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 1. Trailing ninja ribbons (drawn behind body)
      if (skin.archetype === 'ninja') {
        const tailDir = -faceDir;
        const wave1 = Math.sin(time * 11 + walk) * 3.5;
        const wave2 = Math.cos(time * 9 + walk) * 3.0;
        ctx.strokeStyle = skin.trimColor;
        ctx.lineWidth = 3.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailDir * 8, -11);
        ctx.quadraticCurveTo(tailDir * 17, -13 + wave1, tailDir * 24, -8 + wave1);
        ctx.moveTo(tailDir * 8, -9);
        ctx.quadraticCurveTo(tailDir * 15, -6 + wave2, tailDir * 21, -2 + wave2);
        ctx.stroke();
      }

      // 2. Animated boots / legs (modular footStyle)
      const isCustom = skin.id === 'custom';
      const footStyle = cosmetics.shoes === 'shoes_skates'
        ? 'wheels'
        : cosmetics.shoes === 'shoes_sneakers'
          ? 'sneakers'
          : (skin.footStyle || 'boots');
      const footColor = cosmetics.shoes === 'shoes_skates'
        ? '#facc15'
        : cosmetics.shoes === 'shoes_sneakers'
          ? '#ef4444'
          : (skin.footColor || skin.bootColor || '#0f172a');
      ctx.fillStyle = footColor;
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 1.4;
      const leftLegY = isJumping ? 9 : 11 + Math.max(0, stride * 0.5);
      const rightLegY = isJumping ? 9 : 11 + Math.max(0, -stride * 0.5);

      const drawFoot = (fxPos, fyPos) => {
        if (footStyle === 'sneakers') {
          roundRectPath(fxPos - 1, fyPos - 2, 9, 6.5, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(fxPos - 1, fyPos + 2.2, 9, 2.2);
          ctx.fillStyle = footColor;
        } else if (footStyle === 'claws') {
          ctx.beginPath();
          ctx.moveTo(fxPos, fyPos - 2);
          ctx.lineTo(fxPos + 7, fyPos - 2);
          ctx.lineTo(fxPos + 9, fyPos + 4.5);
          ctx.lineTo(fxPos + 5, fyPos + 2.5);
          ctx.lineTo(fxPos + 3.5, fyPos + 5);
          ctx.lineTo(fxPos + 1.5, fyPos + 2.5);
          ctx.lineTo(fxPos - 1.5, fyPos + 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (footStyle === 'stomp') {
          ctx.fillRect(fxPos - 1.2, fyPos - 3, 9.4, 8.2);
          ctx.strokeRect(fxPos - 1.2, fyPos - 3, 9.4, 8.2);
        } else if (footStyle === 'hooves') {
          ctx.beginPath();
          ctx.moveTo(fxPos, fyPos - 3);
          ctx.lineTo(fxPos + 7, fyPos - 3);
          ctx.lineTo(fxPos + 8, fyPos + 4.5);
          ctx.lineTo(fxPos + 4.2, fyPos + 4.5);
          ctx.lineTo(fxPos + 3.5, fyPos + 1.2);
          ctx.lineTo(fxPos + 2.8, fyPos + 4.5);
          ctx.lineTo(fxPos - 1, fyPos + 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (footStyle === 'flippers') {
          ctx.beginPath();
          ctx.ellipse(fxPos + 4.2, fyPos + 2.2, 7.2, 3.0, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (footStyle === 'springs') {
          ctx.strokeStyle = footColor;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(fxPos + 1, fyPos - 2);
          ctx.lineTo(fxPos + 6, fyPos);
          ctx.lineTo(fxPos + 1, fyPos + 2);
          ctx.lineTo(fxPos + 6, fyPos + 4);
          ctx.stroke();
          ctx.fillRect(fxPos - 0.5, fyPos + 3.8, 8.5, 2.2);
          ctx.strokeStyle = 'rgba(0,0,0,0.65)';
          ctx.lineWidth = 1.4;
        } else if (footStyle === 'wheels') {
          ctx.beginPath();
          ctx.arc(fxPos + 3.5, fyPos + 2, 4.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.arc(fxPos + 3.5, fyPos + 2, 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = footColor;
        } else {
          roundRectPath(fxPos, fyPos - 3, 7, 7.5, 3.5);
          ctx.fill();
          ctx.stroke();
        }
      };
      drawFoot(-9 + stride * 0.4, leftLegY);
      drawFoot(2 - stride * 0.4, rightLegY);

      // 3. Animated arms (unified bean silhouette with 4 fingers!)
      const outlineColor = isCustom && skin.outlineColor ? skin.outlineColor : (isHuman ? '#ffffff' : '#0f172a');
      const outlineWidth = isCustom && skin.outlineWidth ? Number(skin.outlineWidth) : (isHuman ? 2.4 : 2.1);
      const armColor = isCustom ? (skin.handColor || skin.bodyColor) : (skin.archetype === 'parrot' ? skin.trimColor : skin.bodyColor);
      const handStyle = cosmetics.gloves ? 'gloves' : (skin.handStyle || 'normal');
      const gloveColorOverride = cosmetics.gloves === 'gloves_cyber'
        ? '#22d3ee'
        : cosmetics.gloves === 'gloves_sport'
          ? '#ef4444'
          : null;
      ctx.fillStyle = armColor;
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = Math.max(1.2, outlineWidth * 0.72);

      const drawArm = (tx, rot) => {
        ctx.save();
        ctx.translate(tx, -1);
        ctx.rotate(rot);
        if (handStyle === 'block') {
          ctx.fillRect(-3.6, -2, 7.2, 12);
          ctx.strokeRect(-3.6, -2, 7.2, 12);
        } else {
          roundRectPath(-3.5, -2, 7, 11.5, 3.5);
          ctx.fill();
          ctx.stroke();
          if (handStyle === 'bean4') {
            // 4 short bean fingers at tip
            ctx.fillStyle = armColor;
            [-2.4, -0.8, 0.8, 2.4].forEach((fxF, idxF) => {
              const fyF = idxF === 0 || idxF === 3 ? 9.5 : 10.6;
              ctx.beginPath();
              ctx.ellipse(fxF, fyF, 1.05, 1.65, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            });
          } else if (handStyle === 'mittens') {
            ctx.beginPath();
            ctx.arc(0, 9.4, 4.4, 0, Math.PI * 2);
            ctx.arc(3.0, 7.6, 1.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (handStyle === 'paws') {
            ctx.beginPath();
            ctx.arc(0, 9.5, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.65)';
            ctx.beginPath();
            ctx.arc(0, 9.8, 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = armColor;
          } else if (handStyle === 'rings') {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-3.8, 5.2, 7.6, 2.4);
            ctx.strokeRect(-3.8, 5.2, 7.6, 2.4);
            ctx.fillStyle = armColor;
          } else if (handStyle === 'gloves') {
            ctx.fillStyle = gloveColorOverride || skin.handColor || '#f8fafc';
            ctx.beginPath();
            ctx.arc(0, 9.5, 4.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = armColor;
          } else if (handStyle === 'claws') {
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-2, 9); ctx.lineTo(-3, 13.5);
            ctx.moveTo(0, 9.5); ctx.lineTo(0, 14.2);
            ctx.moveTo(2, 9); ctx.lineTo(3, 13.5);
            ctx.stroke();
            ctx.strokeStyle = outlineColor;
            ctx.lineWidth = Math.max(1.2, outlineWidth * 0.72);
          }
        }
        ctx.restore();
      };
      drawArm(-12, isJumping ? -0.9 : 0.35 + armSwing);
      drawArm(12, isJumping ? 0.9 : -0.35 - armSwing);

      // 4. Bean / Capsule torso + Piernas (lower) + Torso (upper) shapes clipped to silhouette
      ctx.fillStyle = skin.bodyColor;
      roundRectPath(-12.5, -17, 25, 29, 12.5);
      ctx.fill();

      const torsoStyle = isCustom ? (skin.torsoStyle || 'classic') : 'classic';
      const legsStyle = isCustom ? (skin.legsStyle || 'classic') : 'classic';
      const legsColor = isCustom ? (skin.legsColor || skin.trimColor || '#1e293b') : (skin.trimColor || '#1e293b');
      const torsoAccent = isCustom ? (skin.torsoAccentColor || '#facc15') : (skin.trimColor || '#facc15');

      ctx.save();
      roundRectPath(-12.5, -17, 25, 29, 12.5);
      ctx.clip();

      // 4a. Piernas / Tren inferior (lower half of silhouette)
      if (legsStyle !== 'classic') {
        ctx.fillStyle = legsColor;
        if (legsStyle === 'shorts') {
          ctx.fillRect(-13, 1, 26, 12);
          ctx.strokeStyle = outlineColor;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(0, 12);
          ctx.stroke();
        } else if (legsStyle === 'belt') {
          ctx.fillRect(-13, 2.2, 26, 4.4);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-3.2, 1.6, 6.4, 5.6);
        } else if (legsStyle === 'stripes') {
          ctx.fillRect(-13, 1, 26, 12);
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fillRect(-11.5, 1, 2.5, 12);
          ctx.fillRect(9, 1, 2.5, 12);
        } else if (legsStyle === 'skirt') {
          ctx.beginPath();
          ctx.moveTo(-12.5, 0);
          ctx.lineTo(12.5, 0);
          ctx.lineTo(14.5, 13);
          ctx.lineTo(-14.5, 13);
          ctx.closePath();
          ctx.fill();
        } else if (legsStyle === 'armor') {
          ctx.fillRect(-13, 1, 26, 12);
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(-10, 2.5, 20, 4.5);
          ctx.strokeRect(-8, 7.2, 16, 4);
        } else if (legsStyle === 'overalls') {
          ctx.fillRect(-13, 1, 26, 12);
          ctx.fillRect(-7.5, -6, 3.2, 9);
          ctx.fillRect(4.3, -6, 3.2, 9);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(-5.9, 1.8, 1.3, 0, Math.PI * 2);
          ctx.arc(5.9, 1.8, 1.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (legsStyle === 'spots') {
          ctx.fillRect(-13, 1, 26, 12);
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          [[-6, 4.5], [1, 7.5], [7, 4]].forEach(([dx, dy]) => {
            ctx.beginPath();
            ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (legsStyle === 'check') {
          for (let rx = -12; rx < 12; rx += 6) {
            for (let ry = 1; ry < 13; ry += 6) {
              ctx.fillStyle = ((rx + ry) / 6) % 2 === 0 ? legsColor : 'rgba(255,255,255,0.65)';
              ctx.fillRect(rx, ry, 6, 6);
            }
          }
        }
      }

      // 4b. Torso / Tren superior patterns & basic shapes
      if (torsoStyle !== 'classic') {
        ctx.fillStyle = torsoAccent;
        if (torsoStyle === 'stripe_v') {
          ctx.fillRect(-3.6, -18, 7.2, 20);
        } else if (torsoStyle === 'stripe_h') {
          ctx.fillRect(-14, -12, 28, 3.6);
          ctx.fillRect(-14, -3, 28, 3.6);
        } else if (torsoStyle === 'chevron') {
          ctx.beginPath();
          ctx.moveTo(-12.5, -14);
          ctx.lineTo(0, -1);
          ctx.lineTo(12.5, -14);
          ctx.lineTo(12.5, -9);
          ctx.lineTo(0, 3.5);
          ctx.lineTo(-12.5, -9);
          ctx.closePath();
          ctx.fill();
        } else if (torsoStyle === 'armor') {
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          roundRectPath(-9.5, -14, 19, 14, 5);
          ctx.fill();
          ctx.strokeStyle = torsoAccent;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else if (torsoStyle === 'vest') {
          ctx.fillRect(-12.5, -14, 6.5, 16);
          ctx.fillRect(6, -14, 6.5, 16);
        } else if (torsoStyle === 'cape_collar') {
          ctx.beginPath();
          ctx.moveTo(-13, -15);
          ctx.quadraticCurveTo(0, -2, 13, -15);
          ctx.lineTo(13, -17);
          ctx.lineTo(-13, -17);
          ctx.closePath();
          ctx.fill();
        } else if (torsoStyle === 'star') {
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const sr = i % 2 === 0 ? 5.2 : 2.3;
            const sa = (Math.PI / 5) * i - Math.PI / 2;
            const sx = Math.cos(sa) * sr;
            const sy = -1.5 + Math.sin(sa) * sr;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
          ctx.fill();
        } else if (torsoStyle === 'heart') {
          ctx.beginPath();
          ctx.moveTo(0, 2.5);
          ctx.bezierCurveTo(-5.8, -1.5, -5.5, -5.2, 0, -2.5);
          ctx.bezierCurveTo(5.5, -5.2, 5.8, -1.5, 0, 2.5);
          ctx.closePath();
          ctx.fill();
        } else if (torsoStyle === 'bolt') {
          ctx.beginPath();
          ctx.moveTo(1.5, -6);
          ctx.lineTo(-3.5, -0.5);
          ctx.lineTo(0, -0.5);
          ctx.lineTo(-1.2, 4.2);
          ctx.lineTo(4.0, -1.5);
          ctx.lineTo(0.4, -1.5);
          ctx.closePath();
          ctx.fill();
        } else if (torsoStyle === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -5);
          ctx.lineTo(4.5, -0.5);
          ctx.lineTo(0, 4);
          ctx.lineTo(-4.5, -0.5);
          ctx.closePath();
          ctx.fill();
        } else if (torsoStyle === 'dots') {
          [[-7, -12], [7, -12], [-7, -2], [7, -2], [0, -14]].forEach(([dx, dy]) => {
            ctx.beginPath();
            ctx.arc(dx, dy, 2.3, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      }
      ctx.restore();

      // Draw silhouette outline on top of body + patterns
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = outlineWidth;
      roundRectPath(-12.5, -17, 25, 29, 12.5);
      ctx.stroke();

      // Subtle specular highlight on top-left of capsule
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.ellipse(-4.5, -11, 5, 3, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // 5. Belt only for non-custom preset skins
      if (!isCustom) {
        ctx.fillStyle = skin.trimColor;
        ctx.fillRect(-11.5, 2.5, 23, 4.2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-3, 2, 6, 5.2);
      }

      // 6. Faceplate / Rostro (driven by rostroStyle when custom)
      const faceX = fx * 3.6;
      const faceY = -6 + fy * 2.0;
      const rostroStyle = isCustom ? (skin.rostroStyle || 'circle_happy') : '';
      let faceShape = isCustom && skin.faceShape ? skin.faceShape : (skin.archetype === 'cyber' ? 'visor' : 'oval');
      let eyeStyle = skin.eyeStyle || (skin.archetype === 'cyber' ? 'cyber' : 'oval');
      let rostroMouth = isCustom ? (skin.mouthStyle || 'none') : 'none';
      const eyeColor = skin.eyeColor || '#0f172a';

      if (isCustom && rostroStyle) {
        if (rostroStyle.startsWith('circle_')) faceShape = 'circle';
        else if (rostroStyle.startsWith('oval_')) faceShape = 'oval';
        else if (rostroStyle.startsWith('visor_')) faceShape = 'visor';
        else faceShape = 'circle';

        if (rostroStyle === 'circle_happy') { eyeStyle = 'oval'; rostroMouth = 'smile'; }
        else if (rostroStyle === 'circle_fierce') { eyeStyle = 'fierce'; rostroMouth = 'roar'; }
        else if (rostroStyle === 'circle_kawaii') { eyeStyle = 'kawaii'; rostroMouth = 'smile'; }
        else if (rostroStyle === 'circle_wink') { eyeStyle = 'wink'; rostroMouth = 'smile'; }
        else if (rostroStyle === 'circle_surprised') { eyeStyle = 'kawaii'; rostroMouth = 'oh'; }
        else if (rostroStyle === 'oval_serious') { eyeStyle = 'fierce'; rostroMouth = 'serious'; }
        else if (rostroStyle === 'visor_cyber' || rostroStyle === 'visor_neon') { eyeStyle = 'cyber'; rostroMouth = 'none'; }
        else if (rostroStyle === 'mask_hero') { eyeStyle = 'fierce'; rostroMouth = 'smile'; }
        else if (rostroStyle === 'glasses') { eyeStyle = 'dot'; rostroMouth = 'smile'; }
        else { eyeStyle = 'oval'; rostroMouth = 'none'; }
      }

      if (faceShape === 'visor' || eyeStyle === 'cyber' || (!isCustom && skin.archetype === 'cyber')) {
        ctx.fillStyle = skin.visorColor;
        roundRectPath(faceX - 9.5, faceY - 4.2, 19, 8.5, 4);
        ctx.fill();
        ctx.strokeStyle = rostroStyle === 'visor_neon' ? '#22d3ee' : outlineColor;
        ctx.lineWidth = rostroStyle === 'visor_neon' ? 2.0 : 1.4;
        ctx.stroke();
        ctx.fillStyle = rostroStyle === 'visor_neon' ? '#22d3ee' : eyeColor;
        ctx.fillRect(faceX - 6, faceY - 1.5, 4.2, 3);
        ctx.fillRect(faceX + 1.8, faceY - 1.5, 4.2, 3);
      } else {
        ctx.fillStyle = skin.visorColor;
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = Math.max(0.8, outlineWidth * 0.45);
        ctx.beginPath();
        if (faceShape === 'circle') {
          ctx.arc(faceX, faceY, 7.6, 0, Math.PI * 2);
        } else {
          ctx.ellipse(faceX, faceY, 8.6, 5.8, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();

        if (rostroStyle === 'mask_hero') {
          ctx.fillStyle = legsColor;
          roundRectPath(faceX - 7.5, faceY - 3.6, 15, 4.6, 2);
          ctx.fill();
        }

        if (eyeStyle === 'wink') {
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.ellipse(faceX - 3.0, faceY - 0.8, 1.7, 2.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = eyeColor;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(faceX + 1.2, faceY - 0.6);
          ctx.lineTo(faceX + 4.8, faceY - 0.6);
          ctx.stroke();
        } else if (eyeStyle === 'fierce') {
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.moveTo(faceX - 5.2, faceY - 2.2); ctx.lineTo(faceX - 1.2, faceY - 0.5); ctx.lineTo(faceX - 4.8, faceY + 1.6); ctx.closePath();
          ctx.moveTo(faceX + 5.2, faceY - 2.2); ctx.lineTo(faceX + 1.2, faceY - 0.5); ctx.lineTo(faceX + 4.8, faceY + 1.6); ctx.closePath();
          ctx.fill();
        } else if (eyeStyle === 'kawaii') {
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.arc(faceX - 3.2, faceY - 0.5, 2.5, 0, Math.PI * 2);
          ctx.arc(faceX + 3.2, faceY - 0.5, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(faceX - 4, faceY - 1.5, 1.0, 0, Math.PI * 2);
          ctx.arc(faceX + 2.4, faceY - 1.5, 1.0, 0, Math.PI * 2);
          ctx.fill();
        } else if (eyeStyle === 'dot') {
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.arc(faceX - 3.0, faceY - 0.7, 1.5, 0, Math.PI * 2);
          ctx.arc(faceX + 3.0, faceY - 0.7, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.ellipse(faceX - 3.1, faceY - 0.5, 1.8, 2.6, 0, 0, Math.PI * 2);
          ctx.ellipse(faceX + 3.1, faceY - 0.5, 1.8, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(faceX - 3.6, faceY - 1.4, 0.75, 0, Math.PI * 2);
          ctx.arc(faceX + 2.6, faceY - 1.4, 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6b. Modular Mouth
      if (isCustom && skin.mouthStyle && skin.mouthStyle !== 'none') {
        const mc = skin.mouthColor || '#0f172a';
        ctx.save();
        if (skin.mouthStyle === 'smile') {
          ctx.strokeStyle = mc;
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(faceX, faceY + 1.6, 3.0, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        } else if (skin.mouthStyle === 'serious') {
          ctx.strokeStyle = mc;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(faceX - 3.2, faceY + 3.2);
          ctx.lineTo(faceX + 3.2, faceY + 3.2);
          ctx.stroke();
        } else if (skin.mouthStyle === 'roar') {
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.ellipse(faceX, faceY + 3.3, 3.8, 2.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(faceX - 2.4, faceY + 1.2, 1.3, 1.4);
          ctx.fillRect(faceX + 1.1, faceY + 1.2, 1.3, 1.4);
        } else if (skin.mouthStyle === 'beak') {
          ctx.fillStyle = '#fb923c';
          ctx.strokeStyle = '#7c2d12';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(faceX - 3.4, faceY + 1.8);
          ctx.lineTo(faceX + 3.4, faceY + 1.8);
          ctx.lineTo(faceX + faceDir * 2.2, faceY + 6.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (skin.mouthStyle === 'mustache') {
          ctx.fillStyle = mc;
          ctx.beginPath();
          ctx.ellipse(faceX - 2.6, faceY + 2.6, 3.0, 1.5, -0.25, 0, Math.PI * 2);
          ctx.ellipse(faceX + 2.6, faceY + 2.6, 3.0, 1.5, 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else if (skin.mouthStyle === 'mask') {
          ctx.fillStyle = mc;
          roundRectPath(faceX - 8.2, faceY + 0.6, 16.4, 5.6, 2.5);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6c. Modular Eye Accessories
      if (isCustom && skin.eyeItem && skin.eyeItem !== 'none') {
        const ec = skin.eyeItemColor || '#0f172a';
        ctx.save();
        if (skin.eyeItem === 'glasses') {
          ctx.strokeStyle = ec;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(faceX - 3.5, faceY - 0.5, 3.1, 0, Math.PI * 2);
          ctx.moveTo(faceX - 0.4, faceY - 0.5);
          ctx.lineTo(faceX + 0.4, faceY - 0.5);
          ctx.moveTo(faceX + 6.6, faceY - 0.5);
          ctx.arc(faceX + 3.5, faceY - 0.5, 3.1, 0, Math.PI * 2);
          ctx.stroke();
        } else if (skin.eyeItem === 'shades') {
          ctx.fillStyle = ec;
          roundRectPath(faceX - 7.5, faceY - 3, 6.6, 4.4, 1.6);
          ctx.fill();
          roundRectPath(faceX + 0.9, faceY - 3, 6.6, 4.4, 1.6);
          ctx.fill();
          ctx.fillRect(faceX - 1.2, faceY - 1.8, 2.4, 1.4);
        } else if (skin.eyeItem === 'domino') {
          ctx.fillStyle = ec;
          roundRectPath(faceX - 8.5, faceY - 3.2, 17, 5.4, 2.7);
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.ellipse(faceX - 3.2, faceY - 0.5, 1.8, 1.1, 0, 0, Math.PI * 2);
          ctx.ellipse(faceX + 3.2, faceY - 0.5, 1.8, 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (skin.eyeItem === 'patch') {
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(faceX - 9, faceY - 4);
          ctx.lineTo(faceX + 8.5, faceY + 2);
          ctx.stroke();
          ctx.fillStyle = ec;
          ctx.beginPath();
          ctx.arc(faceX + 3.1, faceY - 0.5, 2.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (skin.eyeItem === 'visor_glow') {
          ctx.fillStyle = ec;
          ctx.globalAlpha = 0.65;
          roundRectPath(faceX - 8.5, faceY - 2.6, 17, 4.2, 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }

      // 7. Headgear (modular for custom avatar, archetype-specific for bots)
      if (isCustom) {
        const hi = skin.headItem || 'none';
        const hc = skin.headItemColor || skin.trimColor || '#ef4444';
        if (hi !== 'none') {
          ctx.save();
          if (hi === 'cap') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = 'rgba(0,0,0,0.45)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(0, -12, 11.5, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillRect(faceDir > 0 ? -1 : -13, -13.5, 14, 3.6);
          } else if (hi === 'wizard_hat') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(0, -14.5, 15, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-9, -15); ctx.lineTo(faceDir * 2, -29); ctx.lineTo(9, -15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (hi === 'helmet') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, -10.5, 13, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (hi === 'crown') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(-8, -14); ctx.lineTo(-9, -23); ctx.lineTo(-4, -18);
            ctx.lineTo(0, -25); ctx.lineTo(4, -18); ctx.lineTo(9, -23); ctx.lineTo(8, -14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (hi === 'headband') {
            ctx.fillStyle = hc;
            roundRectPath(-12, -13.5, 24, 3.8, 2);
            ctx.fill();
          } else if (hi === 'horns') {
            ctx.strokeStyle = hc;
            ctx.lineWidth = 3.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-8, -14); ctx.quadraticCurveTo(-17, -18, -14, -27);
            ctx.moveTo(8, -14); ctx.quadraticCurveTo(17, -18, 14, -27);
            ctx.stroke();
          } else if (hi === 'crest') {
            ctx.fillStyle = hc;
            ctx.beginPath();
            ctx.moveTo(-6, -16);
            ctx.quadraticCurveTo(-2, -27, 4, -20);
            ctx.quadraticCurveTo(9, -25, 8, -14);
            ctx.closePath();
            ctx.fill();
          } else if (hi === 'sail') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = 'rgba(0,0,0,0.4)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-10, -14);
            ctx.quadraticCurveTo(-19, -28, -2, -27);
            ctx.quadraticCurveTo(8, -25, 7, -14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (hi === 'frill') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = 'rgba(0,0,0,0.4)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(0, -11, 16.5, Math.PI * 0.95, Math.PI * 0.05);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (hi === 'dome') {
            ctx.fillStyle = hc;
            ctx.strokeStyle = 'rgba(0,0,0,0.45)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(0, -15, 9.5, 6.8, 0, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (hi === 'ears') {
            ctx.fillStyle = hc;
            ctx.beginPath();
            ctx.moveTo(-8, -14); ctx.lineTo(-14, -26); ctx.lineTo(-3, -16); ctx.closePath();
            ctx.moveTo(8, -14); ctx.lineTo(14, -26); ctx.lineTo(3, -16); ctx.closePath();
            ctx.fill();
          } else if (hi === 'spikes') {
            ctx.fillStyle = hc;
            ctx.beginPath();
            ctx.moveTo(-9, -14); ctx.lineTo(-16, -22); ctx.lineTo(-4, -17);
            ctx.lineTo(0, -25); ctx.lineTo(4, -17); ctx.lineTo(16, -22); ctx.lineTo(9, -14);
            ctx.closePath();
            ctx.fill();
          } else if (hi === 'antenna') {
            const sway = Math.sin(time * 8 + walk) * 2.5;
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -16.5); ctx.lineTo(sway, -24.5);
            ctx.stroke();
            ctx.fillStyle = hc;
            ctx.beginPath();
            ctx.arc(sway, -25.5, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 7a. Modular Hand Item (shown on left/back hand when chosen in creator)
        if (skin.handItem && skin.handItem !== 'none') {
          const ic = skin.handItemColor || '#38bdf8';
          ctx.save();
          ctx.translate(-faceDir * 14, 1);
          ctx.rotate(-faceDir * 0.28);
          if (skin.handItem === 'sword') {
            ctx.strokeStyle = ic; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -15); ctx.stroke();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke();
          } else if (skin.handItem === 'pickaxe') {
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -12); ctx.stroke();
            ctx.strokeStyle = ic; ctx.lineWidth = 3.4;
            ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(0, -15, 6, -10); ctx.stroke();
          } else if (skin.handItem === 'wrench') {
            ctx.strokeStyle = ic; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -11); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, -12, 3.5, 0.3, Math.PI * 1.7); ctx.stroke();
          } else if (skin.handItem === 'wand') {
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -11); ctx.stroke();
            ctx.fillStyle = ic;
            ctx.beginPath(); ctx.arc(0, -13, 3.5, 0, Math.PI * 2); ctx.fill();
          } else if (skin.handItem === 'shield') {
            ctx.fillStyle = ic; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-6, -7); ctx.lineTo(6, -7); ctx.lineTo(5, 3); ctx.lineTo(0, 8); ctx.lineTo(-5, 3);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (skin.handItem === 'fireball' || skin.handItem === 'iceball') {
            ctx.fillStyle = ic;
            ctx.shadowColor = ic;
            ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(0, -2, 5.2, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
          }
          ctx.restore();
        }
      } else if (skin.archetype === 'ninja') {
        // Ninja headband + golden V crest
        ctx.fillStyle = skin.trimColor;
        roundRectPath(-12, -13.5, 24, 3.8, 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(faceX - 4, -15.2);
        ctx.lineTo(faceX, -11.6);
        ctx.lineTo(faceX + 4, -15.2);
        ctx.stroke();
      } else if (skin.archetype === 'parrot') {
        // Parrot top feather crest + bright orange beak
        ctx.fillStyle = skin.accentColor;
        ctx.beginPath();
        ctx.moveTo(-4, -16);
        ctx.quadraticCurveTo(0, -24, 5, -18);
        ctx.quadraticCurveTo(8, -22, 6, -15);
        ctx.closePath();
        ctx.fill();

        // Beak
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(faceX - 3.5, faceY + 2.2);
        ctx.lineTo(faceX + 3.5, faceY + 2.2);
        ctx.lineTo(faceX + faceDir * 2.5, faceY + 7.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skin.archetype === 'knight') {
        // Metallic helmet ridge + sweeping plume
        ctx.fillStyle = skin.accentColor;
        ctx.beginPath();
        ctx.moveTo(-2, -17);
        ctx.quadraticCurveTo(-faceDir * 8, -26, -faceDir * 14, -17);
        ctx.quadraticCurveTo(-faceDir * 6, -18, 2, -16.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        roundRectPath(-11.5, -14, 23, 3.2, 1.5);
        ctx.fill();
      } else if (skin.archetype === 'wizard') {
        // Pointed wizard hat with curved brim
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, -14.5, 15, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-9.5, -15);
        ctx.lineTo(faceDir * 2, -29);
        ctx.lineTo(9.5, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skin.archetype === 'cyber') {
        // Bouncing antenna with glowing orb
        const sway = Math.sin(time * 8 + walk) * 2.5;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -16.5);
        ctx.lineTo(sway, -24.5);
        ctx.stroke();
        ctx.fillStyle = skin.accentColor;
        ctx.beginPath();
        ctx.arc(sway, -25.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7b. Forged Hats / Helms (new slot)
      if (cosmetics.hat) {
        ctx.save();
        if (cosmetics.hat === 'hat_bandana') {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-12, -9);
          ctx.quadraticCurveTo(0, -12, 12, -9);
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(-faceDir * 11, -9);
          ctx.lineTo(-faceDir * 19, -12);
          ctx.lineTo(-faceDir * 17, -5);
          ctx.closePath();
          ctx.fill();
        } else if (cosmetics.hat === 'hat_cap') {
          ctx.fillStyle = '#2563eb';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, -14, 11, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillRect(faceDir > 0 ? 0 : -15, -14.5, 15, 3.2);
          ctx.strokeRect(faceDir > 0 ? 0 : -15, -14.5, 15, 3.2);
        } else if (cosmetics.hat === 'hat_headphones') {
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, -9, 13, Math.PI, 0);
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          roundRectPath(-15, -10, 5.5, 9, 2.5); ctx.fill(); ctx.stroke();
          roundRectPath(9.5, -10, 5.5, 9, 2.5); ctx.fill(); ctx.stroke();
        } else if (cosmetics.hat === 'hat_shades') {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.1;
          roundRectPath(faceX - 7.5, faceY - 2.6, 6.5, 4.4, 1.5); ctx.fill(); ctx.stroke();
          roundRectPath(faceX + 1, faceY - 2.6, 6.5, 4.4, 1.5); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(faceX - 1, faceY - 0.8); ctx.lineTo(faceX + 1, faceY - 0.8); ctx.stroke();
        } else if (cosmetics.hat === 'hat_wizard') {
          ctx.fillStyle = '#581c87';
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, -13, 14, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-8, -13);
          ctx.lineTo(2, -30);
          ctx.lineTo(8, -13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, -20, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (cosmetics.hat === 'hat_viking') {
          ctx.fillStyle = '#64748b';
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(0, -10, 11.5, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Horns
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-9, -15);
          ctx.quadraticCurveTo(-17, -18, -14, -26);
          ctx.moveTo(9, -15);
          ctx.quadraticCurveTo(17, -18, 14, -26);
          ctx.stroke();
        } else if (cosmetics.hat === 'hat_halo') {
          const hover = Math.sin(time * 4.5) * 1.8;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(0, -23 + hover, 10, 3.2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 8. Floating Master Crown (forged aura_crown)
      if (cosmetics.aura === 'aura_crown') {
        const hover = Math.sin(time * 5) * 2;
        ctx.save();
        ctx.translate(0, -25 + hover);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-8, 4);
        ctx.lineTo(-9, -4);
        ctx.lineTo(-4, 0);
        ctx.lineTo(0, -6);
        ctx.lineTo(4, 0);
        ctx.lineTo(9, -4);
        ctx.lineTo(8, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 9. Forged Handheld Weapon / Tool (visible in all modes + swing animation in Adventure!)
      if (cosmetics.weapon) {
        ctx.save();
        const handX = faceDir * 13;
        const handY = 2;
        const swingAngle = swing > 0 ? Math.sin(swing * Math.PI) * 1.45 * faceDir : 0;
        ctx.translate(handX, handY);
        ctx.rotate(faceDir * -0.35 + swingAngle);

        if (cosmetics.weapon === 'pick_lava') {
          // Obsidian & Lava Pickaxe
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.strokeStyle = '#ff5722';
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(-8, -11);
          ctx.quadraticCurveTo(0, -17, 8, -11);
          ctx.stroke();
        } else if (cosmetics.weapon === 'hammer_titan') {
          // Prisma Titan Hammer
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.6;
          ctx.fillRect(-8, -19, 16, 9);
          ctx.strokeRect(-8, -19, 16, 9);
        } else if (cosmetics.weapon === 'sword_gold') {
          // Radiant Gold X-Blade
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 4);
          ctx.lineTo(0, -17);
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -16);
          ctx.stroke();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-5, 1);
          ctx.lineTo(5, 1);
          ctx.stroke();
        } else if (cosmetics.weapon === 'staff_arcane') {
          // Arcane Crystal Staff
          ctx.strokeStyle = '#6b21a8';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 7);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.fillStyle = '#e879f9';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, -16, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }
    }

    _drawFloatingTexts(ctx) {
      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(9, 13, 20, 0.9)';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    _drawMinimap(ctx, engine, w, h, barH) {
      const y0 = h - barH;
      ctx.fillStyle = '#070b12';
      ctx.fillRect(0, y0, w, barH);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.lineTo(w, y0);
      ctx.stroke();

      const padX = 28;
      const trackW = w - padX * 2;
      const trackY = y0 + barH / 2;

      // Track line
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(padX, trackY);
      ctx.lineTo(padX + trackW, trackY);
      ctx.stroke();

      // Stage ticks
      const totalLen = engine.stages.length * engine.stageLength;
      for (let i = 0; i <= engine.stages.length; i++) {
        const tx = padX + (trackW * i) / engine.stages.length;
        ctx.fillStyle = i === engine.stages.length ? '#facc15' : '#475569';
        ctx.beginPath();
        ctx.arc(tx, trackY, i === engine.stages.length ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Racer dots
      for (const r of engine.racers) {
        const prog = r.qualified ? 1 : Math.min(1, r.x / totalLen);
        const rx = padX + trackW * prog;
        ctx.fillStyle = r.isHuman ? '#facc15' : r.bodyColor;
        ctx.beginPath();
        ctx.arc(rx, trackY, r.isHuman ? 7 : 4, 0, Math.PI * 2);
        ctx.fill();
        if (r.isHuman) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  EX.CanvasRenderer = CanvasRenderer;
})(window);
