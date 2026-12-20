(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  const WORLD_W = 860;
  const WORLD_H = 500;
  const ISLAND_PAD_X = 46;
  const ISLAND_PAD_Y = 38;
  const STRIKE_RANGE = 155;

  const ZONES = {
    ciudad: {
      id: 'ciudad',
      name: 'Ciudad de Nexus',
      subtitle: 'Isla Segura · Forja accesorios, revisa misiones y elige tu zona elemental',
      isSafe: true,
      opKey: null,
      waterBg: '#060c18',
      islandBg: '#101d33',
      gridColor: 'rgba(56, 189, 248, 0.09)',
      borderColor: '#38bdf8',
      portals: [
        { to: 'pradera', label: '+ Pradera', color: '#38bdf8', x: WORLD_W / 2, y: 66, spawnX: WORLD_W / 2, spawnY: WORLD_H - 108 },
        { to: 'volcan', label: '− Volcán', color: '#ff5722', x: WORLD_W / 2, y: WORLD_H - 66, spawnX: WORLD_W / 2, spawnY: 108 },
        { to: 'torre', label: '× Torre', color: '#facc15', x: WORLD_W - 76, y: WORLD_H / 2, spawnX: 124, spawnY: WORLD_H / 2 },
        { to: 'mazmorra', label: '÷ Mazmorra', color: '#c084fc', x: 76, y: WORLD_H / 2, spawnX: WORLD_W - 124, spawnY: WORLD_H / 2 }
      ],
      npcs: [
        { id: 'fountain', name: 'Fuente (+HP)', icon: '💠', x: WORLD_W / 2, y: WORLD_H / 2, color: '#38bdf8', action: 'heal' }
      ],
      obstacles: []
    },

    pradera: {
      id: 'pradera',
      name: 'Pradera de la Suma (+)',
      subtitle: 'Carga cada cristal hasta su meta exacta antes de que acabe la cuenta regresiva',
      isSafe: false,
      opKey: '+',
      waterBg: '#041218',
      islandBg: '#0a252e',
      gridColor: 'rgba(56, 189, 248, 0.11)',
      borderColor: '#38bdf8',
      portals: [
        { to: 'ciudad', label: '🏠 Nexus', color: '#38bdf8', x: WORLD_W / 2, y: WORLD_H - 64, spawnX: WORLD_W / 2, spawnY: 112 }
      ],
      npcs: [],
      obstacles: [
        { x: 295, y: 195, w: 62, h: 42, label: '🪨' },
        { x: 505, y: 265, w: 62, h: 42, label: '🪨' },
        { x: 395, y: 318, w: 72, h: 30, label: '🪵' }
      ]
    },

    volcan: {
      id: 'volcan',
      name: 'Volcán de la Resta (−)',
      subtitle: 'Lleva cada roca y guardián exactamente a 0 antes de que acabe la cuenta regresiva',
      isSafe: false,
      opKey: '-',
      waterBg: '#160705',
      islandBg: '#2b120d',
      gridColor: 'rgba(255, 87, 34, 0.11)',
      borderColor: '#ff5722',
      portals: [
        { to: 'ciudad', label: '🏠 Nexus', color: '#38bdf8', x: WORLD_W / 2, y: 64, spawnX: WORLD_W / 2, spawnY: WORLD_H - 112 }
      ],
      npcs: [],
      obstacles: [
        { x: 290, y: 205, w: 58, h: 44, label: '🧱' },
        { x: 512, y: 205, w: 58, h: 44, label: '🧱' },
        { x: 385, y: 140, w: 90, h: 28, label: '🪨' }
      ]
    },

    torre: {
      id: 'torre',
      name: 'Torre de la Multiplicación (×)',
      subtitle: 'Multiplica con factores exactos · usa los pilares para trabar a los centinelas',
      isSafe: false,
      opKey: '×',
      waterBg: '#141004',
      islandBg: '#261f0b',
      gridColor: 'rgba(250, 204, 21, 0.11)',
      borderColor: '#facc15',
      portals: [
        { to: 'ciudad', label: '🏠 Nexus', color: '#38bdf8', x: 76, y: WORLD_H / 2, spawnX: WORLD_W - 124, spawnY: WORLD_H / 2 }
      ],
      npcs: [],
      obstacles: [
        { x: 300, y: 165, w: 46, h: 62, label: '🏛️' },
        { x: 300, y: 280, w: 46, h: 62, label: '🏛️' },
        { x: 520, y: 215, w: 54, h: 54, label: '🧱' }
      ]
    },

    mazmorra: {
      id: 'mazmorra',
      name: 'Mazmorra de la División (÷)',
      subtitle: 'Divide sin resto hasta llevar cada espejo y al Dragón X a 1 · usa muros para esquivar',
      isSafe: false,
      opKey: '÷',
      waterBg: '#0d0517',
      islandBg: '#1c0f2e',
      gridColor: 'rgba(192, 132, 252, 0.12)',
      borderColor: '#c084fc',
      portals: [
        { to: 'ciudad', label: '🏠 Nexus', color: '#38bdf8', x: WORLD_W - 76, y: WORLD_H / 2, spawnX: 124, spawnY: WORLD_H / 2 }
      ],
      npcs: [],
      obstacles: [
        { x: 295, y: 215, w: 56, h: 56, label: '🪨' },
        { x: 520, y: 165, w: 48, h: 64, label: '🧱' },
        { x: 520, y: 285, w: 48, h: 64, label: '🧱' }
      ]
    }
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Build composite products strictly from {2, 3, 4, 5, 7} so every × / ÷ node is 100% solvable!
  function buildCompositeTarget(factorCount) {
    const factors = [2, 3, 4, 5, 7];
    for (let attempt = 0; attempt < 20; attempt++) {
      let val = 1;
      for (let i = 0; i < factorCount; i++) {
        val *= pick(factors);
      }
      if (val >= 12 && val <= 168) return val;
    }
    return factorCount >= 3 ? 60 : 24;
  }

  class AdventureWorld {
    constructor(canvas, store, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.store = store;
      this.callbacks = callbacks;

      this.active = false;
      this.paused = false;
      this.zoneId = 'ciudad';
      this.time = 0;
      this.portalCooldown = 0;
      this.npcCooldown = 0;
      this.zoneKillCounts = {};

      this.selectedToolIdx = 2; // Default to ±10 or ×4 / ÷4
      this.lockedNodeId = null;

      this.player = {
        x: WORLD_W / 2,
        y: WORLD_H / 2 + 88,
        vx: 0,
        vy: 0,
        facingX: 1,
        facingY: 0,
        walkCycle: 0,
        speed: 235,
        swingTimer: 0,
        clickTarget: null
      };

      this.nodes = [];
      this.orbs = [];
      this.d20Rolls = [];
      this.particles = [];
      this.floatingTexts = [];
      this.shakeTimer = 0;

      this.displayW = WORLD_W;
      this.displayH = WORLD_H;

      this._resize();
      window.addEventListener('resize', () => this._resize());
      this.canvas.addEventListener('click', (e) => this._handleCanvasClick(e));
      this.enterZone('ciudad', WORLD_W / 2, WORLD_H / 2 + 90);
    }

    _resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width < 100 || rect.height < 100) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.displayW = w;
      this.displayH = h;
    }

    _getTransform() {
      const scale = Math.min(this.displayW / WORLD_W, this.displayH / WORLD_H);
      const offX = (this.displayW - WORLD_W * scale) / 2;
      const offY = (this.displayH - WORLD_H * scale) / 2;
      return { scale, offX, offY };
    }

    getToolsForCurrentZone() {
      const zone = this.getCurrentZone();
      if (zone.isSafe) return [];
      const heavy = this.store.hasHeavy25Unlocked();

      if (zone.opKey === '-') {
        const list = [
          { key: '1', label: '−1', sub: 'Fino', value: 1 },
          { key: '2', label: '−5', sub: 'Ágil', value: 5 },
          { key: '3', label: '−10', sub: 'Rápido', value: 10 },
          { key: '4', label: '−20', sub: 'Fuerte', value: 20 }
        ];
        if (heavy) list.push({ key: '5', label: '−25', sub: 'Forjado', value: 25 });
        return list;
      }

      if (zone.opKey === '+') {
        const list = [
          { key: '1', label: '+1', sub: 'Fino', value: 1 },
          { key: '2', label: '+5', sub: 'Ágil', value: 5 },
          { key: '3', label: '+10', sub: 'Rápido', value: 10 },
          { key: '4', label: '+20', sub: 'Fuerte', value: 20 }
        ];
        if (heavy) list.push({ key: '5', label: '+25', sub: 'Forjado', value: 25 });
        return list;
      }

      if (zone.opKey === '×') {
        return [
          { key: '1', label: '×2', sub: 'Factor 2', value: 2 },
          { key: '2', label: '×3', sub: 'Factor 3', value: 3 },
          { key: '3', label: '×4', sub: 'Factor 4', value: 4 },
          { key: '4', label: '×5', sub: 'Factor 5', value: 5 },
          { key: '5', label: '×7', sub: 'Factor 7', value: 7 }
        ];
      }

      // Division ('÷')
      return [
        { key: '1', label: '÷2', sub: 'Mitad', value: 2 },
        { key: '2', label: '÷3', sub: 'Tercio', value: 3 },
        { key: '3', label: '÷4', sub: 'Cuarto', value: 4 },
        { key: '4', label: '÷5', sub: 'Quinto', value: 5 },
        { key: '5', label: '÷7', sub: 'Séptimo', value: 7 }
      ];
    }

    selectTool(index, alsoStrike = false) {
      const tools = this.getToolsForCurrentZone();
      if (index < 0 || index >= tools.length) return;
      this.selectedToolIdx = index;
      if (this.callbacks.onToolsChange) this.callbacks.onToolsChange();
      if (alsoStrike) {
        this.strikeLockedTarget();
      }
    }

    _handleCanvasClick(e) {
      if (!this.active || this.paused) return;
      const rect = this.canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const { scale, offX, offY } = this._getTransform();
      const wx = (cx - offX) / scale;
      const wy = (cy - offY) / scale;
      if (wx < 0 || wx > WORLD_W || wy < 0 || wy > WORLD_H) return;

      // Check if user clicked directly on an interactive resource/enemy node
      for (const node of this.nodes) {
        if (!node.alive) continue;
        if (Math.hypot(wx - node.x, wy - node.y) <= node.radius + 14) {
          this.lockedNodeId = node.id;
          const dist = Math.hypot(this.player.x - node.x, this.player.y - node.y);
          if (dist <= STRIKE_RANGE) {
            this.strikeLockedTarget();
          } else {
            this.player.clickTarget = { x: node.x, y: node.y, strikeOnArrive: true };
          }
          return;
        }
      }

      this.player.clickTarget = { x: wx, y: wy, strikeOnArrive: false };
    }

    enterZone(zoneId, spawnX = WORLD_W / 2, spawnY = WORLD_H / 2 + 88) {
      const zone = ZONES[zoneId] || ZONES.ciudad;
      this.zoneId = zone.id;
      this.player.x = spawnX;
      this.player.y = spawnY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.clickTarget = null;
      this.portalCooldown = 0.7;
      this.npcCooldown = 0.6;
      this.playerInvuln = 1.25; // Safe window on zone entry so you don't get trapped on spawn
      this.lockedNodeId = null;
      this.orbs = [];
      this.d20Rolls = [];
      this.nodes = [];

      const tools = this.getToolsForCurrentZone();
      this.selectedToolIdx = Math.min(this.selectedToolIdx, Math.max(0, tools.length - 1));

      if (zone.isSafe) {
        this.store.fullRestore();
      } else {
        this._populateZoneNodes(zone);
      }

      if (this.callbacks.onZoneChange) this.callbacks.onZoneChange(zone);
      if (this.callbacks.onToolsChange) this.callbacks.onToolsChange();
    }

    _populateZoneNodes(zone) {
      // Spawn 6 abundant Forager-style nodes across the compact island!
      const slots = [
        { x: 195, y: 150 },
        { x: 665, y: 150 },
        { x: 230, y: 345 },
        { x: 630, y: 345 },
        { x: 430, y: 245 },
        { x: 430, y: zone.id === 'pradera' ? 125 : 375 }
      ];

      slots.forEach((pos, idx) => {
        this.nodes.push(this._createNodeForZone(zone, pos.x, pos.y, idx));
      });
    }

    _createNodeForZone(zone, x, y, slotIdx) {
      const op = zone.opKey;
      const isChest = slotIdx === 5;
      const isEnemy = slotIdx === 1 || slotIdx === 2 || (slotIdx === 4 && op === '÷');
      const isBoss = op === '÷' && slotIdx === 4;
      const slotKey = `${zone.id}_${slotIdx}`;
      const tierBoost = this.zoneKillCounts[slotKey] || 0;

      let emoji = '⛰️';
      let name = 'Roca';
      let color = zone.borderColor;
      let baseGold = 18 + tierBoost * 4;
      let baseGems = 1;
      let xp = 18 + tierBoost * 4;
      let atkDmg = isEnemy ? (isBoss ? 18 : 11) + tierBoost * 4 : 0;

      if (op === '-') {
        if (isChest) { emoji = '🎁'; name = 'Cofre Ígneo'; baseGold = 32; baseGems = 2; }
        else if (slotIdx === 1) { emoji = '🔥'; name = 'Diablillo'; baseGold = 24; baseGems = 1; }
        else if (slotIdx === 2) { emoji = '🌋'; name = 'Guardián Lava'; baseGold = 30; baseGems = 2; }
        else { emoji = '⛰️'; name = 'Roca de Lava'; baseGold = 18; baseGems = 1; }
      } else if (op === '+') {
        if (isChest) { emoji = '🎁'; name = 'Cofre Cian'; baseGold = 30; baseGems = 2; }
        else if (slotIdx === 1) { emoji = '💧'; name = 'Slime Cian'; baseGold = 22; baseGems = 1; }
        else if (slotIdx === 2) { emoji = '🗿'; name = 'Gólem Suma'; baseGold = 28; baseGems = 2; }
        else { emoji = '💎'; name = 'Cristal Cian'; baseGold = 18; baseGems = 1; }
      } else if (op === '×') {
        if (isChest) { emoji = '🎁'; name = 'Cofre Dorado'; baseGold = 36; baseGems = 2; }
        else if (slotIdx === 1) { emoji = '⚙️'; name = 'Autómata'; baseGold = 26; baseGems = 1; }
        else if (slotIdx === 2) { emoji = '⚡'; name = 'Centinela'; baseGold = 34; baseGems = 2; }
        else { emoji = '🏛️'; name = 'Tótem Factor'; baseGold = 22; baseGems = 1; }
      } else {
        if (isChest) { emoji = '🎁'; name = 'Cofre Arcano'; baseGold = 42; baseGems = 2; }
        else if (isBoss) { emoji = '🐉'; name = 'Dragón X'; baseGold = 65; baseGems = 3; xp = 45; }
        else if (isEnemy) { emoji = '👻'; name = 'Espectro'; baseGold = 30; baseGems = 2; }
        else { emoji = '🔮'; name = 'Espejo Arcano'; baseGold = 24; baseGems = 1; }
      }

      let current = 0;
      let target = 0;
      let initial = 0;

      if (op === '-') {
        initial = isEnemy || isChest ? randInt(42 + tierBoost * 8, Math.min(140, 96 + tierBoost * 12)) : randInt(23 + tierBoost * 4, Math.min(115, 78 + tierBoost * 10));
        current = initial;
        target = 0;
      } else if (op === '+') {
        target = isEnemy || isChest ? randInt(42 + tierBoost * 8, Math.min(140, 94 + tierBoost * 12)) : randInt(24 + tierBoost * 4, Math.min(115, 74 + tierBoost * 10));
        current = 0;
        initial = 0;
      } else if (op === '×') {
        target = buildCompositeTarget(isEnemy || isChest || tierBoost >= 2 ? 3 : 2);
        current = 1;
        initial = 1;
      } else {
        initial = buildCompositeTarget(isBoss || isEnemy || isChest || tierBoost >= 2 ? 3 : 2);
        current = initial;
        target = 1;
      }

      const hasCountdown = op === '+' || op === '-';
      const countdownMax = hasCountdown ? Math.max(11, (isEnemy ? 16 : 20) - tierBoost * 1.2) : 0;

      return {
        id: `node_${slotIdx}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        slotIdx,
        tierBoost,
        opKey: op,
        name,
        emoji,
        color,
        isEnemy,
        isBoss,
        isChest,
        atkDmg,
        baseGold,
        baseGems,
        xp,
        x,
        y,
        homeX: x,
        homeY: y,
        patrolR: isEnemy ? (isBoss ? 26 : 42) : 0,
        aggroRadius: isEnemy ? (isBoss ? 230 : 195) : 0,
        chaseSpeed: isEnemy ? (isBoss ? 86 : 98) + Math.min(48, tierBoost * 8) : 0,
        aggro: false,
        attackCooldown: 0,
        windupTimer: 0,
        hasCountdown,
        countdownMax,
        countdownLeft: countdownMax,
        countdownActive: false,
        respawnLeft: 0,
        phase: slotIdx * 1.7,
        radius: isBoss ? 34 : 25,
        current,
        target,
        initial,
        alive: true,
        hitShake: 0,
        errorFlash: 0
      };
    }

    getLockedNode() {
      const aliveNodes = this.nodes.filter((n) => n.alive);
      if (aliveNodes.length === 0) return null;

      // Prefer manually locked node if still within generous range
      if (this.lockedNodeId) {
        const manual = aliveNodes.find((n) => n.id === this.lockedNodeId);
        if (manual && Math.hypot(manual.x - this.player.x, manual.y - this.player.y) <= STRIKE_RANGE + 55) {
          return manual;
        }
      }

      // Otherwise auto-lock nearest node inside strike range
      let best = null;
      let bestD = STRIKE_RANGE;
      for (const n of aliveNodes) {
        const d = Math.hypot(n.x - this.player.x, n.y - this.player.y);
        if (d < bestD) {
          bestD = d;
          best = n;
        }
      }
      if (best) this.lockedNodeId = best.id;
      return best;
    }

    strikeLockedTarget() {
      const zone = this.getCurrentZone();
      if (zone.isSafe || this.paused) return;
      const tools = this.getToolsForCurrentZone();
      const tool = tools[this.selectedToolIdx];
      if (!tool) return;

      const node = this.getLockedNode();
      if (!node) {
        this._addFloating(this.player.x, this.player.y - 26, 'Acércate a un objetivo', '#94a3b8');
        return;
      }

      // Face target & trigger weapon swing!
      const dx = node.x - this.player.x;
      const dy = node.y - this.player.y;
      const len = Math.hypot(dx, dy) || 1;
      this.player.facingX = dx / len;
      this.player.facingY = dy / len;
      this.player.swingTimer = 0.24;

      const op = zone.opKey;
      let hitSuccess = false;
      let destroyed = false;
      let errorMsg = '';

      if (op === '-') {
        const next = node.current - tool.value;
        if (next === 0) {
          node.current = 0;
          hitSuccess = true;
          destroyed = true;
        } else if (next > 0) {
          node.current = next;
          hitSuccess = true;
        } else {
          // Overshot below 0! Regenerates partially
          node.current = Math.min(node.initial, node.current + 15);
          errorMsg = `¡Te pasaste (${next})! +15`;
        }
      } else if (op === '+') {
        const next = node.current + tool.value;
        if (next === node.target) {
          node.current = next;
          hitSuccess = true;
          destroyed = true;
        } else if (next < node.target) {
          node.current = next;
          hitSuccess = true;
        } else {
          node.current = Math.max(0, node.current - 15);
          errorMsg = `¡Sobrecarga (${next})! −15`;
        }
      } else if (op === '×') {
        const next = node.current * tool.value;
        if (next === node.target) {
          node.current = next;
          hitSuccess = true;
          destroyed = true;
        } else if (next < node.target && node.target % next === 0) {
          node.current = next;
          hitSuccess = true;
        } else {
          node.current = 1;
          errorMsg = `¡${next} no encaja! Reinicio a 1`;
        }
      } else if (op === '÷') {
        if (node.current % tool.value === 0) {
          node.current = node.current / tool.value;
          hitSuccess = true;
          if (node.current === 1) destroyed = true;
        } else {
          node.current = Math.min(node.initial, node.current * 2);
          errorMsg = `¡Tiene resto!`;
        }
      }

      if (destroyed) {
        this._shatterNodeAndRollD20(node);
      } else if (hitSuccess) {
        if (node.hasCountdown) node.countdownActive = true;
        if (node.isEnemy) node.aggro = true;
        node.hitShake = 0.22;
        this._spawnParticles(node.x, node.y, node.color, 10);
        this._addFloating(node.x, node.y - 30, tool.label, '#4ade80');
        if (this.callbacks.onHit) this.callbacks.onHit();
      } else {
        // Error / Overshoot penalty!
        node.errorFlash = 0.55;
        node.hitShake = 0.3;
        this.shakeTimer = 0.22;
        this._spawnParticles(node.x, node.y, '#ef4444', 14);
        this._addFloating(node.x, node.y - 32, errorMsg, '#f87171');
        if (this.callbacks.onError) this.callbacks.onError();

        if (node.isEnemy && node.atkDmg > 0) {
          const res = this.store.applyDamage(node.atkDmg);
          this._addFloating(this.player.x, this.player.y - 26, `-${res.dmg} HP`, '#fb7185');
          if (this.callbacks.onHudSync) this.callbacks.onHudSync();
          if (res.defeated) {
            this.store.fullRestore();
            this.enterZone('ciudad', WORLD_W / 2, WORLD_H / 2 + 88);
            if (this.callbacks.onRespawnCity) this.callbacks.onRespawnCity();
          }
        }
      }
    }

    _shatterNodeAndRollD20(node) {
      node.alive = false;
      node.aggro = false;
      node.respawnLeft = 10.0;
      const slotKey = `${this.zoneId}_${node.slotIdx}`;
      this.zoneKillCounts[slotKey] = (this.zoneKillCounts[slotKey] || 0) + 1;
      this.lockedNodeId = null;
      this.shakeTimer = 0.24;
      this._spawnParticles(node.x, node.y, node.color, 28);

      // Roll the live d20 to consolidate loot rarity!
      const roll = this.store.rollD20Loot(node.baseGold, node.opKey, node.baseGems, node.xp);
      this.store.data.totalClearedNodes++;
      const zoneMissions = this.store.recordMissionEvent(`adv_clear_${node.opKey}`, 1);
      roll.completedMissions.push(...zoneMissions);

      const isFumble = roll.rawRoll === 1;
      const effectiveTier = isFumble
        ? { key: 'fumble', label: 'PIFIA NATURAL', color: '#ef4444' }
        : roll.tier;

      // Prominent central dramatic d20 roll with easing slowdown!
      this.d20Rolls.push({
        x: WORLD_W / 2,
        y: WORLD_H / 2 - 12,
        originX: node.x,
        originY: node.y,
        displayNum: randInt(1, 20),
        finalNum: isFumble ? 1 : roll.effectiveRoll,
        rawRoll: roll.rawRoll,
        isFumble,
        tier: effectiveTier,
        goldGain: roll.goldGain,
        gemGain: roll.gemGain,
        opKey: node.opKey,
        timer: 0,
        spinDuration: 1.25,
        totalDuration: 3.15,
        nextTickAt: 0.05,
        tickCount: 0,
        settled: false
      });

      // Spawn magnetic gold & gem orbs that fly into the player (Forager feel!)
      const orbCount = Math.min(7, 3 + roll.tier.extraGems);
      for (let i = 0; i < orbCount; i++) {
        const ang = (Math.PI * 2 * i) / orbCount + Math.random() * 0.4;
        const spd = 75 + Math.random() * 75;
        this.orbs.push({
          x: node.x,
          y: node.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#facc15' : node.color,
          age: 0
        });
      }

      if (this.callbacks.onNodeCleared) {
        this.callbacks.onNodeCleared(node, roll);
      }
    }

    _spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 55 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3 + Math.random() * 4,
          color,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }
    }

    _addFloating(x, y, text, color) {
      this.floatingTexts.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
    }

    getCurrentZone() {
      return ZONES[this.zoneId];
    }

    update(dt, input, playerSkin) {
      if (!this.active) return;
      const safeDt = Math.min(dt, 0.05);
      this.time += safeDt;

      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
      if (this.player.swingTimer > 0) this.player.swingTimer = Math.max(0, this.player.swingTimer - safeDt);

      // Update particles & floating texts
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vx *= Math.pow(0.18, safeDt);
        p.vy *= Math.pow(0.18, safeDt);
        p.life -= safeDt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 30 * safeDt;
        ft.life -= safeDt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      // Update live d20 die rolls with easing deceleration!
      for (let i = this.d20Rolls.length - 1; i >= 0; i--) {
        const d = this.d20Rolls[i];
        d.timer += safeDt;
        if (d.timer < d.spinDuration) {
          if (d.timer >= d.nextTickAt) {
            const prog = d.timer / d.spinDuration;
            d.displayNum = randInt(1, 20);
            d.tickCount++;
            // Smooth suspense slowdown: fast at start, slower in the final 3-4 ticks
            const interval = 0.045 + Math.pow(prog, 2.3) * 0.24;
            d.nextTickAt = d.timer + interval;
            if (this.callbacks.onD20Tick) this.callbacks.onD20Tick(d.tickCount);
          }
        } else if (!d.settled) {
          d.settled = true;
          d.displayNum = d.finalNum;
          if (d.isFumble) {
            this.shakeTimer = 0.35;
            this._spawnParticles(d.x, d.y, '#ef4444', 24);
          } else if (d.tier.key === 'legendary') {
            this.shakeTimer = 0.42;
            this._spawnParticles(d.x, d.y, '#facc15', 46);
            this._spawnParticles(d.x, d.y, '#38bdf8', 22);
          } else {
            this._spawnParticles(d.x, d.y, d.tier.color, d.tier.key === 'epic' ? 28 : 16);
          }
          if (this.callbacks.onD20Settled) this.callbacks.onD20Settled(d);
        }
        if (d.timer >= d.totalDuration) {
          this.d20Rolls.splice(i, 1);
        }
      }

      // Update magnetic loot orbs
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.age += safeDt;
        if (o.age < 0.25) {
          o.x += o.vx * safeDt;
          o.y += o.vy * safeDt;
          o.vx *= Math.pow(0.1, safeDt);
          o.vy *= Math.pow(0.1, safeDt);
        } else {
          const dx = this.player.x - o.x;
          const dy = this.player.y - o.y;
          const dist = Math.hypot(dx, dy) || 1;
          const pull = 440;
          o.x += (dx / dist) * pull * safeDt;
          o.y += (dy / dist) * pull * safeDt;
          if (dist < 18) {
            this.orbs.splice(i, 1);
          }
        }
      }

      if (!this.paused) {
        if (this.portalCooldown > 0) this.portalCooldown = Math.max(0, this.portalCooldown - safeDt);
        if (this.npcCooldown > 0) this.npcCooldown = Math.max(0, this.npcCooldown - safeDt);
        if (this.playerInvuln > 0) this.playerInvuln = Math.max(0, this.playerInvuln - safeDt);

        // Space triggers strike on locked target!
        if (input.jump && !this.getCurrentZone().isSafe) {
          this.strikeLockedTarget();
        }

        let dx = input.dx || 0;
        let dy = input.dy || 0;
        if (Math.hypot(dx, dy) > 0.1) {
          this.player.clickTarget = null;
        } else if (this.player.clickTarget) {
          const tx = this.player.clickTarget.x - this.player.x;
          const ty = this.player.clickTarget.y - this.player.y;
          const dist = Math.hypot(tx, ty);
          const stopDist = this.player.clickTarget.strikeOnArrive ? STRIKE_RANGE * 0.72 : 12;
          if (dist <= stopDist) {
            const shouldStrike = this.player.clickTarget.strikeOnArrive;
            this.player.clickTarget = null;
            if (shouldStrike) this.strikeLockedTarget();
          } else {
            dx = tx / dist;
            dy = ty / dist;
          }
        }

        const len = Math.hypot(dx, dy);
        if (len > 1) {
          dx /= len;
          dy /= len;
        }

        this.player.vx = dx * this.player.speed;
        this.player.vy = dy * this.player.speed;
        this.player.x = Math.max(ISLAND_PAD_X + 20, Math.min(WORLD_W - ISLAND_PAD_X - 20, this.player.x + this.player.vx * safeDt));
        this.player.y = Math.max(ISLAND_PAD_Y + 20, Math.min(WORLD_H - ISLAND_PAD_Y - 20, this.player.y + this.player.vy * safeDt));

        // Resolve player collision against solid arena obstacles
        const zone = this.getCurrentZone();
        if (zone.obstacles && zone.obstacles.length > 0) {
          this._resolveObstaclesCollision(this.player, 16, zone.obstacles);
        }

        if (len > 0.15) {
          this.player.facingX = dx;
          this.player.facingY = dy;
          this.player.walkCycle += safeDt * 13;
        }

        // Update nodes: patrol, aggro/chase AI, contact damage (+ NPC heal), countdown (+/-), 10s per-slot respawn!
        if (!zone.isSafe) {
          for (let i = 0; i < this.nodes.length; i++) {
            const n = this.nodes[i];
            if (!n.alive) {
              n.respawnLeft -= safeDt;
              if (n.respawnLeft <= 0) {
                this.nodes[i] = this._createNodeForZone(zone, n.homeX, n.homeY, n.slotIdx);
                this._spawnParticles(n.homeX, n.homeY, zone.borderColor, 16);
                this._addFloating(n.homeX, n.homeY - 28, `¡Reforzado! Nv.+${this.nodes[i].tierBoost}`, '#facc15');
              }
              continue;
            }

            if (n.hitShake > 0) n.hitShake = Math.max(0, n.hitShake - safeDt);
            if (n.errorFlash > 0) n.errorFlash = Math.max(0, n.errorFlash - safeDt);
            if (n.attackCooldown > 0) n.attackCooldown = Math.max(0, n.attackCooldown - safeDt);

            const distToPlayer = Math.hypot(this.player.x - n.x, this.player.y - n.y);

            // Aggro detection & chase
            if (n.isEnemy) {
              if (distToPlayer <= n.aggroRadius) {
                n.aggro = true;
                if (n.hasCountdown) n.countdownActive = true;
              } else if (distToPlayer > n.aggroRadius * 1.65) {
                n.aggro = false;
              }

              if (n.aggro) {
                const vx = (this.player.x - n.x) / (distToPlayer || 1);
                const vy = (this.player.y - n.y) / (distToPlayer || 1);
                n.x += vx * n.chaseSpeed * safeDt;
                n.y += vy * n.chaseSpeed * safeDt;
                n.x = Math.max(ISLAND_PAD_X + n.radius, Math.min(WORLD_W - ISLAND_PAD_X - n.radius, n.x));
                n.y = Math.max(ISLAND_PAD_Y + n.radius, Math.min(WORLD_H - ISLAND_PAD_Y - n.radius, n.y));
                if (zone.obstacles && zone.obstacles.length > 0) {
                  this._resolveObstaclesCollision(n, n.radius, zone.obstacles);
                }

                // Fair windup ("Time in"): enemy telegraphs before striking so player can hit & retreat!
                if (n.windupTimer > 0) {
                  n.windupTimer -= safeDt;
                  // Slight slow during windup so stepping back feels responsive
                  n.x -= vx * n.chaseSpeed * 0.72 * safeDt;
                  n.y -= vy * n.chaseSpeed * 0.72 * safeDt;
                  if (n.windupTimer <= 0) {
                    n.attackCooldown = 1.75;
                    if (distToPlayer <= n.radius + 26) {
                      this._applyNpcHitToPlayer(n, vx, vy, '¡Te alcanzó!');
                    } else {
                      this._addFloating(n.x, n.y - 34, '¡Esquivado!', '#4ade80');
                    }
                  }
                } else if (distToPlayer <= n.radius + 22 && n.attackCooldown <= 0) {
                  n.windupTimer = 0.55;
                  n.hitShake = 0.14;
                }
              } else if (n.patrolR > 0) {
                n.phase += safeDt * (n.isBoss ? 0.9 : 1.35);
                n.x = n.homeX + Math.cos(n.phase) * n.patrolR;
                n.y = n.homeY + Math.sin(n.phase * 0.85) * (n.patrolR * 0.6);
                if (zone.obstacles && zone.obstacles.length > 0) {
                  this._resolveObstaclesCollision(n, n.radius, zone.obstacles);
                }
              }
            }

            // Countdown mechanic for + and - zones once engaged
            if (n.hasCountdown && n.countdownActive) {
              n.countdownLeft -= safeDt;
              if (n.countdownLeft <= 0) {
                n.countdownLeft = n.countdownMax;
                n.errorFlash = 0.65;
                if (n.isEnemy) {
                  const dxp = (this.player.x - n.x) / (distToPlayer || 1);
                  const dyp = (this.player.y - n.y) / (distToPlayer || 1);
                  this._applyNpcHitToPlayer(n, dxp, dyp, '¡Tiempo agotado!');
                } else {
                  this._growNodeDifficulty(n);
                  this._addFloating(n.x, n.y - 34, '¡Tiempo! +vida', '#f97316');
                  if (this.callbacks.onError) this.callbacks.onError();
                }
              }
            }
          }
        }

        this._checkPortalAndNpcInteractions();
      }

      this._render(playerSkin);
    }

    _resolveObstaclesCollision(ent, radius, obstacles) {
      for (const ob of obstacles) {
        const closestX = Math.max(ob.x, Math.min(ent.x, ob.x + ob.w));
        const closestY = Math.max(ob.y, Math.min(ent.y, ob.y + ob.h));
        const dx = ent.x - closestX;
        const dy = ent.y - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.001) {
            const push = radius - dist;
            ent.x += (dx / dist) * push;
            ent.y += (dy / dist) * push;
          } else {
            ent.y = ob.y - radius;
          }
        }
      }
    }

    _growNodeDifficulty(n) {
      const bump = Math.min(20, 8 + (n.tierBoost || 0) * 3);
      if (n.opKey === '-') {
        n.current += bump;
        n.initial = Math.max(n.initial, n.current);
      } else if (n.opKey === '+') {
        n.target += bump;
      } else if (n.opKey === '×') {
        n.current = 1;
      } else if (n.opKey === '÷') {
        n.current = Math.min(n.initial, n.current * 2);
      }
    }

    _applyNpcHitToPlayer(node, dirX, dirY, reasonText) {
      if (this.playerInvuln > 0) return;
      this.playerInvuln = 0.65;
      const dmg = node.atkDmg || 10;
      const res = this.store.applyDamage(dmg);
      this._growNodeDifficulty(node);
      node.hitShake = 0.25;
      this.shakeTimer = 0.25;

      // Knock player back slightly so contact feels snappy and escapable
      this.player.x = Math.max(ISLAND_PAD_X + 20, Math.min(WORLD_W - ISLAND_PAD_X - 20, this.player.x + dirX * 32));
      this.player.y = Math.max(ISLAND_PAD_Y + 20, Math.min(WORLD_H - ISLAND_PAD_Y - 20, this.player.y + dirY * 32));

      this._spawnParticles(this.player.x, this.player.y, '#ef4444', 12);
      this._addFloating(this.player.x, this.player.y - 26, `-${res.dmg} HP`, '#fb7185');
      this._addFloating(node.x, node.y - 36, `${reasonText} +vida`, '#f97316');
      if (this.callbacks.onError) this.callbacks.onError();
      if (this.callbacks.onHudSync) this.callbacks.onHudSync();

      if (res.defeated) {
        this.store.fullRestore();
        this.enterZone('ciudad', WORLD_W / 2, WORLD_H / 2 + 88);
        if (this.callbacks.onRespawnCity) this.callbacks.onRespawnCity();
      }
    }

    _checkPortalAndNpcInteractions() {
      const zone = this.getCurrentZone();
      const px = this.player.x;
      const py = this.player.y;

      if (this.portalCooldown <= 0) {
        for (const p of zone.portals) {
          if (Math.hypot(px - p.x, py - p.y) < 36) {
            this.enterZone(p.to, p.spawnX, p.spawnY);
            return;
          }
        }
      }

      if (this.npcCooldown <= 0) {
        for (const npc of zone.npcs) {
          if (Math.hypot(px - npc.x, py - npc.y) < 42) {
            this.npcCooldown = 1.8;
            this.player.clickTarget = null;
            if (npc.action === 'heal') {
              this.store.fullRestore();
              this._spawnParticles(npc.x, npc.y, '#38bdf8', 18);
              this._addFloating(this.player.x, this.player.y - 26, 'HP 100% ✓', '#38bdf8');
              if (this.callbacks.onHeal) this.callbacks.onHeal();
            } else if (npc.action === 'forge' && this.callbacks.onOpenForge) {
              this.callbacks.onOpenForge();
            } else if (npc.action === 'missions' && this.callbacks.onOpenMissions) {
              this.callbacks.onOpenMissions();
            } else if (npc.action === 'classes' && this.callbacks.onOpenClasses) {
              this.callbacks.onOpenClasses();
            }
            return;
          }
        }
      }
    }

    _render(playerSkin) {
      const ctx = this.ctx;
      const zone = this.getCurrentZone();
      const { scale, offX, offY } = this._getTransform();

      ctx.fillStyle = zone.waterBg;
      ctx.fillRect(0, 0, this.displayW, this.displayH);

      ctx.save();
      let sx = 0;
      let sy = 0;
      if (this.shakeTimer > 0) {
        sx = (Math.random() - 0.5) * 8;
        sy = (Math.random() - 0.5) * 8;
      }
      ctx.translate(offX + sx, offY + sy);
      ctx.scale(scale, scale);

      // Compact Forager-style floating island platform
      const ix = ISLAND_PAD_X;
      const iy = ISLAND_PAD_Y;
      const iw = WORLD_W - ISLAND_PAD_X * 2;
      const ih = WORLD_H - ISLAND_PAD_Y * 2;

      // Island underside depth shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      this._roundRect(ctx, ix + 4, iy + 14, iw, ih, 24);
      ctx.fill();

      ctx.fillStyle = zone.islandBg;
      this._roundRect(ctx, ix, iy, iw, ih, 24);
      ctx.fill();

      // Clipped tile grid inside island
      ctx.save();
      this._roundRect(ctx, ix, iy, iw, ih, 24);
      ctx.clip();
      ctx.strokeStyle = zone.gridColor;
      ctx.lineWidth = 1;
      for (let x = ix; x <= ix + iw; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, iy);
        ctx.lineTo(x, iy + ih);
        ctx.stroke();
      }
      for (let y = iy; y <= iy + ih; y += 44) {
        ctx.beginPath();
        ctx.moveTo(ix, y);
        ctx.lineTo(ix + iw, y);
        ctx.stroke();
      }
      if (zone.id === 'ciudad') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.fillRect(WORLD_W / 2 - 26, iy, 52, ih);
        ctx.fillRect(ix, WORLD_H / 2 - 26, iw, 52);
      }
      ctx.restore();

      ctx.strokeStyle = zone.borderColor;
      ctx.lineWidth = 3.5;
      this._roundRect(ctx, ix, iy, iw, ih, 24);
      ctx.stroke();

      // Solid Obstacles (used to kite/trap pursuing NPCs!)
      if (zone.obstacles && zone.obstacles.length > 0) {
        for (const ob of zone.obstacles) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
          this._roundRect(ctx, ob.x + 3, ob.y + 6, ob.w, ob.h, 9);
          ctx.fill();
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
          ctx.lineWidth = 2;
          this._roundRect(ctx, ob.x, ob.y, ob.w, ob.h, 9);
          ctx.fill();
          ctx.stroke();
          ctx.font = '18px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ob.label || '🪨', ob.x + ob.w / 2, ob.y + ob.h / 2 + 1);
        }
      }

      // Portals & NPCs
      for (const p of zone.portals) this._drawPortal(ctx, p);
      for (const npc of zone.npcs) this._drawNpc(ctx, npc);

      // Locked target indicator
      const locked = this.getLockedNode();
      if (locked) {
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(this.player.x, this.player.y);
        ctx.lineTo(locked.x, locked.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Interactive Forager Resource & Enemy Nodes (plus 10s respawn timer ghost)
      for (const node of this.nodes) {
        if (!node.alive) {
          this._drawRespawnGhost(ctx, node);
          continue;
        }
        this._drawNode(ctx, node, locked && locked.id === node.id);
      }

      // Magnetic loot orbs
      for (const o of this.orbs) {
        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.arc(o.x, o.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Player Avatar (with forged weapon, cape & aura!)
      this._drawPlayer(ctx, playerSkin);

      // Live spinning d20 dice right on the map!
      for (const d of this.d20Rolls) {
        this._drawD20Roll(ctx, d);
      }

      // Particles & Floating Texts
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }
      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = '900 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(7, 11, 18, 0.95)';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      ctx.restore();
    }

    _drawRespawnGhost(ctx, node) {
      ctx.save();
      ctx.translate(node.homeX, node.homeY);
      const frac = Math.max(0, Math.min(1, 1 - node.respawnLeft / 10.0));
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = node.color;
      ctx.beginPath();
      ctx.arc(0, 0, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.ceil(node.respawnLeft)}s`, 0, 1);
      ctx.restore();
    }

    _drawNode(ctx, node, isLocked) {
      const bob = node.isEnemy ? Math.sin(this.time * 5 + node.phase) * 2.5 : 0;
      const shakeX = node.hitShake > 0 ? Math.sin(this.time * 60) * 4 : 0;
      const r = node.radius;

      ctx.save();
      ctx.translate(node.x + shakeX, node.y + bob);

      // Aggro pulse ring when chasing player
      if (node.aggro && node.isEnemy) {
        const pulse = 1 + Math.sin(this.time * 12) * 0.08;
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, (r + 8) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Telegraph ring during enemy attack windup ("Time in" dodge window!)
      if (node.isEnemy && node.windupTimer > 0) {
        const prog = 1 - Math.max(0, node.windupTimer / 0.55);
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, r + 6 + prog * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 6 + prog * 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Selection reticle
      if (isLocked) {
        ctx.save();
        ctx.rotate(this.time * 2.4);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, r - 3, r * 0.9, r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Node body
      ctx.fillStyle = node.errorFlash > 0 ? '#7f1d1d' : 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = node.errorFlash > 0 ? '#ef4444' : isLocked ? '#fde047' : node.color;
      ctx.lineWidth = node.isBoss ? 3.5 : 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Emoji icon
      ctx.font = `${node.isBoss ? 30 : 22}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.emoji, 0, 1);

      // DIEGETIC BIG MATH VALUE BADGE ABOVE HEAD!
      let valueLabel = String(node.current);
      if (node.opKey === '+') valueLabel = `${node.current}/${node.target}`;
      else if (node.opKey === '×') valueLabel = `${node.current}→${node.target}`;
      else if (node.opKey === '÷') valueLabel = `${node.current}→1`;

      const pillW = Math.max(46, valueLabel.length * 11 + 16);
      const pillH = 26;
      const py = -r - 30;

      ctx.fillStyle = 'rgba(7, 11, 18, 0.94)';
      ctx.strokeStyle = node.errorFlash > 0 ? '#ef4444' : node.color;
      ctx.lineWidth = 2;
      this._roundRect(ctx, -pillW / 2, py, pillW, pillH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(valueLabel, 0, py + pillH / 2 + 1);

      // Aggro alert icon
      if (node.aggro && node.isEnemy) {
        ctx.font = '900 16px system-ui, sans-serif';
        ctx.fillStyle = '#ef4444';
        ctx.fillText('!', r + 9, -r - 4);
      }

      // Countdown bar for + and - nodes when engaged
      if (node.hasCountdown && node.countdownActive) {
        const ratio = Math.max(0, Math.min(1, node.countdownLeft / node.countdownMax));
        const bw = 54;
        const bh = 6;
        const by = py - 11;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(-bw / 2, by, bw, bh);
        ctx.fillStyle = ratio > 0.4 ? '#38bdf8' : ratio > 0.2 ? '#facc15' : '#ef4444';
        ctx.fillRect(-bw / 2, by, bw * ratio, bh);
        ctx.font = '800 11px system-ui, sans-serif';
        ctx.fillStyle = ratio <= 0.25 ? '#f87171' : '#e2e8f0';
        ctx.fillText(`⏱ ${Math.ceil(node.countdownLeft)}s`, 0, by - 8);
      }

      ctx.restore();
    }

    _drawD20Roll(ctx, d) {
      const fadeIn = Math.min(1, d.timer / 0.14);
      const fadeOut = d.timer > d.totalDuration - 0.4 ? Math.max(0, (d.totalDuration - d.timer) / 0.4) : 1;
      const alpha = fadeIn * fadeOut;

      // Dramatic pop & bounce on settle (special shake on natural 1 / fumble!)
      const sinceSettle = d.settled ? Math.max(0, d.timer - d.spinDuration) : 0;
      const bouncePop = d.settled ? 1 + Math.exp(-sinceSettle * 7) * (d.tier.key === 'legendary' ? 0.42 : 0.26) : 0.96 + Math.sin(d.timer * 20) * 0.05;
      const fumbleShake = d.settled && d.isFumble && sinceSettle < 0.45 ? Math.sin(sinceSettle * 55) * 10 * (1 - sinceSettle / 0.45) : 0;

      ctx.save();
      ctx.globalAlpha = alpha * 0.42;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(d.x + fumbleShake, d.y);
      ctx.scale(bouncePop, bouncePop);

      // Shockwave ring on settle
      if (d.settled && sinceSettle < 0.65) {
        const ringR = 54 + sinceSettle * (d.tier.key === 'legendary' ? 190 : 120);
        ctx.save();
        ctx.globalAlpha = (1 - sinceSettle / 0.65) * 0.85;
        ctx.strokeStyle = d.tier.color;
        ctx.lineWidth = d.tier.key === 'legendary' ? 6 : 4;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw prominent icosahedron/d20 die with inner facets
      const r = 56;
      ctx.save();
      const rot = d.settled ? Math.sin(sinceSettle * 3) * 0.06 : d.timer * (11 - Math.min(8, (d.timer / d.spinDuration) * 8));
      ctx.rotate(rot);

      ctx.shadowColor = d.settled ? d.tier.color : '#facc15';
      ctx.shadowBlur = d.settled ? (d.tier.key === 'legendary' ? 38 : 24) : 16;

      ctx.fillStyle = d.isFumble && d.settled ? '#450a0a' : '#0f172a';
      ctx.strokeStyle = d.settled ? d.tier.color : '#facc15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 2;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner triangle facets for genuine d20 look
      ctx.shadowBlur = 0;
      ctx.strokeStyle = d.settled ? d.tier.color : 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const ir = r * 0.58;
      for (let i = 0; i < 3; i++) {
        const ang = (Math.PI * 2 / 3) * i - Math.PI / 2;
        const px = Math.cos(ang) * ir;
        const py = Math.sin(ang) * ir;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a1 = (Math.PI * 2 / 3) * i - Math.PI / 2;
        const a2 = (Math.PI / 3) * (i * 2) - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a1) * ir, Math.sin(a1) * ir);
        ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = d.settled ? (d.tier.key === 'legendary' ? '#fef08a' : d.tier.color) : '#ffffff';
      ctx.font = '900 40px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(d.displayNum), 0, 2);

      // Header / Result Banner
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.96)';
      ctx.lineWidth = 5;
      if (!d.settled) {
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.strokeText('🎲 TIRANDO DADO D20...', 0, -r - 22);
        ctx.fillStyle = '#fde047';
        ctx.fillText('🎲 TIRANDO DADO D20...', 0, -r - 22);
      } else {
        const title = d.isFumble
          ? '💥 ¡PIFIA NATURAL (1)!'
          : d.tier.key === 'legendary'
            ? '🌟 ¡LEGENDARIO!'
            : `🎲 ${d.tier.label}`;
        ctx.font = '900 22px system-ui, sans-serif';
        ctx.strokeText(title, 0, -r - 24);
        ctx.fillStyle = d.tier.color;
        ctx.fillText(title, 0, -r - 24);

        const lootTxt = `💰 +${d.goldGain}   💎 +${d.gemGain} (${d.opKey})`;
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.strokeText(lootTxt, 0, r + 26);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(lootTxt, 0, r + 26);
      }

      ctx.restore();
    }

    _drawPortal(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      const r = 23 + Math.sin(this.time * 4) * 2;
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.5);
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.rotate(this.time * 1.8);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3.2;
      ctx.setLineDash([9, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.save();
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(7, 11, 18, 0.92)';
      ctx.lineWidth = 3;
      const ly = p.y < 100 ? p.y + 36 : p.y > WORLD_H - 100 ? p.y - 30 : p.y - 30;
      ctx.strokeText(p.label, p.x, ly);
      ctx.fillText(p.label, p.x, ly);
      ctx.restore();
    }

    _drawNpc(ctx, npc) {
      ctx.save();
      ctx.translate(npc.x, npc.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = npc.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '23px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(npc.icon, 0, 1);

      ctx.font = '800 12px system-ui, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = 'rgba(7,11,18,0.92)';
      ctx.lineWidth = 3;
      ctx.strokeText(npc.name, 0, -34);
      ctx.fillText(npc.name, 0, -34);
      ctx.restore();
    }

    _drawPlayer(ctx, playerSkin) {
      const p = this.player;
      const speedMag = Math.hypot(p.vx, p.vy);
      const bounce = speedMag > 10 ? Math.abs(Math.sin(p.walkCycle)) * 2.5 : 0;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, 15, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 11, 20, 10, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.translate(p.x, p.y - bounce);
      const swingProg = p.swingTimer > 0 ? 1 - p.swingTimer / 0.24 : 0;
      if (EX.CanvasRenderer && EX.CanvasRenderer.drawCharacterShape) {
        EX.CanvasRenderer.drawCharacterShape(ctx, playerSkin, {
          walkCycle: p.walkCycle,
          facingX: p.facingX,
          facingY: p.facingY,
          isJumping: false,
          isHuman: true,
          cosmetics: this.store.getEquippedCosmetics(),
          swingProgress: swingProg,
          time: this.time
        });
      }

      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = 'rgba(7, 11, 18, 0.92)';
      ctx.lineWidth = 3;
      ctx.strokeText(`Nv.${this.store.data.level}`, 0, -30);
      ctx.fillText(`Nv.${this.store.data.level}`, 0, -30);
      ctx.restore();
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

  EX.ADVENTURE_ZONES = ZONES;
  EX.AdventureWorld = AdventureWorld;
})(window);
