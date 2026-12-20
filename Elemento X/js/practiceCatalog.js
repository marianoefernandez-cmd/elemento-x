(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});
  const STORAGE_KEY = 'elementoX_practice_progress_v1';

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffleNonConsecutive(arr) {
    const copy = arr.slice();
    // Fisher-Yates shuffle, then ensure it's not strictly ascending 1..10
    for (let attempt = 0; attempt < 6; attempt++) {
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      let consecutivePairs = 0;
      for (let i = 1; i < copy.length; i++) {
        if (copy[i] === copy[i - 1] + 1) consecutivePairs++;
      }
      if (consecutivePairs <= 2) break;
    }
    return copy;
  }

  function buildAddOperands(tier, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      let a = 2;
      let b = 2;
      if (tier === 1) {
        // Up to 20 without carrying
        const aTens = randInt(0, 1);
        const aOnes = randInt(1, 8);
        a = aTens * 10 + aOnes;
        const bOnes = randInt(1, Math.max(1, 9 - aOnes));
        const bTens = aTens === 0 ? randInt(0, 1) : 0;
        b = bTens * 10 + bOnes;
      } else if (tier === 2) {
        // Up to 30 with carrying
        a = randInt(6, 22);
        b = randInt(4, Math.max(4, 30 - a));
      } else if (tier === 3) {
        // Up to 50
        a = randInt(12, 38);
        b = randInt(7, Math.max(7, 50 - a));
      } else if (tier === 4) {
        // Up to 100
        a = randInt(22, 74);
        b = randInt(13, Math.max(13, 100 - a));
      } else {
        // Fast challenge up to 100
        a = randInt(28, 79);
        b = randInt(15, Math.max(15, 100 - a));
      }
      list.push({ a, b, opKey: '+' });
    }
    return list;
  }

  function buildSubOperands(tier, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      let a = 10;
      let b = 4;
      if (tier === 1) {
        // Up to 20 without borrowing
        const aOnes = randInt(2, 9);
        a = 10 + aOnes;
        const bTens = randInt(0, 1);
        const bOnes = randInt(1, Math.max(1, aOnes - (bTens === 1 ? 1 : 0)));
        b = Math.max(1, bTens * 10 + bOnes);
      } else if (tier === 2) {
        // Up to 30 with borrowing
        a = randInt(14, 30);
        b = randInt(5, a - 2);
      } else if (tier === 3) {
        // Up to 50
        a = randInt(24, 50);
        b = randInt(8, a - 4);
      } else if (tier === 4) {
        // Up to 100
        a = randInt(42, 100);
        b = randInt(14, a - 6);
      } else {
        // Fast challenge up to 100
        a = randInt(50, 100);
        b = randInt(17, a - 8);
      }
      list.push({ a, b, opKey: '-' });
    }
    return list;
  }

  function buildTableOperands(opKey, table, mode, count) {
    const factors = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const seq = mode === 'seq' ? factors : shuffleNonConsecutive(factors);
    return seq.slice(0, count).map((f) => {
      if (opKey === '×') {
        return { a: table, b: f, opKey: '×' };
      }
      // Exact division by table: (table * f) ÷ table = f
      return { a: table * f, b: table, opKey: '÷' };
    });
  }

  function buildMixedTableOperands(opKey, minTable, maxTable, count) {
    const list = [];
    let lastSig = '';
    for (let i = 0; i < count; i++) {
      let t = randInt(minTable, maxTable);
      let f = randInt(1, 10);
      let sig = `${t}_${f}`;
      if (sig === lastSig) {
        f = (f % 10) + 1;
        sig = `${t}_${f}`;
      }
      lastSig = sig;
      if (opKey === '×') {
        list.push({ a: t, b: f, opKey: '×' });
      } else {
        list.push({ a: t * f, b: t, opKey: '÷' });
      }
    }
    return list;
  }

  function createAllPanels() {
    const panels = [];

    // ---- SUMA (+) up to 100 ----
    const addSpecs = [
      { id: 'add_1', title: 'Nivel 1 · Hasta 20', desc: 'Sumas sin llevada hasta 20 (sin obstáculos)', tier: 1, count: 6, timeLimit: 55, obstacleTier: 0, requires: [] },
      { id: 'add_2', title: 'Nivel 2 · Hasta 30', desc: 'Sumas con llevada hasta 30', tier: 2, count: 7, timeLimit: 65, obstacleTier: 1, requires: ['add_1'] },
      { id: 'add_3', title: 'Nivel 3 · Hasta 50', desc: 'Sumas de dos cifras hasta 50', tier: 3, count: 8, timeLimit: 70, obstacleTier: 2, requires: ['add_2'] },
      { id: 'add_4', title: 'Nivel 4 · Hasta 100', desc: 'Sumas completas hasta 100', tier: 4, count: 8, timeLimit: 75, obstacleTier: 2, requires: ['add_3'] },
      { id: 'add_5', title: 'Nivel 5 · Desafío 100', desc: '10 sumas rápidas hasta 100', tier: 5, count: 10, timeLimit: 75, obstacleTier: 3, requires: ['add_4'] }
    ];
    addSpecs.forEach((s, idx) => {
      panels.push({
        ...s,
        opKey: '+',
        phase: 'progressive',
        phaseLabel: 'Progresión hasta 100',
        nextId: addSpecs[idx + 1] ? addSpecs[idx + 1].id : null,
        generateOperands: () => buildAddOperands(s.tier, s.count)
      });
    });

    // ---- RESTA (−) up to 100 ----
    const subSpecs = [
      { id: 'sub_1', title: 'Nivel 1 · Hasta 20', desc: 'Restas sin préstamo hasta 20 (sin obstáculos)', tier: 1, count: 6, timeLimit: 55, obstacleTier: 0, requires: [] },
      { id: 'sub_2', title: 'Nivel 2 · Hasta 30', desc: 'Restas con préstamo hasta 30', tier: 2, count: 7, timeLimit: 65, obstacleTier: 1, requires: ['sub_1'] },
      { id: 'sub_3', title: 'Nivel 3 · Hasta 50', desc: 'Restas de dos cifras hasta 50', tier: 3, count: 8, timeLimit: 70, obstacleTier: 2, requires: ['sub_2'] },
      { id: 'sub_4', title: 'Nivel 4 · Hasta 100', desc: 'Restas completas hasta 100', tier: 4, count: 8, timeLimit: 75, obstacleTier: 2, requires: ['sub_3'] },
      { id: 'sub_5', title: 'Nivel 5 · Desafío 100', desc: '10 restas rápidas hasta 100', tier: 5, count: 10, timeLimit: 75, obstacleTier: 3, requires: ['sub_4'] }
    ];
    subSpecs.forEach((s, idx) => {
      panels.push({
        ...s,
        opKey: '-',
        phase: 'progressive',
        phaseLabel: 'Progresión hasta 100',
        nextId: subSpecs[idx + 1] ? subSpecs[idx + 1].id : null,
        generateOperands: () => buildSubOperands(s.tier, s.count)
      });
    });

    // ---- MULTIPLICACIÓN (×) & DIVISIÓN (÷): Consecutivas -> Alternadas -> Mezcladas ----
    const tableOps = [
      { opKey: '×', prefix: 'mul', label: 'Tabla del', baseTime: 75 },
      { opKey: '÷', prefix: 'div', label: 'División por', baseTime: 80 }
    ];

    tableOps.forEach(({ opKey, prefix, label, baseTime }) => {
      // Phase 1: Consecutive (Tables 1 to 10)
      for (let t = 1; t <= 10; t++) {
        panels.push({
          id: `${prefix}_seq_${t}`,
          opKey,
          phase: 'seq',
          phaseLabel: 'Fase 1 · Consecutivas',
          table: t,
          title: `${label} ${t}`,
          desc: opKey === '×' ? `${t}×1 hasta ${t}×10 en orden` : `Cocientes 1 a 10 en orden`,
          count: 10,
          timeLimit: baseTime,
          obstacleTier: t <= 3 ? 0 : t <= 7 ? 1 : 2,
          requires: t === 1 ? [] : [`${prefix}_seq_${t - 1}`],
          nextId: t < 10 ? `${prefix}_seq_${t + 1}` : `${prefix}_alt_1`,
          generateOperands: () => buildTableOperands(opKey, t, 'seq', 10)
        });
      }

      // Phase 2: Alternated / Shuffled (Tables 1 to 10)
      // Each table's alternated mode unlocks as soon as its consecutive table is cleared
      for (let t = 1; t <= 10; t++) {
        panels.push({
          id: `${prefix}_alt_${t}`,
          opKey,
          phase: 'alt',
          phaseLabel: 'Fase 2 · Alternadas',
          table: t,
          title: `${label} ${t}`,
          desc: opKey === '×' ? `Tabla del ${t} en orden salteado` : `División por ${t} salteada`,
          count: 10,
          timeLimit: baseTime,
          obstacleTier: t <= 5 ? 1 : 2,
          requires: [`${prefix}_seq_${t}`],
          nextId: t < 10 ? `${prefix}_alt_${t + 1}` : `${prefix}_mix_1_5`,
          generateOperands: () => buildTableOperands(opKey, t, 'alt', 10)
        });
      }

      // Phase 3: Mixed (1-5, 6-10, All 1-10)
      panels.push({
        id: `${prefix}_mix_1_5`,
        opKey,
        phase: 'mix',
        phaseLabel: 'Fase 3 · Todas Mezcladas',
        title: 'Mezcla Tablas 1–5',
        desc: 'Tablas del 1 al 5 combinadas al azar',
        count: 10,
        timeLimit: baseTime,
        obstacleTier: 2,
        requires: [`${prefix}_alt_1`, `${prefix}_alt_2`, `${prefix}_alt_3`, `${prefix}_alt_4`, `${prefix}_alt_5`],
        nextId: `${prefix}_mix_6_10`,
        generateOperands: () => buildMixedTableOperands(opKey, 1, 5, 10)
      });

      panels.push({
        id: `${prefix}_mix_6_10`,
        opKey,
        phase: 'mix',
        phaseLabel: 'Fase 3 · Todas Mezcladas',
        title: 'Mezcla Tablas 6–10',
        desc: 'Tablas del 6 al 10 combinadas al azar',
        count: 10,
        timeLimit: baseTime + 5,
        obstacleTier: 3,
        requires: [`${prefix}_alt_6`, `${prefix}_alt_7`, `${prefix}_alt_8`, `${prefix}_alt_9`, `${prefix}_alt_10`],
        nextId: `${prefix}_mix_all`,
        generateOperands: () => buildMixedTableOperands(opKey, 6, 10, 10)
      });

      panels.push({
        id: `${prefix}_mix_all`,
        opKey,
        phase: 'mix',
        phaseLabel: 'Fase 3 · Todas Mezcladas',
        title: 'Gran Mezcla 1–10',
        desc: 'Todas las tablas del 1 al 10 mezcladas',
        count: 12,
        timeLimit: baseTime + 10,
        obstacleTier: 3,
        requires: [`${prefix}_mix_1_5`, `${prefix}_mix_6_10`],
        nextId: null,
        generateOperands: () => buildMixedTableOperands(opKey, 1, 10, 12)
      });
    });

    return panels;
  }

  class PracticeCatalog {
    constructor() {
      this.panels = createAllPanels();
      this.byId = {};
      this.panels.forEach((p) => {
        this.byId[p.id] = p;
      });
      this.teacherUnlockAll = false;
      this.progress = this._loadProgress();
    }

    _loadProgress() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    }

    _saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_) {
        // Ignore storage errors in restricted contexts
      }
    }

    getPanelsForOp(opKey) {
      return this.panels.filter((p) => p.opKey === opKey);
    }

    getPanel(id) {
      return this.byId[id] || null;
    }

    isCompleted(id) {
      return Boolean(this.progress[id] && this.progress[id].completed);
    }

    isUnlocked(id) {
      if (this.teacherUnlockAll) return true;
      const panel = this.byId[id];
      if (!panel) return false;
      if (!panel.requires || panel.requires.length === 0) return true;
      return panel.requires.every((reqId) => this.isCompleted(reqId));
    }

    getRecord(id) {
      return this.progress[id] || null;
    }

    recordCompletion(id, timeLeft, timeLimit, errors) {
      const ratio = timeLimit > 0 ? timeLeft / timeLimit : 0;
      let stars = 1;
      if (errors <= 1 && ratio >= 0.35) stars = 3;
      else if (errors <= 2 && ratio >= 0.18) stars = 2;

      const prev = this.progress[id] || { completed: false, stars: 0, bestTimeLeft: 0 };
      this.progress[id] = {
        completed: true,
        stars: Math.max(prev.stars, stars),
        bestTimeLeft: Math.max(prev.bestTimeLeft, Math.ceil(timeLeft))
      };
      this._saveProgress();
      return { stars, best: this.progress[id] };
    }

    getGlobalStats() {
      const total = this.panels.length;
      const completed = this.panels.filter((p) => this.isCompleted(p.id)).length;
      return { completed, total };
    }
  }

  EX.PracticeCatalog = PracticeCatalog;
})(window);
