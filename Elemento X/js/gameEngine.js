(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  const ARENA_HEIGHT = 560;
  const WALL_MARGIN = 46;
  const STAGE_LENGTH = 940;
  const PRACTICE_STAGE_LENGTH = 640;
  const CHECKPOINT_WIDTH = 115;
  const PORTAL_BAY_OFFSETS = [535, 725, 860];
  const PRACTICE_BAY_OFFSETS = [465];
  const PORTAL_RADIUS = 30;
  const RACER_RADIUS = 17;

  const ROUND_CONFIGS = [
    {
      index: 0,
      id: 'round1',
      name: 'RONDA 1: FIEBRE ELEMENTAL',
      subtitle: 'Cruza los 4 portales correctos antes de que se agote el cupo',
      stages: 4,
      totalRacers: 12,
      qualifyLimit: 8,
      timeLimit: 75,
      isFinal: false,
      theme: 'fever'
    },
    {
      index: 1,
      id: 'round2',
      name: 'RONDA 2: MURALLA HEXAGONAL',
      subtitle: 'Salta el slime (Espacio) y supera los 4 tramos hacia la final',
      stages: 4,
      totalRacers: 8,
      qualifyLimit: 5,
      timeLimit: 75,
      isFinal: false,
      theme: 'hexwall'
    },
    {
      index: 2,
      id: 'final',
      name: 'FINAL: LA CORONA X',
      subtitle: '5 tramos definitivos. ¡El primero en cruzar el último portal gana la Corona!',
      stages: 5,
      totalRacers: 6,
      qualifyLimit: 1,
      timeLimit: 95,
      isFinal: true,
      theme: 'crown'
    }
  ];

  const RECOVERY_CONFIG = {
    index: -1,
    id: 'recovery',
    name: 'RONDA DE RECUPERACIÓN',
    subtitle: 'Resuelve 3 operaciones de refuerzo sin presión de bots para volver al torneo',
    stages: 3,
    totalRacers: 1,
    qualifyLimit: 1,
    timeLimit: 90,
    isFinal: false,
    isRecovery: true,
    theme: 'recovery'
  };

  const BOT_PALETTE = [
    { body: '#38bdf8', belly: '#e0f2fe', name: 'Rayo' },
    { body: '#fb7185', belly: '#ffe4e6', name: 'Chispa' },
    { body: '#a855f7', belly: '#f3e8ff', name: 'Nebula' },
    { body: '#34d399', belly: '#d1fae5', name: 'Trébol' },
    { body: '#f97316', belly: '#ffedd5', name: 'Fuego' },
    { body: '#ec4899', belly: '#fce7f3', name: 'Cometa' },
    { body: '#60a5fa', belly: '#dbeafe', name: 'Vórtice' },
    { body: '#2dd4bf', belly: '#ccfbf1', name: 'Prisma' },
    { body: '#fbbf24', belly: '#fef3c7', name: 'Astro' },
    { body: '#818cf8', belly: '#e0e7ff', name: 'Pulso' },
    { body: '#f43f5e', belly: '#ffe4e6', name: 'Furia' }
  ];

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function distSq(x1, y1, x2, y2) {
    const dx = x1 - x2;
    const dy = y1 - y2;
    return dx * dx + dy * dy;
  }

  class GameEngine {
    constructor(mathEngine) {
      this.math = mathEngine;
      this.state = 'MENU'; // MENU | ROUND_INTRO | PLAYING | ROUND_END | EPISODE_SUMMARY
      this.roundIndex = 0;
      this.activeConfig = ROUND_CONFIGS[0];
      this.isRecovery = false;
      this.isPractice = false;
      this.activePracticePanel = null;
      this.practiceErrors = 0;
      this.stageLength = STAGE_LENGTH;
      this.pendingNextRoundIndex = 0;

      this.stages = [];
      this.racers = [];
      this.qualifiedIds = [];
      this.roundMedals = [];
      this.recoveriesUsed = 0;
      this.episodeTime = 0;
      this.episodeScore = 0;
      this.scoreStreak = 0;

      this.roundTimeLeft = 0;
      this.introTimer = 0;
      this.roundEndDelay = 0;
      this.roundOutcome = null; // { qualified, rank, medal, wonCrown, reason }

      this.events = [];
      this.playerSkinId = 'ninja_gold';
      this.playerCosmetics = { weapon: null, cape: null, aura: null };
      this.worldWidth = STAGE_LENGTH * 4;
      this.arenaHeight = ARENA_HEIGHT;
      this.wallMargin = WALL_MARGIN;
    }

    pushEvent(type, payload = {}) {
      this.events.push({ type, ...payload });
    }

    consumeEvents() {
      const list = this.events;
      this.events = [];
      return list;
    }

    setPlayerSkin(skinId) {
      this.playerSkinId = skinId || 'ninja_gold';
    }

    setPlayerCosmetics(cosmetics) {
      this.playerCosmetics = { weapon: null, cape: null, aura: null, ...(cosmetics || {}) };
    }

    startEpisode(initialLevel = 1) {
      this.math.reset(initialLevel);
      this.roundIndex = 0;
      this.isRecovery = false;
      this.isPractice = false;
      this.activePracticePanel = null;
      this.practiceErrors = 0;
      this.roundMedals = [];
      this.recoveriesUsed = 0;
      this.episodeTime = 0;
      this.episodeScore = 0;
      this.scoreStreak = 0;
      this.setupRound(ROUND_CONFIGS[0], false);
    }

    startPracticePanel(panelConfig) {
      const elem = EX.ELEMENTS[panelConfig.opKey];
      this.math.reset(panelConfig.obstacleTier || 1);
      this.isRecovery = false;
      this.isPractice = true;
      this.activePracticePanel = panelConfig;
      this.practiceErrors = 0;

      const config = {
        index: -2,
        id: panelConfig.id,
        name: `${elem.name.toUpperCase()} · ${panelConfig.title}`,
        subtitle: `${panelConfig.desc} (${panelConfig.count} operaciones · ${panelConfig.timeLimit}s)`,
        stages: panelConfig.count,
        totalRacers: 1,
        qualifyLimit: 1,
        timeLimit: panelConfig.timeLimit,
        isFinal: false,
        isPractice: true,
        obstacleTier: panelConfig.obstacleTier || 1,
        theme: 'practice'
      };

      const customOperands = panelConfig.generateOperands();
      this.setupRound(config, false, customOperands);
    }

    startRecoveryRound(targetNextRoundIndex) {
      this.isRecovery = true;
      this.pendingNextRoundIndex = targetNextRoundIndex;
      this.recoveriesUsed++;
      this.setupRound(RECOVERY_CONFIG, true);
    }

    advanceAfterRoundEnd() {
      if (!this.roundOutcome) return;

      if (this.isRecovery) {
        this.isRecovery = false;
        if (this.roundOutcome.qualified) {
          this.roundIndex = this.pendingNextRoundIndex;
          this.setupRound(ROUND_CONFIGS[this.roundIndex], false);
        } else {
          // Retry recovery so learner can always succeed
          this.setupRound(RECOVERY_CONFIG, true);
        }
        return;
      }

      if (this.activeConfig.isFinal) {
        this.state = 'EPISODE_SUMMARY';
        return;
      }

      if (this.roundOutcome.qualified) {
        this.roundIndex++;
        this.setupRound(ROUND_CONFIGS[this.roundIndex], false);
      } else {
        // Failed round 1 or 2 -> enter recovery to earn spot in next round
        this.startRecoveryRound(this.roundIndex + 1);
      }
    }

    setupRound(config, isRecovery, customOperands = null) {
      this.activeConfig = config;
      this.isRecovery = isRecovery;
      this.isPractice = Boolean(config.isPractice);
      this.stageLength = this.isPractice ? PRACTICE_STAGE_LENGTH : STAGE_LENGTH;
      this.state = 'ROUND_INTRO';
      this.introTimer = 3.2;
      this.roundTimeLeft = config.timeLimit;
      this.roundEndDelay = 0;
      this.roundOutcome = null;
      this.qualifiedIds = [];
      this.worldWidth = config.stages * this.stageLength + 160;

      this.stages = this._buildStages(config, isRecovery, customOperands);
      this.racers = this._buildRacers(config);

      // Start cognitive timer for stage 0
      if (this.stages[0]) {
        this.stages[0].humanEntered = true;
        this.stages[0].humanCognitiveTimer = 0;
      }

      this.pushEvent('ROUND_SETUP', { config });
    }

    _buildStages(config, isRecovery, customOperands = null) {
      const stages = [];
      const bayOffsets = config.isPractice ? PRACTICE_BAY_OFFSETS : PORTAL_BAY_OFFSETS;

      for (let i = 0; i < config.stages; i++) {
        const startX = i * this.stageLength;
        let problem;
        if (customOperands && customOperands[i]) {
          const op = customOperands[i];
          problem = this.math.createCustomProblem(op.a, op.b, op.opKey, config.obstacleTier ?? 1);
        } else {
          problem = this.math.generateProblem({ isRecovery });
        }
        const isFinalPortalStage = config.isFinal && i === config.stages - 1;

        const stage = {
          index: i,
          startX,
          endX: startX + this.stageLength,
          checkpointX: startX + 58,
          bayIndex: 0,
          bayOffsets,
          portalEntries: 0,
          maxEntries: config.isPractice ? 99 : isFinalPortalStage ? 1 : 3,
          isFinalPortalStage,
          isRecovery,
          isPractice: Boolean(config.isPractice),
          problem,
          portals: [],
          obstacles: this._buildObstacles(config.theme, i, startX, config.obstacleTier ?? 1),
          humanEntered: false,
          humanCognitiveTimer: 0,
          humanErrorsHere: 0,
          relocationCount: 0,
          relocationFlash: 0
        };

        stage.portals = this._buildPortalsForStage(stage);
        stages.push(stage);
      }
      return stages;
    }

    _buildPortalsForStage(stage) {
      const bayX = stage.startX + stage.bayOffsets[stage.bayIndex];
      const usableTop = WALL_MARGIN + 52;
      const usableBottom = ARENA_HEIGHT - WALL_MARGIN - 52;
      const stepY = (usableBottom - usableTop) / 3;

      return stage.problem.choices.map((value, idx) => ({
        index: idx,
        x: bayX + (idx % 2 === 0 ? -12 : 12),
        y: usableTop + idx * stepY,
        radius: PORTAL_RADIUS,
        value,
        isCorrect: value === stage.problem.answer,
        pulsePhase: idx * 1.4,
        wrongFlash: 0
      }));
    }

    _buildObstacles(theme, stageIndex, startX, obstacleTier = 1) {
      const obstacles = [];
      const midY = ARENA_HEIGHT / 2;

      if (theme === 'practice') {
        // Gradual practice track: tier 0 = no hazards (boost only), slower speeds across tiers 1-3
        obstacles.push({
          type: 'boost',
          x: startX + 135,
          y: midY - 40,
          w: 72,
          h: 80
        });
        if (obstacleTier === 0) {
          return obstacles;
        }
        if (obstacleTier === 1) {
          obstacles.push({
            type: 'bumper',
            x: startX + 310,
            y: midY,
            baseY: midY,
            w: 24,
            h: 78,
            amp: 98,
            speed: 0.72,
            phase: stageIndex * 0.9
          });
        } else if (obstacleTier === 2) {
          if (stageIndex % 2 === 0) {
            obstacles.push({
              type: 'sweeper',
              cx: startX + 305,
              cy: midY,
              length: 108,
              thickness: 15,
              angle: stageIndex * 0.8,
              speed: (stageIndex % 4 === 0 ? 1 : -1) * 0.88
            });
          } else {
            obstacles.push({
              type: 'bumper',
              x: startX + 310,
              y: midY,
              baseY: midY,
              w: 26,
              h: 95,
              amp: 112,
              speed: 0.98,
              phase: stageIndex * 1.2
            });
          }
        } else {
          if (stageIndex % 2 === 0) {
            obstacles.push({
              type: 'slime',
              x: startX + 265,
              y: midY - 70,
              w: 62,
              h: 140
            });
          } else {
            obstacles.push({
              type: 'sweeper',
              cx: startX + 305,
              cy: midY,
              length: 120,
              thickness: 15,
              angle: stageIndex,
              speed: (stageIndex % 4 === 1 ? 1 : -1) * 1.12
            });
          }
        }
        return obstacles;
      }

      if (theme === 'recovery') {
        // Calm recovery lane: just helpful speed pads and 1 slow gentle bumper
        obstacles.push({
          type: 'boost',
          x: startX + 240,
          y: midY - 45,
          w: 90,
          h: 90
        });
        obstacles.push({
          type: 'bumper',
          x: startX + 380,
          y: midY,
          baseY: midY,
          w: 28,
          h: 90,
          amp: 110,
          speed: 1.0,
          phase: stageIndex
        });
        return obstacles;
      }

      if (theme === 'fever') {
        // Round 1: Knight Fever inspired sweepers, bumpers, and speed pads
        obstacles.push({
          type: 'boost',
          x: startX + 145,
          y: midY - 40,
          w: 75,
          h: 80
        });
        obstacles.push({
          type: 'sweeper',
          cx: startX + 295,
          cy: midY,
          length: 135,
          thickness: 18,
          angle: stageIndex * 0.9,
          speed: (stageIndex % 2 === 0 ? 1 : -1) * (1.75 + stageIndex * 0.14)
        });
        obstacles.push({
          type: 'bumper',
          x: startX + 430,
          y: midY,
          baseY: midY,
          w: 30,
          h: 115,
          amp: 135,
          speed: 1.8 + stageIndex * 0.15,
          phase: stageIndex * 1.3
        });
        // Mini-obstacle between Bay 0 and Bay 1 (relocation challenge)
        obstacles.push({
          type: 'bumper',
          x: startX + 635,
          y: midY,
          baseY: midY,
          w: 26,
          h: 100,
          amp: 120,
          speed: 2.0,
          phase: stageIndex + 0.7
        });
        return obstacles;
      }

      if (theme === 'hexwall') {
        // Round 2: Slime pits to jump/dodge + dual sweepers + moving bumpers
        const slimeTop = stageIndex % 2 === 0 ? WALL_MARGIN + 22 : midY + 18;
        obstacles.push({
          type: 'slime',
          x: startX + 185,
          y: slimeTop,
          w: 115,
          h: 175
        });
        obstacles.push({
          type: 'sweeper',
          cx: startX + 355,
          cy: midY - 85,
          length: 105,
          thickness: 16,
          angle: stageIndex,
          speed: 2.2
        });
        obstacles.push({
          type: 'sweeper',
          cx: startX + 355,
          cy: midY + 85,
          length: 105,
          thickness: 16,
          angle: stageIndex + Math.PI / 2,
          speed: -2.2
        });
        obstacles.push({
          type: 'slime',
          x: startX + 610,
          y: midY - 75,
          w: 65,
          h: 150
        });
        return obstacles;
      }

      // Final: La Corona — dynamic mix of sweepers, slime, boosts, and bumpers
      obstacles.push({
        type: 'boost',
        x: startX + 135,
        y: midY - 35,
        w: 70,
        h: 70
      });
      obstacles.push({
        type: 'slime',
        x: startX + 225,
        y: midY - 95,
        w: 80,
        h: 190
      });
      obstacles.push({
        type: 'sweeper',
        cx: startX + 385,
        cy: midY,
        length: 155,
        thickness: 18,
        angle: stageIndex * 0.8,
        speed: (stageIndex % 2 === 0 ? 1 : -1) * (2.3 + stageIndex * 0.12)
      });
      obstacles.push({
        type: 'bumper',
        x: startX + 625,
        y: midY,
        baseY: midY,
        w: 28,
        h: 120,
        amp: 135,
        speed: 2.35,
        phase: stageIndex * 1.1
      });
      return obstacles;
    }

    _buildRacers(config) {
      const racers = [];
      const count = config.totalRacers;
      const startTop = WALL_MARGIN + 55;
      const startBottom = ARENA_HEIGHT - WALL_MARGIN - 55;

      // Human player always id 'human'
      const playerSkin = EX.getSkinById ? EX.getSkinById(this.playerSkinId) : null;
      racers.push({
        id: 'human',
        name: 'TÚ',
        isHuman: true,
        skin: playerSkin,
        cosmetics: this.playerCosmetics,
        bodyColor: playerSkin ? playerSkin.bodyColor : '#facc15',
        bellyColor: playerSkin ? playerSkin.bellyColor : '#fef9c3',
        accentColor: playerSkin ? playerSkin.accentColor : '#38bdf8',
        x: 58,
        y: ARENA_HEIGHT / 2,
        vx: 0,
        vy: 0,
        z: 0,
        vz: 0,
        facingX: 1,
        facingY: 0,
        radius: RACER_RADIUS,
        baseSpeed: 248,
        stageIndex: 0,
        qualified: false,
        finishRank: null,
        jumpCooldown: 0,
        stunTimer: 0,
        invulnTimer: 0.5,
        walkCycle: 0,
        boostTimer: 0
      });

      const botCount = count - 1;
      const botPool = (EX.BOT_SKIN_POOL || []).filter((s) => !playerSkin || s.id !== playerSkin.id);
      for (let i = 0; i < botCount; i++) {
        const pal = BOT_PALETTE[i % BOT_PALETTE.length];
        const botSkin = botPool.length > 0 ? botPool[i % botPool.length] : null;
        const row = i % 6;
        const col = Math.floor(i / 6);
        const yPos =
          botCount === 1
            ? ARENA_HEIGHT / 2 - 40
            : startTop + ((startBottom - startTop) * row) / Math.max(1, Math.min(5, botCount - 1));

        racers.push({
          id: `bot_${i + 1}`,
          name: pal.name,
          isHuman: false,
          skin: botSkin,
          bodyColor: botSkin ? botSkin.bodyColor : pal.body,
          bellyColor: botSkin ? botSkin.bellyColor : pal.belly,
          accentColor: botSkin ? botSkin.accentColor : '#ffffff',
          x: 42 + col * 30,
          y: yPos,
          vx: 0,
          vy: 0,
          z: 0,
          vz: 0,
          facingX: 1,
          facingY: 0,
          radius: RACER_RADIUS,
          baseSpeed: 192 + Math.random() * 42,
          stageIndex: 0,
          qualified: false,
          finishRank: null,
          jumpCooldown: 0,
          stunTimer: 0,
          invulnTimer: 0.5,
          walkCycle: Math.random() * 6,
          boostTimer: 0,
          // Bot archetypes scaled by current math level (fairer variance for learners)
          botProfile: (() => {
            const lvl = this.math && this.math.level ? this.math.level : 1;
            const archetypes = ['fast_reckless', 'slow_precise', 'balanced'];
            const archetype = archetypes[i % archetypes.length];
            const baseRange =
              lvl <= 1
                ? { accMin: 0.45, accMax: 0.78, delayMin: 1.15, delayMax: 2.65 }
                : lvl === 2
                  ? { accMin: 0.58, accMax: 0.86, delayMin: 0.9, delayMax: 2.15 }
                  : { accMin: 0.68, accMax: 0.92, delayMin: 0.7, delayMax: 1.75 };

            let accuracy = baseRange.accMin + Math.random() * (baseRange.accMax - baseRange.accMin);
            let thinkDelay = baseRange.delayMin + Math.random() * (baseRange.delayMax - baseRange.delayMin);

            if (archetype === 'fast_reckless') {
              accuracy = Math.max(0.35, accuracy - 0.14);
              thinkDelay *= 0.68;
            } else if (archetype === 'slow_precise') {
              accuracy = Math.min(0.95, accuracy + 0.12);
              thinkDelay *= 1.38;
            }

            return {
              archetype,
              accuracy,
              thinkDelay,
              currentTargetPortalIdx: null,
              thinkTimer: 0.55 + Math.random() * thinkDelay * 0.7,
              hesitateAngle: Math.random() * Math.PI * 2
            };
          })()
        });
      }

      return racers;
    }

    getHuman() {
      return this.racers[0];
    }

    getCurrentHumanStage() {
      const human = this.getHuman();
      if (!human) return this.stages[0];
      return this.stages[clamp(human.stageIndex, 0, this.stages.length - 1)];
    }

    canBotEnterCorrectPortal(stage) {
      const human = this.getHuman();
      if (!human || human.qualified) return true;
      if (stage.isFinalPortalStage) return true;

      // Cognitive window protection: bots CANNOT take the 3rd slot (relocating the portal)
      // in the human's current stage before the minimum cognitive window expires!
      if (stage.index === human.stageIndex && stage.portalEntries >= stage.maxEntries - 1) {
        const minWindow = this.math.getMinCognitiveWindow();
        if (stage.humanCognitiveTimer < minWindow) {
          return false;
        }
      }
      return true;
    }

    update(dt, inputMap) {
      const safeDt = Math.min(dt, 0.05);

      if (this.state === 'ROUND_INTRO') {
        const prevCeil = Math.ceil(this.introTimer);
        this.introTimer -= safeDt;
        const nextCeil = Math.ceil(this.introTimer);
        if (nextCeil !== prevCeil && nextCeil > 0 && nextCeil <= 3) {
          this.pushEvent('COUNTDOWN_BEEP', { number: nextCeil });
        }
        if (this.introTimer <= 0) {
          this.state = 'PLAYING';
          this.pushEvent('ROUND_GO', {});
        }
        return;
      }

      if (this.state !== 'PLAYING') return;

      this.episodeTime += safeDt;
      this.roundTimeLeft = Math.max(0, this.roundTimeLeft - safeDt);

      // Update obstacles and stage timers
      const human = this.getHuman();
      for (const stage of this.stages) {
        if (stage.relocationFlash > 0) stage.relocationFlash = Math.max(0, stage.relocationFlash - safeDt);
        for (const p of stage.portals) {
          p.pulsePhase += safeDt * 3.5;
          if (p.wrongFlash > 0) p.wrongFlash = Math.max(0, p.wrongFlash - safeDt);
        }
        if (human && !human.qualified && human.stageIndex === stage.index) {
          stage.humanEntered = true;
          stage.humanCognitiveTimer += safeDt;
        }
        for (const obs of stage.obstacles) {
          if (obs.type === 'sweeper') {
            obs.angle += obs.speed * safeDt;
          } else if (obs.type === 'bumper') {
            obs.phase += obs.speed * safeDt;
            obs.y = obs.baseY + Math.sin(obs.phase) * obs.amp;
          }
        }
      }

      // Update racers
      for (const racer of this.racers) {
        if (racer.qualified) continue;
        const input = inputMap[racer.id] || { dx: 0, dy: 0, jump: false };
        this._updateRacer(racer, input, safeDt);
      }

      // Soft bean-to-bean collisions (Fall Guys playful bumping!)
      this._resolveRacerCollisions();

      // Check portals & obstacles
      for (const racer of this.racers) {
        if (racer.qualified) continue;
        this._checkStageObstacles(racer);
        this._checkStagePortals(racer);
      }

      // Check round end conditions
      if (this.roundEndDelay > 0) {
        this.roundEndDelay -= safeDt;
        if (this.roundEndDelay <= 0) {
          this._finishRound();
        }
        return;
      }

      const spotsFilled = this.qualifiedIds.length >= this.activeConfig.qualifyLimit;
      if (human.qualified) {
        this.roundEndDelay = 1.1;
      } else if (spotsFilled || this.roundTimeLeft <= 0) {
        this._finishRound();
      }
    }

    _updateRacer(racer, input, dt) {
      if (racer.jumpCooldown > 0) racer.jumpCooldown = Math.max(0, racer.jumpCooldown - dt);
      if (racer.stunTimer > 0) racer.stunTimer = Math.max(0, racer.stunTimer - dt);
      if (racer.invulnTimer > 0) racer.invulnTimer = Math.max(0, racer.invulnTimer - dt);
      if (racer.boostTimer > 0) racer.boostTimer = Math.max(0, racer.boostTimer - dt);

      // Jump / Dash vertical physics
      if (input.jump && racer.z === 0 && racer.jumpCooldown <= 0 && racer.stunTimer <= 0) {
        racer.vz = 320;
        racer.jumpCooldown = 0.65;
        // Small forward dash impulse in facing direction
        racer.vx += racer.facingX * 115;
        racer.vy += racer.facingY * 115;
        if (racer.isHuman) {
          this.pushEvent('JUMP', { x: racer.x, y: racer.y });
        }
      }

      if (racer.z > 0 || racer.vz !== 0) {
        racer.z += racer.vz * dt;
        racer.vz -= 980 * dt;
        if (racer.z <= 0) {
          racer.z = 0;
          racer.vz = 0;
        }
      }

      // Horizontal movement
      let dx = input.dx || 0;
      let dy = input.dy || 0;
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        dx /= len;
        dy /= len;
      }

      const speedMult = racer.boostTimer > 0 ? 1.5 : 1.0;
      const targetSpeed = racer.baseSpeed * speedMult;

      if (racer.stunTimer <= 0) {
        const accel = racer.z > 0 ? 6.5 : 12.5;
        racer.vx += (dx * targetSpeed - racer.vx) * Math.min(1, accel * dt);
        racer.vy += (dy * targetSpeed - racer.vy) * Math.min(1, accel * dt);
        if (len > 0.15) {
          racer.facingX = dx;
          racer.facingY = dy;
          racer.walkCycle += dt * (racer.boostTimer > 0 ? 18 : 13);
        }
      } else {
        // Friction while knocked back
        racer.vx *= Math.pow(0.08, dt);
        racer.vy *= Math.pow(0.08, dt);
      }

      racer.x += racer.vx * dt;
      racer.y += racer.vy * dt;

      // Clamp to current stage boundaries (cannot skip ahead without entering portal!)
      const stage = this.stages[racer.stageIndex];
      const minX = stage.startX + racer.radius + 6;
      const maxX = stage.endX - racer.radius - 14;
      racer.x = clamp(racer.x, minX, maxX);
      racer.y = clamp(racer.y, WALL_MARGIN + racer.radius, ARENA_HEIGHT - WALL_MARGIN - racer.radius);
    }

    _resolveRacerCollisions() {
      const n = this.racers.length;
      for (let i = 0; i < n; i++) {
        const a = this.racers[i];
        if (a.qualified) continue;
        for (let j = i + 1; j < n; j++) {
          const b = this.racers[j];
          if (b.qualified || a.stageIndex !== b.stageIndex) continue;
          const minDist = a.radius + b.radius;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0.01 && d2 < minDist * minDist) {
            const d = Math.sqrt(d2);
            const overlap = (minDist - d) * 0.5;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;
            a.vx -= nx * 24;
            a.vy -= ny * 24;
            b.vx += nx * 24;
            b.vy += ny * 24;
          }
        }
      }
    }

    _checkStageObstacles(racer) {
      const stage = this.stages[racer.stageIndex];
      if (!stage) return;

      for (const obs of stage.obstacles) {
        if (obs.type === 'boost') {
          if (
            racer.x > obs.x &&
            racer.x < obs.x + obs.w &&
            racer.y > obs.y &&
            racer.y < obs.y + obs.h
          ) {
            racer.boostTimer = 0.55;
          }
          continue;
        }

        if (obs.type === 'slime') {
          if (
            racer.z < 10 &&
            racer.invulnTimer <= 0 &&
            racer.x > obs.x + 8 &&
            racer.x < obs.x + obs.w - 8 &&
            racer.y > obs.y + 8 &&
            racer.y < obs.y + obs.h - 8
          ) {
            this._resetRacerToCheckpoint(racer, 'SLIME_FALL');
            return;
          }
          continue;
        }

        if (obs.type === 'bumper') {
          const halfW = obs.w / 2;
          const halfH = obs.h / 2;
          const nearestX = clamp(racer.x, obs.x - halfW, obs.x + halfW);
          const nearestY = clamp(racer.y, obs.y - halfH, obs.y + halfH);
          const dx = racer.x - nearestX;
          const dy = racer.y - nearestY;
          const d2 = dx * dx + dy * dy;
          if (d2 < racer.radius * racer.radius) {
            const d = Math.sqrt(d2) || 1;
            const nx = dx / d;
            const ny = dy / d;
            racer.x = nearestX + nx * (racer.radius + 2);
            racer.y = nearestY + ny * (racer.radius + 2);
            racer.vx = nx * 260;
            racer.vy = ny * 260;
            racer.stunTimer = 0.22;
            if (racer.isHuman) {
              this.pushEvent('OBSTACLE_HIT', { x: racer.x, y: racer.y });
            }
          }
          continue;
        }

        if (obs.type === 'sweeper') {
          // Jumpable low rotating bar!
          if (racer.z >= 14) continue;
          const cos = Math.cos(obs.angle);
          const sin = Math.sin(obs.angle);
          const x1 = obs.cx - cos * obs.length;
          const y1 = obs.cy - sin * obs.length;
          const x2 = obs.cx + cos * obs.length;
          const y2 = obs.cy + sin * obs.length;

          const segDx = x2 - x1;
          const segDy = y2 - y1;
          const segLenSq = segDx * segDx + segDy * segDy;
          const t = clamp(((racer.x - x1) * segDx + (racer.y - y1) * segDy) / segLenSq, 0, 1);
          const projX = x1 + t * segDx;
          const projY = y1 + t * segDy;
          const dx = racer.x - projX;
          const dy = racer.y - projY;
          const hitDist = racer.radius + obs.thickness / 2;

          if (dx * dx + dy * dy < hitDist * hitDist) {
            const d = Math.hypot(dx, dy) || 1;
            const nx = dx / d;
            const ny = dy / d;
            racer.x = projX + nx * (hitDist + 3);
            racer.y = projY + ny * (hitDist + 3);
            racer.vx = nx * 310 - 90;
            racer.vy = ny * 310;
            racer.stunTimer = 0.28;
            if (racer.isHuman) {
              this.pushEvent('OBSTACLE_HIT', { x: racer.x, y: racer.y });
            }
          }
        }
      }
    }

    _checkStagePortals(racer) {
      const stage = this.stages[racer.stageIndex];
      if (!stage || racer.invulnTimer > 0) return;

      for (const portal of stage.portals) {
        const triggerDist = portal.radius + racer.radius * 0.45;
        if (distSq(racer.x, racer.y, portal.x, portal.y) <= triggerDist * triggerDist) {
          if (portal.isCorrect) {
            if (!racer.isHuman && !this.canBotEnterCorrectPortal(stage)) {
              // Soft bounce back for bot if cognitive window is still active
              racer.vx = -200;
              return;
            }
            this._handleCorrectPortal(racer, stage, portal);
          } else {
            this._handleWrongPortal(racer, stage, portal);
          }
          return;
        }
      }
    }

    _handleCorrectPortal(racer, stage, portal) {
      stage.portalEntries++;

      if (racer.isHuman) {
        const isFirstTry = stage.humanErrorsHere === 0;
        const adapt = this.math.recordSuccess(stage.problem, isFirstTry);

        let scoreDelta = 0;
        if (!this.isPractice) {
          const levelMult = stage.problem.level === 1 ? 1.0 : stage.problem.level === 2 ? 1.5 : 2.0;
          const basePts = isFirstTry ? 100 : 60;
          let streakBonus = 0;
          if (isFirstTry) {
            this.scoreStreak++;
            streakBonus = Math.min(5, this.scoreStreak - 1) * 25;
          } else {
            this.scoreStreak = 0;
          }
          const rawDelta = Math.round(basePts * levelMult) + streakBonus;
          scoreDelta = this.isRecovery ? Math.round(rawDelta * 0.5) : rawDelta;
          this.episodeScore += scoreDelta;
        }

        this.pushEvent('PORTAL_CORRECT', {
          x: portal.x,
          y: portal.y,
          color: stage.problem.element.color,
          stageIndex: stage.index,
          totalStages: this.stages.length,
          levelChanged: adapt.levelChanged,
          newLevel: adapt.newLevel,
          scoreDelta,
          totalScore: this.episodeScore
        });
      } else {
        this.pushEvent('BOT_PORTAL_ENTER', {
          x: portal.x,
          y: portal.y,
          color: stage.problem.element.color,
          stageIndex: stage.index,
          entries: stage.portalEntries,
          maxEntries: stage.maxEntries
        });
      }

      // Advance racer to next stage or qualify
      const isLastStage = stage.index === this.stages.length - 1;
      if (isLastStage) {
        racer.qualified = true;
        this.qualifiedIds.push(racer.id);
        racer.finishRank = this.qualifiedIds.length;
        if (racer.isHuman) {
          this.pushEvent(this.activeConfig.isFinal ? 'CROWN_WIN' : 'QUALIFIED', {
            rank: racer.finishRank,
            x: portal.x,
            y: portal.y
          });
        } else if (this.activeConfig.isFinal) {
          // A bot won the final crown!
          this._finishRound();
          return;
        }
      } else {
        racer.stageIndex++;
        const nextStage = this.stages[racer.stageIndex];
        racer.x = nextStage.checkpointX;
        racer.y = clamp(racer.y, WALL_MARGIN + 40, ARENA_HEIGHT - WALL_MARGIN - 40);
        racer.vx = 110;
        racer.vy = 0;
        racer.z = 0;
        racer.vz = 0;
        racer.invulnTimer = 0.65;

        if (racer.isHuman) {
          nextStage.humanEntered = true;
          nextStage.humanCognitiveTimer = 0;
        } else if (racer.botProfile) {
          racer.botProfile.currentTargetPortalIdx = null;
          racer.botProfile.thinkTimer = racer.botProfile.thinkDelay * (0.7 + Math.random() * 0.6);
        }
      }

      // Check 3-entry relocation & synchronous operation change (Episode mode only)
      if (!stage.isPractice && !stage.isFinalPortalStage && stage.portalEntries >= stage.maxEntries) {
        this._relocateStagePortals(stage);
      }
    }

    _relocateStagePortals(stage) {
      stage.relocationCount++;
      stage.portalEntries = 0;
      stage.bayIndex = (stage.bayIndex + 1) % PORTAL_BAY_OFFSETS.length;
      stage.problem = this.math.generateProblem({ isRecovery: stage.isRecovery });
      stage.portals = this._buildPortalsForStage(stage);
      stage.humanCognitiveTimer = 0;
      stage.relocationFlash = 1.6;

      // Reset bots still inside this stage so they re-evaluate the new operation
      for (const r of this.racers) {
        if (!r.isHuman && !r.qualified && r.stageIndex === stage.index && r.botProfile) {
          r.botProfile.currentTargetPortalIdx = null;
          r.botProfile.thinkTimer = 0.7 + Math.random() * 0.9;
        }
      }

      const human = this.getHuman();
      const affectsHuman = human && !human.qualified && human.stageIndex === stage.index;
      this.pushEvent('PORTAL_RELOCATED', {
        stageIndex: stage.index,
        bayIndex: stage.bayIndex,
        affectsHuman,
        newText: stage.problem.text
      });
    }

    _handleWrongPortal(racer, stage, portal) {
      portal.wrongFlash = 0.7;

      if (racer.isHuman) {
        stage.humanErrorsHere++;
        if (this.isPractice) {
          this.practiceErrors++;
          this.pushEvent('PORTAL_WRONG', {
            x: portal.x,
            y: portal.y,
            chosen: portal.value,
            levelChanged: 0,
            newLevel: this.math.level
          });
        } else {
          const adapt = this.math.recordError(stage.problem);
          this.scoreStreak = 0;
          const penalty = Math.min(this.episodeScore, 30);
          this.episodeScore -= penalty;
          this.pushEvent('PORTAL_WRONG', {
            x: portal.x,
            y: portal.y,
            chosen: portal.value,
            levelChanged: adapt.levelChanged,
            newLevel: adapt.newLevel,
            scoreDelta: -penalty,
            totalScore: this.episodeScore
          });
        }
        this._resetRacerToCheckpoint(racer, 'WRONG_PORTAL_RESET');
      } else {
        // Bot bounces back and re-thinks
        racer.vx = -260;
        racer.stunTimer = 0.45;
        if (racer.botProfile) {
          racer.botProfile.currentTargetPortalIdx = null;
          racer.botProfile.thinkTimer = 0.6;
        }
      }
    }

    _resetRacerToCheckpoint(racer, eventType) {
      const stage = this.stages[racer.stageIndex];
      if (racer.isHuman) {
        this.pushEvent(eventType, { x: racer.x, y: racer.y });
      }
      racer.x = stage.checkpointX;
      racer.y = ARENA_HEIGHT / 2 + (Math.random() - 0.5) * 60;
      racer.vx = 0;
      racer.vy = 0;
      racer.z = 0;
      racer.vz = 0;
      racer.stunTimer = 0.2;
      racer.invulnTimer = 0.85;
    }

    _finishRound() {
      if (this.state === 'ROUND_END') return;
      this.state = 'ROUND_END';

      const human = this.getHuman();
      const qualified = human.qualified;
      let medal = null;

      if (this.isPractice) {
        const panel = this.activePracticePanel;
        const timeLeft = this.roundTimeLeft;
        const reason = qualified
          ? `¡Completaste las ${panel.count} operaciones con ${Math.ceil(timeLeft)}s restantes y ${this.practiceErrors} error(es)!`
          : 'Se agotó la cuenta regresiva antes de completar el panel.';

        this.roundOutcome = {
          qualified,
          rank: qualified ? 1 : null,
          medal: qualified ? 'Práctica' : null,
          wonCrown: false,
          isRecovery: false,
          isFinal: false,
          isPractice: true,
          panelId: panel.id,
          nextPanelId: panel.nextId,
          timeLeft,
          timeLimit: panel.timeLimit,
          errors: this.practiceErrors,
          reason
        };

        this.pushEvent('ROUND_ENDED', { outcome: this.roundOutcome });
        return;
      }

      let roundBonus = 0;
      let timeBonus = 0;
      let medalBonus = 0;

      if (qualified) {
        if (this.isRecovery) {
          medal = 'Recuperado';
        } else if (human.finishRank === 1) {
          medal = this.activeConfig.isFinal ? 'Corona' : 'Oro';
        } else if (human.finishRank <= Math.ceil(this.activeConfig.qualifyLimit / 2)) {
          medal = 'Plata';
        } else {
          medal = 'Bronce';
        }
        if (!this.isRecovery) {
          this.roundMedals.push({ round: this.activeConfig.name, medal, rank: human.finishRank });
          timeBonus = Math.ceil(this.roundTimeLeft) * 5;
          medalBonus =
            medal === 'Corona' ? 500 : medal === 'Oro' ? 200 : medal === 'Plata' ? 120 : 60;
          roundBonus = timeBonus + medalBonus;
          this.episodeScore += roundBonus;
        }
      } else if (!this.isRecovery) {
        this.roundMedals.push({ round: this.activeConfig.name, medal: 'Eliminado', rank: null });
      }

      let reason = '';
      if (qualified) {
        if (this.activeConfig.isFinal) reason = '¡Ganaste la Corona de Elemento: X!';
        else if (this.isRecovery) reason = '¡Refuerzo completado! Vuelves al episodio principal.';
        else reason = `Clasificaste en ${human.finishRank}.º lugar de ${this.activeConfig.qualifyLimit} cupos.`;
      } else {
        if (this.activeConfig.isFinal) {
          reason = 'Un bot alcanzó la corona primero. ¡Buen intento en la final!';
        } else if (this.roundTimeLeft <= 0) {
          reason = 'Se agotó el tiempo de la ronda.';
        } else {
          reason = 'Se llenaron todos los cupos de clasificación.';
        }
      }

      this.roundOutcome = {
        qualified,
        rank: human.finishRank,
        medal,
        wonCrown: qualified && this.activeConfig.isFinal,
        isRecovery: this.isRecovery,
        isFinal: this.activeConfig.isFinal,
        roundBonus,
        timeBonus,
        medalBonus,
        totalScore: this.episodeScore,
        reason
      };

      this.pushEvent('ROUND_ENDED', { outcome: this.roundOutcome });
    }
  }

  EX.ARENA_HEIGHT = ARENA_HEIGHT;
  EX.WALL_MARGIN = WALL_MARGIN;
  EX.STAGE_LENGTH = STAGE_LENGTH;
  EX.PORTAL_BAY_OFFSETS = PORTAL_BAY_OFFSETS;
  EX.ROUND_CONFIGS = ROUND_CONFIGS;
  EX.GameEngine = GameEngine;
})(window);
