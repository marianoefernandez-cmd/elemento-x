(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});
  const STORAGE_KEY = 'elementoX_arcade_scores_v1';
  const MAX_ENTRIES = 10;
  const ARCADE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';

  const DEFAULT_SCORES = [
    { id: 'seed_1', name: 'RAYOX', score: 2150, wonCrown: true, level: 2, accuracy: 92, isSeed: true },
    { id: 'seed_2', name: 'ASTRO', score: 1720, wonCrown: true, level: 2, accuracy: 86, isSeed: true },
    { id: 'seed_3', name: 'PRISM', score: 1380, wonCrown: false, level: 1, accuracy: 84, isSeed: true },
    { id: 'seed_4', name: 'NEBUL', score: 1050, wonCrown: false, level: 1, accuracy: 78, isSeed: true },
    { id: 'seed_5', name: 'CHISP', score: 740, wonCrown: false, level: 1, accuracy: 75, isSeed: true }
  ];

  function sanitizeName(raw) {
    const cleaned = String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 5);
    return cleaned.length > 0 ? cleaned : 'PLYR1';
  }

  class ScoreBoard {
    constructor() {
      this.entries = this._load();
    }

    _load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return this._sortAndTrim(parsed);
          }
        }
      } catch (_) {
        // Ignore storage restrictions
      }
      return DEFAULT_SCORES.map((e) => ({ ...e }));
    }

    _save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    _sortAndTrim(list) {
      return list
        .slice()
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);
    }

    getEntries() {
      return this.entries.slice();
    }

    isHighScore(score) {
      if (!Number.isFinite(score) || score <= 0) return false;
      if (this.entries.length < MAX_ENTRIES) return true;
      return score > this.entries[this.entries.length - 1].score;
    }

    addScore({ name, score, wonCrown = false, level = 1, accuracy = 100 }) {
      const entry = {
        id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: sanitizeName(name),
        score: Math.max(0, Math.round(score)),
        wonCrown: Boolean(wonCrown),
        level: Math.max(1, Math.min(3, level)),
        accuracy: Math.max(0, Math.min(100, Math.round(accuracy))),
        date: new Date().toISOString().slice(0, 10)
      };

      this.entries = this._sortAndTrim([...this.entries, entry]);
      this._save();
      const rank = this.entries.findIndex((e) => e.id === entry.id) + 1;
      return { rank, entry, entries: this.getEntries() };
    }

    resetToDefault() {
      this.entries = DEFAULT_SCORES.map((e) => ({ ...e }));
      this._save();
      return this.getEntries();
    }
  }

  EX.ARCADE_CHARS = ARCADE_CHARS;
  EX.ScoreBoard = ScoreBoard;
})(window);
