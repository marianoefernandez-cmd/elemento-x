(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});
  const STORAGE_KEY = 'elementoX_adventure_v2';

  const BASE_MAX_HP = 120;

  const FORGE_COSMETICS = [
    // ===== 🔨 FORJA (Armas metálicas, cascos blindados, escudos/auras) =====
    {
      id: 'pick_lava',
      workshop: 'forja',
      reqLevel: 1,
      slot: 'weapon',
      name: 'Pico de Obsidiana',
      icon: '⛏️',
      desc: 'Forjado en el Volcán (−) · +1 suerte d20 y golpe ±25.',
      costGold: 55,
      costGems: { '-': 3 },
      d20Bonus: 1,
      unlocksHeavy25: true
    },
    {
      id: 'hammer_titan',
      workshop: 'forja',
      reqLevel: 2,
      slot: 'weapon',
      name: 'Martillo Prisma',
      icon: '🔨',
      desc: 'Requiere Suma (+) y Resta (−) · +1 suerte d20 y golpe ±25.',
      costGold: 85,
      costGems: { '+': 3, '-': 2 },
      d20Bonus: 1,
      unlocksHeavy25: true
    },
    {
      id: 'hat_viking',
      workshop: 'forja',
      reqLevel: 2,
      slot: 'hat',
      name: 'Casco Elemental',
      icon: '🪖',
      desc: 'Yelmo blindado de Resta (−) y Multiplicación (×) · +1 suerte d20.',
      costGold: 105,
      costGems: { '-': 3, '×': 2 },
      d20Bonus: 1
    },
    {
      id: 'sword_gold',
      workshop: 'forja',
      reqLevel: 3,
      slot: 'weapon',
      name: 'Espada Rayo X',
      icon: '🗡️',
      desc: 'Hoja dorada de la Torre (×) · +2 suerte d20 y golpe ±25.',
      costGold: 110,
      costGems: { '×': 4 },
      d20Bonus: 2,
      unlocksHeavy25: true
    },
    {
      id: 'aura_spark',
      workshop: 'forja',
      reqLevel: 3,
      slot: 'aura',
      name: 'Aura Eléctrica',
      icon: '⚡',
      desc: 'Chispas metálicas de la Torre (×).',
      costGold: 75,
      costGems: { '×': 3 },
      d20Bonus: 0
    },
    {
      id: 'aura_crown',
      workshop: 'forja',
      reqLevel: 5,
      slot: 'aura',
      name: 'Corona de Maestro',
      icon: '🏆',
      desc: 'Pieza suprema de Multiplicación (×) y División (÷) · +2 suerte d20.',
      costGold: 180,
      costGems: { '×': 4, '÷': 4 },
      d20Bonus: 2
    },

    // ===== 🪵 CARPINTERÍA (Báculos, tallados, auras cristalinas/místicas) =====
    {
      id: 'staff_oak',
      workshop: 'carpinteria',
      reqLevel: 1,
      slot: 'weapon',
      name: 'Vara de Roble (+)',
      icon: '🪵',
      desc: 'Tallada con gemas de la Pradera (+) · +1 suerte d20.',
      costGold: 45,
      costGems: { '+': 2 },
      d20Bonus: 1,
      unlocksHeavy25: false
    },
    {
      id: 'aura_frost',
      workshop: 'carpinteria',
      reqLevel: 2,
      slot: 'aura',
      name: 'Aura Glacial',
      icon: '❄️',
      desc: 'Tótem celeste de Suma (+) y División (÷) · +1 suerte d20.',
      costGold: 95,
      costGems: { '+': 2, '÷': 2 },
      d20Bonus: 1
    },
    {
      id: 'staff_arcane',
      workshop: 'carpinteria',
      reqLevel: 3,
      slot: 'weapon',
      name: 'Báculo Arcano',
      icon: '🔮',
      desc: 'Madera rúnica de la Mazmorra (÷) · +3 suerte d20 y golpe ±25.',
      costGold: 150,
      costGems: { '÷': 4 },
      d20Bonus: 3,
      unlocksHeavy25: true
    },
    {
      id: 'aura_arcane',
      workshop: 'carpinteria',
      reqLevel: 4,
      slot: 'aura',
      name: 'Aura Estelar',
      icon: '✨',
      desc: 'Anillo arcano tallado en División (÷) · +1 suerte d20.',
      costGold: 120,
      costGems: { '÷': 4 },
      d20Bonus: 1
    },
    {
      id: 'hat_halo',
      workshop: 'carpinteria',
      reqLevel: 4,
      slot: 'hat',
      name: 'Diadema Solar',
      icon: '💫',
      desc: 'Halo luminoso de Suma (+) y División (÷) · +2 suerte d20.',
      costGold: 145,
      costGems: { '+': 2, '÷': 3 },
      d20Bonus: 2
    },

    // ===== 🧵 SASTRERÍA (Capas, sombreros, bandanas) =====
    {
      id: 'hat_bandana',
      workshop: 'sastreria',
      reqLevel: 1,
      slot: 'hat',
      name: 'Bandana Veloz',
      icon: '🎀',
      desc: 'Cinta tejida en la Pradera (+), visible en los 3 modos.',
      costGold: 45,
      costGems: { '+': 2 },
      d20Bonus: 0
    },
    {
      id: 'cape_cyan',
      workshop: 'sastreria',
      reqLevel: 1,
      slot: 'cape',
      name: 'Capa del Viento (+)',
      icon: '🧣',
      desc: 'Tela ligera de la Pradera (+) equipada en los 3 modos.',
      costGold: 60,
      costGems: { '+': 3 },
      d20Bonus: 0
    },
    {
      id: 'cape_emerald',
      workshop: 'sastreria',
      reqLevel: 2,
      slot: 'cape',
      name: 'Capa Bosque',
      icon: '🍃',
      desc: 'Tejido esmeralda de Suma (+) y Multiplicación (×) · +1 suerte d20.',
      costGold: 75,
      costGems: { '+': 2, '×': 2 },
      d20Bonus: 1
    },
    {
      id: 'hat_wizard',
      workshop: 'sastreria',
      reqLevel: 2,
      slot: 'hat',
      name: 'Sombrero Estelar',
      icon: '🎩',
      desc: 'Confeccionado con (×) y (÷) · +1 suerte d20.',
      costGold: 80,
      costGems: { '×': 2, '÷': 2 },
      d20Bonus: 1
    },
    {
      id: 'cape_flame',
      workshop: 'sastreria',
      reqLevel: 3,
      slot: 'cape',
      name: 'Capa Fénix (−)',
      icon: '🔥',
      desc: 'Manto ígneo del Volcán (−) · +1 suerte d20.',
      costGold: 95,
      costGems: { '-': 4 },
      d20Bonus: 1
    },
    {
      id: 'cape_royal',
      workshop: 'sastreria',
      reqLevel: 4,
      slot: 'cape',
      name: 'Capa Real X',
      icon: '👑',
      desc: 'Manto de las 4 operaciones (+, −, ×, ÷) · +1 suerte d20.',
      costGold: 150,
      costGems: { '+': 2, '-': 2, '×': 2, '÷': 2 },
      d20Bonus: 1
    },

    // ===== MODERNOS / URBANOS / DEPORTIVOS (Gorras, Guantes, Zapatillas, Mochila, Auriculares) =====
    {
      id: 'hat_cap',
      workshop: 'sastreria',
      reqLevel: 1,
      slot: 'hat',
      name: 'Gorra Urbana',
      icon: '🧢',
      desc: 'Gorra con visera clásica · obtenida con gemas de Suma (+).',
      costGold: 40,
      costGems: { '+': 2 },
      d20Bonus: 0
    },
    {
      id: 'hat_headphones',
      workshop: 'forja',
      reqLevel: 2,
      slot: 'hat',
      name: 'Auriculares Pro',
      icon: '🎧',
      desc: 'Estilo gamer moderno · +1 suerte d20 con gemas (×) y (+).',
      costGold: 75,
      costGems: { '+': 1, '×': 2 },
      d20Bonus: 1
    },
    {
      id: 'hat_shades',
      workshop: 'carpinteria',
      reqLevel: 2,
      slot: 'hat',
      name: 'Gafas de Sol',
      icon: '🕶️',
      desc: 'Look relajado urbano · gemas de Resta (−) y Multiplicación (×).',
      costGold: 65,
      costGems: { '-': 2, '×': 1 },
      d20Bonus: 0
    },
    {
      id: 'gloves_sport',
      workshop: 'sastreria',
      reqLevel: 1,
      slot: 'gloves',
      name: 'Guantes Deportivos',
      icon: '🧤',
      desc: 'Guantes rojos y blancos · gemas de Suma (+) y Resta (−).',
      costGold: 50,
      costGems: { '+': 2, '-': 1 },
      d20Bonus: 0
    },
    {
      id: 'gloves_cyber',
      workshop: 'forja',
      reqLevel: 3,
      slot: 'gloves',
      name: 'Guantes Neón',
      icon: '🥊',
      desc: 'Guantes luminosos cian · +1 suerte d20 con (×) y (÷).',
      costGold: 95,
      costGems: { '×': 2, '÷': 2 },
      d20Bonus: 1
    },
    {
      id: 'shoes_sneakers',
      workshop: 'sastreria',
      reqLevel: 1,
      slot: 'shoes',
      name: 'Zapatillas Turbo',
      icon: '👟',
      desc: 'Zapatillas urbanas con suela blanca · gemas de Suma (+).',
      costGold: 55,
      costGems: { '+': 3 },
      d20Bonus: 0
    },
    {
      id: 'shoes_skates',
      workshop: 'forja',
      reqLevel: 3,
      slot: 'shoes',
      name: 'Patines Rayo',
      icon: '🛼',
      desc: 'Patines deportivos de velocidad · +1 suerte d20 con (×) y (−).',
      costGold: 110,
      costGems: { '-': 2, '×': 3 },
      d20Bonus: 1
    },
    {
      id: 'cape_backpack',
      workshop: 'carpinteria',
      reqLevel: 1,
      slot: 'cape',
      name: 'Mochila Urbana',
      icon: '🎒',
      desc: 'Mochila escolar/exploradora · gemas de Suma (+) y Resta (−).',
      costGold: 60,
      costGems: { '+': 2, '-': 2 },
      d20Bonus: 0
    },
    {
      id: 'aura_music',
      workshop: 'carpinteria',
      reqLevel: 3,
      slot: 'aura',
      name: 'Aura Musical',
      icon: '🎵',
      desc: 'Notas y ondas orbitales · +1 suerte d20 con División (÷).',
      costGold: 100,
      costGems: { '÷': 3 },
      d20Bonus: 1
    }
  ];

  const SHOP_ITEMS = [
    {
      id: 'potion_hp',
      name: 'Poción de Vida',
      icon: '🧪',
      desc: 'Recupera +45 HP al instante en Aventura.',
      costGold: 25,
      costGems: {}
    }
  ];

  const MISSION_POOL = [
    { id: 'm_volcan_3', event: 'adv_clear_-', target: 3, title: 'Volcán exacto', desc: 'Lleva a 0 exacto 3 rocas/enemigos en el Volcán (−)', rewardGold: 40, rewardGemOp: '-', rewardGems: 3 },
    { id: 'm_pradera_3', event: 'adv_clear_+', target: 3, title: 'Carga perfecta', desc: 'Carga exactamente 3 cristales en la Pradera (+)', rewardGold: 40, rewardGemOp: '+', rewardGems: 3 },
    { id: 'm_torre_3', event: 'adv_clear_×', target: 3, title: 'Maestro de factores', desc: 'Rompe 3 tótems en la Torre (×)', rewardGold: 45, rewardGemOp: '×', rewardGems: 3 },
    { id: 'm_mazmorra_3', event: 'adv_clear_÷', target: 3, title: 'Cortes exactos', desc: 'Reduce a 1 exacto 3 espejos en la Mazmorra (÷)', rewardGold: 50, rewardGemOp: '÷', rewardGems: 3 },
    { id: 'm_practice_1', event: 'practice_win', target: 1, title: 'Entrenamiento diario', desc: 'Supera 1 panel en Modo Práctica', rewardGold: 35, rewardGemOp: '+', rewardGems: 2 },
    { id: 'm_race_r2', event: 'race_r2', target: 1, title: 'Corredor veloz', desc: 'Clasifica en Ronda 2 o Final en Modo Episodio', rewardGold: 55, rewardGemOp: '×', rewardGems: 2 },
    { id: 'm_d20_rare', event: 'd20_rare_plus', target: 2, title: 'Suerte del d20', desc: 'Obtén 2 premios Raros, Épicos o Legendarios en el d20', rewardGold: 45, rewardGemOp: '÷', rewardGems: 2 },
    { id: 'm_forge_1', event: 'forge_craft', target: 1, title: 'Artesano de Nexus', desc: 'Forja 1 accesorio o arma en la Forja', rewardGold: 50, rewardGemOp: '-', rewardGems: 2 }
  ];

  const LOOT_TIERS = [
    { key: 'common', min: 1, max: 11, label: 'COMÚN', color: '#94a3b8', goldMult: 1.0, extraGems: 0 },
    { key: 'rare', min: 12, max: 16, label: 'RARO', color: '#38bdf8', goldMult: 1.5, extraGems: 1 },
    { key: 'epic', min: 17, max: 19, label: 'ÉPICO', color: '#c084fc', goldMult: 2.0, extraGems: 2 },
    { key: 'legendary', min: 20, max: 20, label: 'LEGENDARIO', color: '#facc15', goldMult: 3.0, extraGems: 3 }
  ];

  function createInitialMissions() {
    return [
      { ...MISSION_POOL[0], progress: 0 },
      { ...MISSION_POOL[4], progress: 0 },
      { ...MISSION_POOL[5], progress: 0 }
    ];
  }

  function createDefaultProfile() {
    return {
      level: 1,
      xp: 0,
      gold: 60,
      gems: { '+': 0, '-': 0, '×': 0, '÷': 0 },
      potionsHp: 2,
      hp: BASE_MAX_HP,
      ownedCosmetics: [],
      ownedAvatars: [],
      equipped: { weapon: null, cape: null, aura: null, hat: null },
      missions: createInitialMissions(),
      completedMissionsCount: 0,
      totalClearedNodes: 0
    };
  }

  class AdventureStore {
    constructor() {
      this.data = this._load();
      this.syncCaps();
    }

    _load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const def = createDefaultProfile();
          return {
            ...def,
            ...parsed,
            gems: { '+': 0, '-': 0, '×': 0, '÷': 0, ...(parsed.gems || {}) },
            equipped: { weapon: null, cape: null, aura: null, hat: null, ...(parsed.equipped || {}) },
            ownedCosmetics: Array.isArray(parsed.ownedCosmetics) ? parsed.ownedCosmetics : [],
            ownedAvatars: Array.isArray(parsed.ownedAvatars) ? parsed.ownedAvatars : [],
            missions:
              Array.isArray(parsed.missions) && parsed.missions.length === 3
                ? parsed.missions
                : createInitialMissions()
          };
        }
        // Migrate gold/gems from v1 if present
        const legacy = localStorage.getItem('elementoX_adventure_v1');
        if (legacy) {
          const old = JSON.parse(legacy);
          const def = createDefaultProfile();
          def.gold = Math.max(def.gold, old.gold || 0);
          def.level = old.level || 1;
          def.xp = old.xp || 0;
          def.gems = { '+': 0, '-': 0, '×': 0, '÷': 0, ...(old.gems || {}) };
          def.potionsHp = Math.max(2, old.potionsHp || 2);
          return def;
        }
      } catch (_) {
        // Ignore storage errors
      }
      return createDefaultProfile();
    }

    _save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (_) {
        // Ignore storage errors
      }
    }

    getMaxHp() {
      return BASE_MAX_HP + (this.data.level - 1) * 14;
    }

    getXpForNextLevel() {
      return 60 + (this.data.level - 1) * 45;
    }

    getEquippedCosmetics() {
      return { ...this.data.equipped };
    }

    hasHeavy25Unlocked() {
      const wId = this.data.equipped.weapon;
      if (!wId) return false;
      const item = FORGE_COSMETICS.find((c) => c.id === wId);
      return Boolean(item && item.unlocksHeavy25);
    }

    getD20LuckBonus() {
      let bonus = 0;
      ['weapon', 'cape', 'aura', 'hat', 'gloves', 'shoes'].forEach((slot) => {
        const id = this.data.equipped[slot];
        if (!id) return;
        const item = FORGE_COSMETICS.find((c) => c.id === id);
        if (item && item.d20Bonus) bonus += item.d20Bonus;
      });
      return bonus;
    }

    syncCaps() {
      this.data.hp = Math.min(this.data.hp, this.getMaxHp());
      if (this.data.hp <= 0) this.data.hp = this.getMaxHp();
    }

    fullRestore() {
      this.data.hp = this.getMaxHp();
      this._save();
    }

    // Unified d20 Variable Reinforcement Roll across all 3 modes!
    rollD20Loot(baseGold, opKey, baseGems = 1, xpGain = 20) {
      const rawRoll = Math.floor(Math.random() * 20) + 1;
      const luck = this.getD20LuckBonus();
      const effectiveRoll = rawRoll === 20 ? 20 : Math.min(20, rawRoll + luck);
      const tier = LOOT_TIERS.find((t) => effectiveRoll >= t.min && effectiveRoll <= t.max) || LOOT_TIERS[0];

      const goldGain = Math.round(baseGold * tier.goldMult);
      const gemGain = baseGems + tier.extraGems;

      this.data.gold += goldGain;
      if (opKey && this.data.gems[opKey] !== undefined) {
        this.data.gems[opKey] += gemGain;
      } else {
        // Mixed bonus (e.g. Crown chest)
        ['+', '-', '×', '÷'].forEach((k) => {
          this.data.gems[k] += Math.max(1, Math.floor(gemGain / 2));
        });
      }

      // Natural 20 / Legendary bonus: +1 extra gem of every other element!
      if (tier.key === 'legendary') {
        ['+', '-', '×', '÷'].forEach((k) => {
          if (k !== opKey) this.data.gems[k] += 1;
        });
      }

      // XP & Level up
      let leveledUp = false;
      if (xpGain > 0) {
        this.data.xp += xpGain;
        while (this.data.level < 15 && this.data.xp >= this.getXpForNextLevel()) {
          this.data.xp -= this.getXpForNextLevel();
          this.data.level++;
          leveledUp = true;
          this.fullRestore();
        }
      }

      const completedMissions = [];
      if (tier.key !== 'common') {
        completedMissions.push(...this.recordMissionEvent('d20_rare_plus', 1));
      }

      this._save();
      return {
        rawRoll,
        effectiveRoll,
        luck,
        tier,
        goldGain,
        gemGain,
        opKey,
        leveledUp,
        newLevel: this.data.level,
        completedMissions
      };
    }

    recordMissionEvent(eventType, amount = 1) {
      const newlyCompleted = [];
      for (let i = 0; i < this.data.missions.length; i++) {
        const m = this.data.missions[i];
        if (m.event === eventType) {
          m.progress = Math.min(m.target, m.progress + amount);
          if (m.progress >= m.target) {
            // Auto-claim reward and rotate to a fresh micro-mission
            this.data.gold += m.rewardGold;
            if (m.rewardGemOp && this.data.gems[m.rewardGemOp] !== undefined) {
              this.data.gems[m.rewardGemOp] += m.rewardGems;
            }
            this.data.completedMissionsCount++;
            newlyCompleted.push({ ...m });
            this.data.missions[i] = this._pickReplacementMission(m.id);
          }
        }
      }
      if (newlyCompleted.length > 0) this._save();
      return newlyCompleted;
    }

    _pickReplacementMission(excludeId) {
      const activeIds = new Set(this.data.missions.map((m) => m.id));
      activeIds.add(excludeId);
      const candidates = MISSION_POOL.filter((m) => !activeIds.has(m.id));
      const pool = candidates.length > 0 ? candidates : MISSION_POOL;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      return { ...chosen, progress: 0 };
    }

    // Practice completion -> guaranteed base + d20 variable bonus + mission progress
    addPracticeReward(opKey, stars = 1) {
      const baseGold = stars >= 3 ? 22 : 15;
      const baseGems = stars >= 3 ? 2 : 1;
      const roll = this.rollD20Loot(baseGold, opKey, baseGems, 15);
      const mDone = this.recordMissionEvent('practice_win', 1);
      roll.completedMissions.push(...mDone);
      return roll;
    }

    // Race chest (Round 2 or Final Crown) -> guaranteed base + d20 chest roll + mission progress
    addRaceChestReward(roundIndex, wonCrown) {
      if (!wonCrown && roundIndex < 1) return null;
      const baseGold = wonCrown ? 75 : 35;
      const baseGems = wonCrown ? 3 : 2;
      const ops = ['+', '-', '×', '÷'];
      const opKey = wonCrown ? null : ops[Math.floor(Math.random() * ops.length)];
      const roll = this.rollD20Loot(baseGold, opKey, baseGems, wonCrown ? 45 : 25);
      if (wonCrown) this.data.potionsHp += 1;
      const mDone = this.recordMissionEvent('race_r2', 1);
      roll.completedMissions.push(...mDone);
      this._save();
      return roll;
    }

    canAfford(costGold, costGems = {}) {
      if (this.data.gold < costGold) return false;
      for (const [op, qty] of Object.entries(costGems)) {
        if ((this.data.gems[op] || 0) < qty) return false;
      }
      return true;
    }

    isCosmeticOwned(id) {
      return this.data.ownedCosmetics.includes(id);
    }

    craftOrEquipCosmetic(id) {
      const item = FORGE_COSMETICS.find((c) => c.id === id);
      if (!item) return { ok: false };

      // Toggle equip if already owned
      if (this.isCosmeticOwned(id)) {
        const alreadyEquipped = this.data.equipped[item.slot] === id;
        this.data.equipped[item.slot] = alreadyEquipped ? null : id;
        this._save();
        return { ok: true, action: alreadyEquipped ? 'unequipped' : 'equipped', item, completedMissions: [] };
      }

      if (this.data.level < (item.reqLevel || 1)) return { ok: false, reason: 'level' };
      if (!this.canAfford(item.costGold, item.costGems)) return { ok: false };

      this.data.gold -= item.costGold;
      for (const [op, qty] of Object.entries(item.costGems)) {
        this.data.gems[op] -= qty;
      }
      this.data.ownedCosmetics.push(id);
      this.data.equipped[item.slot] = id;
      const completedMissions = this.recordMissionEvent('forge_craft', 1);
      this._save();
      return { ok: true, action: 'crafted', item, completedMissions };
    }

    buyPotionHp() {
      if (this.data.gold < 25) return { ok: false };
      this.data.gold -= 25;
      this.data.potionsHp++;
      this._save();
      return { ok: true };
    }

    usePotionHp() {
      if (this.data.potionsHp <= 0 || this.data.hp >= this.getMaxHp()) return 0;
      this.data.potionsHp--;
      const before = this.data.hp;
      this.data.hp = Math.min(this.getMaxHp(), this.data.hp + 45);
      this._save();
      return this.data.hp - before;
    }

    applyDamage(amount) {
      const dmg = Math.max(4, Math.round(amount));
      this.data.hp = Math.max(0, this.data.hp - dmg);
      this._save();
      return { dmg, defeated: this.data.hp <= 0 };
    }

    isAvatarUnlocked(preset) {
      if (!preset || !preset.unlock) return true;
      if (this.data.ownedAvatars.includes(preset.id)) return true;
      // Mission-only unlocks automatically open once completedMissionsCount reaches requirement
      const u = preset.unlock;
      if (!u.gold && (!u.gems || Object.keys(u.gems).length === 0) && u.missions > 0) {
        return this.data.completedMissionsCount >= u.missions;
      }
      return false;
    }

    canUnlockAvatar(preset) {
      if (this.isAvatarUnlocked(preset)) return true;
      const u = preset.unlock;
      if (u.missions && this.data.completedMissionsCount < u.missions) return false;
      return this.canAfford(u.gold || 0, u.gems || {});
    }

    unlockAvatar(preset) {
      if (!preset || !preset.unlock) return { ok: true };
      if (this.isAvatarUnlocked(preset)) return { ok: true };
      if (!this.canUnlockAvatar(preset)) return { ok: false };
      const u = preset.unlock;
      if (u.gold) this.data.gold -= u.gold;
      if (u.gems) {
        for (const [op, qty] of Object.entries(u.gems)) {
          this.data.gems[op] = (this.data.gems[op] || 0) - qty;
        }
      }
      this.data.ownedAvatars.push(preset.id);
      this._save();
      return { ok: true };
    }

    save() {
      this._save();
    }
  }

  EX.FORGE_COSMETICS = FORGE_COSMETICS;
  EX.SHOP_ITEMS = SHOP_ITEMS;
  EX.AdventureStore = AdventureStore;
})(window);
