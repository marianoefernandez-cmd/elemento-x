(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  const ELEMENTS = {
    '+': {
      key: '+',
      symbol: '+',
      name: 'Suma',
      color: '#38bdf8',
      dark: '#0c2d48',
      glow: 'rgba(56, 189, 248, 0.55)'
    },
    '-': {
      key: '-',
      symbol: '−',
      name: 'Resta',
      color: '#ff5722',
      dark: '#3b150c',
      glow: 'rgba(255, 87, 34, 0.55)'
    },
    '×': {
      key: '×',
      symbol: '×',
      name: 'Multiplicación',
      color: '#facc15',
      dark: '#382a08',
      glow: 'rgba(250, 204, 21, 0.55)'
    },
    '÷': {
      key: '÷',
      symbol: '÷',
      name: 'División',
      color: '#c084fc',
      dark: '#2b1240',
      glow: 'rgba(192, 132, 252, 0.55)'
    }
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  class MathEngine {
    constructor(initialLevel = 1) {
      this.reset(initialLevel);
    }

    reset(initialLevel = 1) {
      this.level = Math.max(1, Math.min(3, initialLevel));
      this.initialLevel = this.level;
      this.streakCorrect = 0;
      this.streakWrong = 0;
      this.totalSolved = 0;
      this.firstTrySolved = 0;
      this.totalErrors = 0;
      this.errorLog = [];
      this.stats = {
        '+': { correct: 0, wrong: 0 },
        '-': { correct: 0, wrong: 0 },
        '×': { correct: 0, wrong: 0 },
        '÷': { correct: 0, wrong: 0 }
      };
    }

    getMinCognitiveWindow() {
      if (this.level === 1) return 7;
      if (this.level === 2) return 9;
      return 11;
    }

    getAvailableOps(level = this.level) {
      if (level === 1) return ['+', '-', '×'];
      return ['+', '-', '×', '÷'];
    }

    generateProblem(options = {}) {
      const level = options.level || this.level;
      let opKey = options.opKey || null;

      if (!opKey) {
        if (options.isRecovery && this.errorLog.length > 0) {
          // Prioritize operations where the player made mistakes
          const recent = this.errorLog[randInt(0, this.errorLog.length - 1)];
          opKey = recent.opKey;
        } else {
          opKey = pick(this.getAvailableOps(level));
        }
      }

      const raw = this._buildOperands(opKey, level);
      return this.createCustomProblem(raw.a, raw.b, opKey, level);
    }

    createCustomProblem(a, b, opKey, level = 1) {
      let answer;
      if (opKey === '+') answer = a + b;
      else if (opKey === '-') answer = a - b;
      else if (opKey === '×') answer = a * b;
      else answer = Math.round(a / b);

      const distractors = this._buildDistractors(a, b, answer, opKey, level);
      const choices = shuffle([answer, ...distractors]);
      const element = ELEMENTS[opKey];

      return {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        opKey,
        element,
        a,
        b,
        answer,
        text: `${a} ${element.symbol} ${b}`,
        choices,
        level
      };
    }

    _buildOperands(opKey, level) {
      if (opKey === '+') {
        if (level === 1) {
          // Addition without carrying, sum <= 20
          const aTens = randInt(0, 1);
          const aOnes = randInt(1, 8);
          const a = aTens * 10 + aOnes;
          const maxBOnes = 9 - aOnes;
          const bOnes = randInt(1, Math.max(1, maxBOnes));
          const bTens = aTens === 0 ? randInt(0, 1) : 0;
          const b = bTens * 10 + bOnes;
          return { a, b, answer: a + b };
        }
        if (level === 2) {
          const a = randInt(12, 65);
          const b = randInt(8, Math.min(35, 100 - a));
          return { a, b, answer: a + b };
        }
        const a = randInt(24, 78);
        const b = randInt(15, 120 - a);
        return { a, b, answer: a + b };
      }

      if (opKey === '-') {
        if (level === 1) {
          // Subtraction without borrowing, <= 20
          const aTens = randInt(1, 1);
          const aOnes = randInt(2, 9);
          const a = aTens * 10 + aOnes;
          const bTens = randInt(0, 1);
          const bOnes = randInt(1, aOnes - (bTens === 1 ? 1 : 0));
          const b = Math.max(1, bTens * 10 + bOnes);
          return { a, b, answer: a - b };
        }
        if (level === 2) {
          const a = randInt(25, 95);
          const b = randInt(7, a - 5);
          return { a, b, answer: a - b };
        }
        const a = randInt(40, 115);
        const b = randInt(14, a - 8);
        return { a, b, answer: a - b };
      }

      if (opKey === '×') {
        if (level === 1) {
          const a = randInt(2, 5);
          const b = randInt(2, 9);
          return { a, b, answer: a * b };
        }
        if (level === 2) {
          const a = randInt(2, 10);
          const b = randInt(2, 10);
          return { a, b, answer: a * b };
        }
        const a = randInt(4, 10);
        const b = randInt(3, 10);
        return { a, b, answer: a * b };
      }

      // Exact division ('÷')
      if (level <= 2) {
        const b = randInt(2, 10);
        const answer = randInt(2, 5);
        return { a: b * answer, b, answer };
      }
      const b = randInt(2, 10);
      const maxQ = Math.min(10, Math.floor(100 / b));
      const answer = randInt(2, Math.max(2, maxQ));
      return { a: b * answer, b, answer };
    }

    _buildDistractors(a, b, answer, opKey, level) {
      const candidates = new Set();

      const addCandidate = (val) => {
        if (Number.isInteger(val) && val > 0 && val !== answer) {
          candidates.add(val);
        }
      };

      if (opKey === '×') {
        addCandidate((a + 1) * b);
        addCandidate((a - 1) * b);
        addCandidate(a * (b + 1));
        addCandidate(a * (b - 1));
        addCandidate(a + b);
        addCandidate(answer + 2);
        addCandidate(answer - 2);
        addCandidate(answer + 10);
        addCandidate(answer - 10);
      } else if (opKey === '+') {
        addCandidate(answer + 1);
        addCandidate(answer - 1);
        addCandidate(answer + 2);
        addCandidate(answer - 2);
        addCandidate(answer + 10);
        addCandidate(answer - 10);
        addCandidate(Math.abs(a - b));
      } else if (opKey === '-') {
        addCandidate(answer + 1);
        addCandidate(answer - 1);
        addCandidate(answer + 2);
        addCandidate(answer - 2);
        addCandidate(answer + 10);
        addCandidate(answer - 10);
        if (a + b <= 140) addCandidate(a + b);
      } else if (opKey === '÷') {
        addCandidate(answer + 1);
        addCandidate(answer - 1);
        addCandidate(answer + 2);
        addCandidate(answer - 2);
        addCandidate(b);
        addCandidate(answer + 3);
      }

      const pool = shuffle(Array.from(candidates));
      const selected = [];
      for (const val of pool) {
        if (selected.length < 3) selected.push(val);
      }

      // Safety fallback to always guarantee 3 distinct positive distractors
      let offset = 1;
      while (selected.length < 3) {
        const up = answer + offset;
        const down = answer - offset;
        if (up !== answer && !selected.includes(up)) selected.push(up);
        else if (down > 0 && down !== answer && !selected.includes(down)) selected.push(down);
        offset++;
      }

      return selected;
    }

    recordSuccess(problem, isFirstTry) {
      this.totalSolved++;
      if (isFirstTry) {
        this.firstTrySolved++;
        this.streakCorrect++;
      } else {
        this.streakCorrect = 0;
      }
      this.streakWrong = 0;
      if (this.stats[problem.opKey]) {
        this.stats[problem.opKey].correct++;
      }

      let levelChanged = 0;
      if (this.streakCorrect >= 3 && this.level < 3) {
        this.level++;
        this.streakCorrect = 0;
        levelChanged = 1;
      }
      return { levelChanged, newLevel: this.level };
    }

    recordError(problem) {
      this.totalErrors++;
      this.streakWrong++;
      this.streakCorrect = 0;
      if (this.stats[problem.opKey]) {
        this.stats[problem.opKey].wrong++;
      }
      this.errorLog.push({
        opKey: problem.opKey,
        text: problem.text,
        answer: problem.answer,
        level: problem.level
      });
      if (this.errorLog.length > 20) this.errorLog.shift();

      let levelChanged = 0;
      if (this.streakWrong >= 2 && this.level > 1) {
        this.level--;
        this.streakWrong = 0;
        levelChanged = -1;
      }
      return { levelChanged, newLevel: this.level };
    }

    getSummary() {
      return {
        level: this.level,
        initialLevel: this.initialLevel,
        totalSolved: this.totalSolved,
        firstTrySolved: this.firstTrySolved,
        totalErrors: this.totalErrors,
        accuracy:
          this.totalSolved + this.totalErrors > 0
            ? Math.round((this.totalSolved / (this.totalSolved + this.totalErrors)) * 100)
            : 100,
        stats: JSON.parse(JSON.stringify(this.stats))
      };
    }
  }

  EX.ELEMENTS = ELEMENTS;
  EX.MathEngine = MathEngine;
})(window);
