(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  /**
   * Presentación cinematográfica de 4 filminas para Elemento X:
   *  1. Video de mar rompiendo en la orilla que se difumina a blanco y negro.
   *  2. "Desarrollado por MF / Ed Games" en 3D con cámara frontal de izquierda a derecha y sombras al infinito.
   *  3. Estilo Expedientes Secretos X (máquina de escribir, CABA, Bs. As., 29 de Diciembre)
   *     + dado D20 fiel al juego que saca 20, reacción legendaria, 3s de acople agudo y apagado TV de tubo (CRT).
   *  4. Red neuronal que forma sinapsis progresivamente; al completarse emerge el logo de Elemento X
   *     y "Pulsar una letra para continuar".
   */
  class IntroPresentation {
    constructor(audio) {
      this.audio = audio;
      this.overlay = null;
      this.slides = {};
      this.btnSkip = null;
      this.btnSound = null;
      this.video = null;
      this.d20Canvas = null;
      this.d20Ctx = null;
      this.neuralCanvas = null;
      this.neuralCtx = null;

      this.active = false;
      this.slideIndex = 0;
      this.slideTimer = null;
      this.subTimers = [];
      this.rafId = null;
      this.onComplete = null;
      this.readyToContinue = false;
      this.feedbackNodes = null;
      this.oceanNodes = null;
      this.neuralState = null;
      this.d20State = null;

      this._handleKey = this._handleKey.bind(this);
      this._handleFirstInteract = this._handleFirstInteract.bind(this);
      this._handleResize = this._handleResize.bind(this);
    }

    init(onComplete) {
      this.overlay = document.getElementById('screen-intro');
      if (!this.overlay) return;
      this.onComplete = onComplete;

      this.slides = {
        0: document.getElementById('intro-gate'),
        1: document.getElementById('intro-slide-1'),
        2: document.getElementById('intro-slide-2'),
        3: document.getElementById('intro-slide-3'),
        4: document.getElementById('intro-slide-4')
      };

      this.btnEnter = document.getElementById('intro-btn-enter');
      this.btnSkip = document.getElementById('intro-btn-skip');
      this.btnSound = document.getElementById('intro-btn-sound');
      this.video = document.getElementById('intro-sea-video');
      this.d20Canvas = document.getElementById('intro-d20-canvas');
      this.neuralCanvas = document.getElementById('intro-neural-canvas');
      this.d20Ctx = this.d20Canvas ? this.d20Canvas.getContext('2d') : null;
      this.neuralCtx = this.neuralCanvas ? this.neuralCanvas.getContext('2d') : null;

      if (this.btnEnter) {
        this.btnEnter.addEventListener('click', (e) => {
          e.stopPropagation();
          this._enterPresentation();
        });
      }

      if (this.slides[0]) {
        this.slides[0].addEventListener('click', () => {
          this._enterPresentation();
        });
      }

      if (this.btnSkip) {
        this.btnSkip.addEventListener('click', (e) => {
          e.stopPropagation();
          this._unlockAudio();
          this.finish();
        });
      }

      if (this.btnSound) {
        this.btnSound.addEventListener('click', (e) => {
          e.stopPropagation();
          this._unlockAudio();
          if (this.audio) {
            const muted = this.audio.toggleMute();
            this._syncSoundButton(!muted);
          }
        });
      }

      if (this.slides[4]) {
        this.slides[4].addEventListener('click', () => {
          this._unlockAudio();
          if (this.readyToContinue) {
            this._playContinueConfirm();
            this.finish();
          }
        });
      }

      this.start();
    }

    start() {
      if (!this.overlay) return;
      this._clearAllTimers();
      this._stopFeedbackTone();
      this._stopOceanWaveSound();
      this._cancelRaf();

      this.active = true;
      this.readyToContinue = false;
      this.slideIndex = 0;

      // Reset classes
      this.overlay.classList.remove('intro-hidden', 'intro-fading-out');
      this.overlay.setAttribute('aria-hidden', 'false');

      Object.values(this.slides).forEach((el) => {
        if (!el) return;
        el.classList.remove(
          'active',
          'exit',
          'is-bw',
          'is-captured',
          'shutter-flash',
          'panning',
          'crt-hum',
          'crt-off',
          'crt-black',
          'network-ready'
        );
      });

      const locEl = document.getElementById('intro-xfiles-loc');
      const phraseEl = document.getElementById('intro-xfiles-phrase');
      const logoWrap = document.getElementById('intro-game-reveal');
      if (locEl) locEl.innerHTML = '';
      if (phraseEl) phraseEl.innerHTML = '';
      if (logoWrap) logoWrap.classList.remove('visible');

      document.addEventListener('keydown', this._handleKey);
      this.overlay.addEventListener('pointerdown', this._handleFirstInteract);
      window.addEventListener('resize', this._handleResize);

      this._syncSoundButton(this.audio ? !this.audio.muted : true);
      // Show minimal entry gate so all audio unlocks cleanly from second 0
      this._goToSlide(0);
    }

    _enterPresentation() {
      if (!this.active || this.slideIndex !== 0) return;

      // Unlock Web Audio synchronously inside the tap/click gesture AND await resume()
      const unlockPromise =
        this.audio && typeof this.audio.unlock === 'function'
          ? this.audio.unlock()
          : Promise.resolve(false);

      if (this.video) {
        try {
          this.video.muted = false;
          this.video.volume = 1;
          this.video.currentTime = 0;
          const p = this.video.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }

      this._syncSoundButton(this.audio ? !this.audio.muted : true);

      // Start Slide 1 right after ctx.resume() resolves (max 120ms wait) so audio is genuinely 'running' on mobile!
      let started = false;
      const launch = () => {
        if (started || !this.active || this.slideIndex !== 0) return;
        started = true;
        this._goToSlide(1);
      };

      if (unlockPromise && typeof unlockPromise.then === 'function') {
        unlockPromise.then(launch);
        setTimeout(launch, 120);
      } else {
        launch();
      }
    }

    replay() {
      this._unlockAudio();
      this.start();
    }

    finish() {
      if (!this.active) return;
      this.active = false;
      this.readyToContinue = false;
      this._clearAllTimers();
      this._stopFeedbackTone();
      this._stopOceanWaveSound();
      this._cancelRaf();

      if (this.video) {
        try {
          this.video.pause();
        } catch (_) {}
      }

      document.removeEventListener('keydown', this._handleKey);
      if (this.overlay) {
        this.overlay.removeEventListener('pointerdown', this._handleFirstInteract);
      }
      window.removeEventListener('resize', this._handleResize);

      this.overlay.classList.add('intro-fading-out');
      setTimeout(() => {
        this.overlay.classList.add('intro-hidden');
        this.overlay.setAttribute('aria-hidden', 'true');
        if (typeof this.onComplete === 'function') {
          this.onComplete();
        }
      }, 650);
    }

    _unlockAudio() {
      if (this.audio && typeof this.audio.unlock === 'function') {
        this.audio.unlock();
        if (this.btnSound) {
          this._syncSoundButton(!this.audio.muted);
        }
      }
    }

    _syncSoundButton(soundOn) {
      if (!this.btnSound) return;
      this.btnSound.textContent = soundOn ? '🔊 Sonido' : '🔇 Silencio';
      this.btnSound.title = soundOn ? 'Silenciar presentación' : 'Activar sonido de la presentación';
    }

    _handleFirstInteract() {
      this._unlockAudio();
      if (this.slideIndex === 1 && !this.oceanNodes && !this.slides[1].classList.contains('is-captured')) {
        this._startOceanWaveSound();
      }
      if (this.video && this.slideIndex === 1 && this._canPlayAudio()) {
        this.video.muted = false;
      }
    }

    _handleKey(e) {
      if (!this.active) return;
      this._unlockAudio();

      if (e.key === 'Escape') {
        e.preventDefault();
        this.finish();
        return;
      }

      // On entry gate (slide 0), Enter / Space starts presentation with audio unlocked
      if (this.slideIndex === 0 && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this._enterPresentation();
        return;
      }

      // On slide 4, once the neural network finishes and prompt is visible,
      // any letter (or Space / Enter) continues into the game.
      if (this.slideIndex === 4 && this.readyToContinue) {
        const isLetter = e.key.length === 1 && /\p{L}/u.test(e.key);
        if (isLetter || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._playContinueConfirm();
          this.finish();
        }
      }
    }

    _handleResize() {
      if (this.slideIndex === 4) {
        this._resizeCanvas(this.neuralCanvas);
      }
    }

    _schedule(fn, ms) {
      const id = setTimeout(() => {
        this.subTimers = this.subTimers.filter((t) => t !== id);
        if (this.active) fn();
      }, ms);
      this.subTimers.push(id);
      return id;
    }

    _clearAllTimers() {
      if (this.slideTimer) {
        clearTimeout(this.slideTimer);
        this.slideTimer = null;
      }
      this.subTimers.forEach((id) => clearTimeout(id));
      this.subTimers = [];
    }

    _cancelRaf() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _goToSlide(num) {
      this._clearAllTimers();
      this._stopFeedbackTone();
      this._stopOceanWaveSound();
      this._cancelRaf();

      const prev = this.slides[this.slideIndex];
      if (prev) {
        prev.classList.remove('active');
        prev.classList.add('exit');
      }

      this.slideIndex = num;
      const current = this.slides[num];
      if (current) {
        current.classList.remove('exit');
        // Force reflow so animations replay cleanly
        void current.offsetWidth;
        current.classList.add('active');
      }

      if (num === 1) this._runSlide1();
      else if (num === 2) this._runSlide2();
      else if (num === 3) this._runSlide3();
      else if (num === 4) this._runSlide4();
    }

    // -------------------------------------------------------------------------
    // FILMINA 1: Sonido de mar -> captura de foto -> difuminado B&N
    // -------------------------------------------------------------------------
    _runSlide1() {
      const s1 = this.slides[1];
      if (!s1) return;

      if (this.video) {
        try {
          this.video.currentTime = 0;
          // If audio already unlocked, let the real video audio play too
          this.video.muted = !this._canPlayAudio();
          const playPromise = this.video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              this.video.muted = true;
              this.video.play().catch(() => {});
            });
          }
        } catch (_) {}
      }

      // Lush synthesized breaking-ocean wave audio
      this._startOceanWaveSound();

      // At 1.85s: Camera shutter flash + freeze frame + photo frame border!
      this._schedule(() => {
        if (this.video) {
          try {
            this.video.pause();
          } catch (_) {}
        }
        this._stopOceanWaveSound();
        this._playCameraShutter();
        s1.classList.add('shutter-flash', 'is-captured');

        // Immediately begin progressive dissolve of the framed photo to B&N
        this._schedule(() => {
          s1.classList.add('is-bw');
        }, 160);
      }, 1850);

      // Faster, seamless blend into Slide 2 (MF / Ed Games) as one unified element
      this.slideTimer = setTimeout(() => {
        if (this.video) {
          try {
            this.video.pause();
          } catch (_) {}
        }
        this._stopOceanWaveSound();
        this._goToSlide(2);
      }, 3650);
    }

    // -------------------------------------------------------------------------
    // FILMINA 2: "Desarrollado por MF / Ed Games" en 3D con cámara izq -> der
    // -------------------------------------------------------------------------
    _runSlide2() {
      const s2 = this.slides[2];
      if (!s2) return;

      // Subtle cinematic whoosh sound if audio already unlocked
      this._playStudioSwell();

      // Trigger smooth 3D left-to-right frontal pan
      this._schedule(() => {
        s2.classList.add('panning');
      }, 80);

      this.slideTimer = setTimeout(() => {
        this._goToSlide(3);
      }, 5600);
    }

    // -------------------------------------------------------------------------
    // FILMINA 3: X-Files typewriter + Dado D20 (saca 20) + 3s acople + TV tubo
    // -------------------------------------------------------------------------
    _runSlide3() {
      const s3 = this.slides[3];
      if (!s3) return;

      const locEl = document.getElementById('intro-xfiles-loc');
      const phraseEl = document.getElementById('intro-xfiles-phrase');
      if (locEl) locEl.innerHTML = '';
      if (phraseEl) phraseEl.innerHTML = '';

      if (this.d20Canvas) {
        this.d20Canvas.classList.remove('visible');
        this._clearD20();
      }

      // Typewriter headline centered on screen
      const phrase = 'Escenario para liderar y ganar...';
      this._typeText(phraseEl, phrase, 52, 260, () => {
        // Launch the game's D20 roll landing on 20!
        this._schedule(() => {
          this._runD20Sequence(s3);
        }, 420);
      });
    }

    _typeText(el, text, charDelay, initialDelay, onDone) {
      if (!el) {
        if (onDone) onDone();
        return;
      }

      let idx = 0;
      const cursor = document.createElement('span');
      cursor.className = 'intro-cursor';
      cursor.textContent = '▌';

      const render = () => {
        const slice = text.slice(0, idx).replace(/\n/g, '<br/>');
        el.innerHTML = slice;
        el.appendChild(cursor);
      };

      const step = () => {
        if (!this.active || this.slideIndex !== 3) return;
        idx++;
        render();
        const ch = text[idx - 1];
        if (ch && ch !== ' ' && ch !== '\n') {
          this._playTypeClick();
        }
        if (idx < text.length) {
          const jitter = ch === ',' || ch === '.' ? 140 : ch === '\n' ? 220 : Math.random() * 28;
          this._schedule(step, charDelay + jitter);
        } else {
          this._schedule(() => {
            cursor.classList.add('done');
            if (onDone) onDone();
          }, 300);
        }
      };

      this._schedule(() => {
        render();
        step();
      }, initialDelay);
    }

    _runD20Sequence(s3) {
      if (!this.d20Canvas || !this.d20Ctx) {
        this._triggerFeedbackAndCrtOff(s3);
        return;
      }

      this._resizeD20Canvas();
      this.d20Canvas.classList.add('visible');

      const particles = [];
      const state = {
        timer: 0,
        spinDuration: 1.95,
        nextTick: 0,
        tickCount: 0,
        displayNum: Math.floor(Math.random() * 20) + 1,
        settled: false,
        settleTime: 0,
        feedbackStarted: false,
        particles
      };
      this.d20State = state;

      let lastTs = performance.now();

      const loop = (now) => {
        if (!this.active || this.slideIndex !== 3) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        state.timer += dt;

        // Spin easing matching Elemento X's adventureEngine.js d20 roll
        if (!state.settled) {
          if (state.timer >= state.spinDuration) {
            state.settled = true;
            state.settleTime = state.timer;
            state.displayNum = 20; // Natural 20!

            // Legendary burst particles
            for (let i = 0; i < 42; i++) {
              const ang = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.16;
              const spd = 85 + Math.random() * 195;
              state.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0,
                maxLife: 0.7 + Math.random() * 0.8,
                size: 2.5 + Math.random() * 4.5,
                color: i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#facc15' : '#38bdf8'
              });
            }

            if (this.audio && typeof this.audio.playD20Legend === 'function') {
              this.audio.playD20Legend();
            }
          } else if (state.timer >= state.nextTick) {
            const p = state.timer / state.spinDuration;
            state.tickCount++;
            let nextNum;
            do {
              nextNum = Math.floor(Math.random() * 20) + 1;
            } while (nextNum === state.displayNum);
            state.displayNum = nextNum;
            state.nextTick = state.timer + 0.045 + p * p * 0.18;

            if (this.audio && typeof this.audio.playD20Tick === 'function') {
              this.audio.playD20Tick(state.tickCount % 10);
            }
          }
        }

        // Update sparks
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.life += dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= 0.96;
          pt.vy *= 0.96;
          if (pt.life >= pt.maxLife) state.particles.splice(i, 1);
        }

        this._drawD20(state);

        // After ~0.85s of celebrating the Natural 20, trigger 3s sharp feedback + CRT tube off
        if (state.settled && !state.feedbackStarted && state.timer - state.settleTime >= 0.85) {
          state.feedbackStarted = true;
          this._triggerFeedbackAndCrtOff(s3);
        }

        this.rafId = requestAnimationFrame(loop);
      };

      this.rafId = requestAnimationFrame(loop);
    }

    _resizeD20Canvas() {
      if (!this.d20Canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 440;
      const h = 300;
      this.d20Canvas.width = w * dpr;
      this.d20Canvas.height = h * dpr;
      this.d20Canvas.style.width = `${w}px`;
      this.d20Canvas.style.height = `${h}px`;
      if (this.d20Ctx) {
        this.d20Ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    _clearD20() {
      if (!this.d20Ctx || !this.d20Canvas) return;
      this.d20Ctx.clearRect(0, 0, this.d20Canvas.width, this.d20Canvas.height);
    }

    _drawD20(state) {
      const ctx = this.d20Ctx;
      if (!ctx) return;
      const w = 440;
      const h = 300;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2 + 8;

      const fadeIn = Math.min(1, state.timer / 0.16);
      const sinceSettle = state.settled ? Math.max(0, state.timer - state.settleTime) : 0;
      const bouncePop = state.settled
        ? 1 + Math.exp(-sinceSettle * 7) * 0.44
        : 0.96 + Math.sin(state.timer * 20) * 0.05;

      // Subtle micro-vibration during the high-pitched feedback tone
      const humShake = state.feedbackStarted
        ? (Math.random() - 0.5) * (2 + Math.min(5, (sinceSettle - 0.85) * 1.4))
        : 0;

      ctx.save();
      ctx.globalAlpha = fadeIn;
      ctx.translate(cx + humShake, cy + humShake * 0.6);
      ctx.scale(bouncePop, bouncePop);

      // Expanding golden shockwave ring on settle (faithful to game)
      if (state.settled && sinceSettle < 0.85) {
        const ringR = 56 + sinceSettle * 210;
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - sinceSettle / 0.85) * 0.9);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 6 * (1 - sinceSettle / 1.1);
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Second delayed echo ring
      if (state.settled && sinceSettle > 0.14 && sinceSettle < 1.1) {
        const t = sinceSettle - 0.14;
        const ringR = 52 + t * 185;
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - t / 0.96) * 0.65);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Sparks
      for (const pt of state.particles) {
        const pa = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = pa;
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * pa, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Prominent icosahedron/D20 die (exact hexagonal + inner facets style from adventureEngine.js)
      const r = 60;
      ctx.save();
      const rot = state.settled
        ? Math.sin(sinceSettle * 3) * 0.055
        : state.timer * (11 - Math.min(8, (state.timer / state.spinDuration) * 8));
      ctx.rotate(rot);

      ctx.shadowColor = state.settled ? '#facc15' : '#eab308';
      ctx.shadowBlur = state.settled ? 42 : 18;

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = state.settled ? '#fde047' : '#facc15';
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

      // Inner triangle facets
      ctx.shadowBlur = 0;
      ctx.strokeStyle = state.settled ? '#facc15' : 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const ir = r * 0.58;
      for (let i = 0; i < 3; i++) {
        const ang = ((Math.PI * 2) / 3) * i - Math.PI / 2;
        const px = Math.cos(ang) * ir;
        const py = Math.sin(ang) * ir;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const a1 = ((Math.PI * 2) / 3) * i - Math.PI / 2;
        const a2 = (Math.PI / 3) * (i * 2) - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a1) * ir, Math.sin(a1) * ir);
        ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
        ctx.stroke();
      }
      ctx.restore();

      // Die number
      ctx.fillStyle = state.settled ? '#fef08a' : '#ffffff';
      ctx.font = '900 44px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = state.settled ? '#facc15' : 'transparent';
      ctx.shadowBlur = state.settled ? 18 : 0;
      ctx.fillText(String(state.displayNum), 0, 2);
      ctx.shadowBlur = 0;

      // Header / Result banner
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.96)';
      ctx.lineWidth = 5;
      if (!state.settled) {
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.strokeText('🎲 TIRANDO DADO D20...', 0, -r - 24);
        ctx.fillStyle = '#fde047';
        ctx.fillText('🎲 TIRANDO DADO D20...', 0, -r - 24);
      } else {
        ctx.font = '900 24px system-ui, sans-serif';
        ctx.strokeText('🌟 ¡LEGENDARIO!', 0, -r - 26);
        ctx.fillStyle = '#facc15';
        ctx.fillText('🌟 ¡LEGENDARIO!', 0, -r - 26);

        ctx.font = '800 15px "Courier New", monospace';
        ctx.strokeText('CRÍTICO NATURAL · 20', 0, r + 26);
        ctx.fillStyle = '#fef08a';
        ctx.fillText('CRÍTICO NATURAL · 20', 0, r + 26);
      }

      ctx.restore();
    }

    _triggerFeedbackAndCrtOff(s3) {
      // Visual CRT hum / signal stress + 2.0s softer high-pitched feedback (acople agudo)
      s3.classList.add('crt-hum');
      this._startFeedbackTone(2.0);

      // After 2.0s of softer feedback -> classic CRT tube power-off collapse!
      this._schedule(() => {
        this._stopFeedbackTone();
        this._playCrtPowerOff();
        s3.classList.remove('crt-hum');
        s3.classList.add('crt-off');

        this._schedule(() => {
          s3.classList.add('crt-black');
          this._cancelRaf();
          this._schedule(() => {
            this._goToSlide(4);
          }, 420);
        }, 560);
      }, 2000);
    }

    // -------------------------------------------------------------------------
    // FILMINA 4: Red neuronal haciendo sinapsis -> Logo Elemento X + continuar
    // -------------------------------------------------------------------------
    _runSlide4() {
      const s4 = this.slides[4];
      const logoWrap = document.getElementById('intro-game-reveal');
      if (!s4 || !this.neuralCanvas || !this.neuralCtx) {
        this.readyToContinue = true;
        if (logoWrap) logoWrap.classList.add('visible');
        return;
      }

      this._resizeCanvas(this.neuralCanvas);
      const w = this.neuralCanvas.clientWidth || window.innerWidth;
      const h = this.neuralCanvas.clientHeight || window.innerHeight;

      // Create layered organic neurons across viewport
      const nodeCount = Math.max(42, Math.min(72, Math.round((w * h) / 19000)));
      const nodes = [];
      const cx = w / 2;
      const cy = h / 2;

      // Anchor ring around center so the completed web frames the logo
      const ringCount = 10;
      const ringR = Math.min(w, h) * 0.25;
      for (let i = 0; i < ringCount; i++) {
        const a = (Math.PI * 2 * i) / ringCount;
        nodes.push({
          x: cx + Math.cos(a) * ringR * (0.92 + Math.random() * 0.16),
          y: cy + Math.sin(a) * ringR * (0.85 + Math.random() * 0.18),
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 10,
          r: 3 + Math.random() * 2.5,
          energy: 0,
          activeAt: 0.4 + Math.random() * 1.4,
          hue: i % 2 === 0 ? 195 : 44
        });
      }

      // Outer scatter neurons
      for (let i = ringCount; i < nodeCount; i++) {
        const x = 40 + Math.random() * Math.max(80, w - 80);
        const y = 40 + Math.random() * Math.max(80, h - 80);
        const dist = Math.hypot(x - cx, y - cy);
        nodes.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 16,
          r: 2 + Math.random() * 2.8,
          energy: 0,
          activeAt: 0.15 + Math.min(2.6, (dist / Math.max(w, h)) * 3.0) + Math.random() * 0.7,
          hue: Math.random() < 0.72 ? 195 : Math.random() < 0.5 ? 258 : 45
        });
      }

      // Build synaptic edges
      const edges = [];
      const maxDist = Math.min(240, Math.max(150, Math.min(w, h) * 0.28));
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < maxDist && edges.length < 185) {
            edges.push({
              a: i,
              b: j,
              dist: d,
              alpha: 0,
              pulse: Math.random() * Math.PI * 2,
              revealAt: Math.min(nodes[i].activeAt, nodes[j].activeAt) + 0.35 + Math.random() * 0.9
            });
          }
        }
      }

      const signals = [];
      const state = {
        elapsed: 0,
        revealed: false,
        nodes,
        edges,
        signals,
        spawnTimer: 0,
        convergeFlash: 0
      };
      this.neuralState = state;

      let lastTs = performance.now();

      const loop = (now) => {
        if (!this.active || this.slideIndex !== 4) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        state.elapsed += dt;

        const cw = this.neuralCanvas.clientWidth || window.innerWidth;
        const ch = this.neuralCanvas.clientHeight || window.innerHeight;
        const ctx = this.neuralCtx;

        ctx.clearRect(0, 0, cw, ch);

        // Soft drifting motion
        for (const n of state.nodes) {
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          if (n.x < 24 || n.x > cw - 24) n.vx *= -1;
          if (n.y < 24 || n.y > ch - 24) n.vy *= -1;
          const targetE = state.elapsed >= n.activeAt ? 1 : 0;
          n.energy += (targetE - n.energy) * Math.min(1, dt * 2.4);
        }

        // Spawn synapse sparks progressively faster as network forms
        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) {
          const progress = Math.min(1, state.elapsed / 3.8);
          state.spawnTimer = 0.24 - progress * 0.17;
          const readyEdges = state.edges.filter((e) => state.elapsed >= e.revealAt - 0.3);
          if (readyEdges.length > 0) {
            const pick = readyEdges[Math.floor(Math.random() * readyEdges.length)];
            const reverse = Math.random() < 0.5;
            state.signals.push({
              edge: pick,
              t: 0,
              speed: 1.15 + Math.random() * 1.1,
              reverse
            });
            // Subtle synapse tick while building
            if (!state.revealed && Math.random() < 0.32) {
              this._playSynapsePulse(progress);
            }
          }
        }

        // Draw edges
        for (const e of state.edges) {
          const na = state.nodes[e.a];
          const nb = state.nodes[e.b];
          const targetAlpha = state.elapsed >= e.revealAt ? 0.34 : 0;
          e.alpha += (targetAlpha - e.alpha) * Math.min(1, dt * 2.0);
          if (e.alpha < 0.01) continue;

          ctx.strokeStyle = state.revealed
            ? `rgba(56, 189, 248, ${e.alpha * 1.1})`
            : `rgba(99, 179, 237, ${e.alpha})`;
          ctx.lineWidth = state.revealed ? 1.25 : 1;
          ctx.beginPath();
          ctx.moveTo(na.x, na.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
        }

        // Draw moving synaptic signals
        for (let i = state.signals.length - 1; i >= 0; i--) {
          const sig = state.signals[i];
          sig.t += sig.speed * dt;
          if (sig.t >= 1) {
            const destIdx = sig.reverse ? sig.edge.a : sig.edge.b;
            state.nodes[destIdx].energy = 1.5;
            state.signals.splice(i, 1);
            continue;
          }
          const na = state.nodes[sig.edge.a];
          const nb = state.nodes[sig.edge.b];
          const p = sig.reverse ? 1 - sig.t : sig.t;
          const sx = na.x + (nb.x - na.x) * p;
          const sy = na.y + (nb.y - na.y) * p;

          ctx.save();
          ctx.fillStyle = '#e0f2fe';
          ctx.shadowColor = state.revealed ? '#facc15' : '#38bdf8';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw neurons
        for (const n of state.nodes) {
          if (n.energy < 0.04) continue;
          const clamped = Math.min(1.5, n.energy);
          const color =
            n.hue === 44 || n.hue === 45
              ? `rgba(250, 204, 21, ${Math.min(1, clamped * 0.9)})`
              : n.hue === 258
                ? `rgba(167, 139, 250, ${Math.min(1, clamped * 0.9)})`
                : `rgba(56, 189, 248, ${Math.min(1, clamped * 0.95)})`;

          ctx.save();
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 8 + clamped * 10;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * (0.85 + clamped * 0.35), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Reveal Elemento X logo + "Pulsar una letra para continuar" once network completes!
        if (!state.revealed && state.elapsed >= 3.85) {
          state.revealed = true;
          state.convergeFlash = 1;
          this.readyToContinue = true;
          s4.classList.add('network-ready');
          if (logoWrap) logoWrap.classList.add('visible');
          this._playNeuralReveal();
        }

        // Converging center energy flash
        if (state.convergeFlash > 0.01) {
          state.convergeFlash = Math.max(0, state.convergeFlash - dt * 1.15);
          const grad = ctx.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, Math.min(cw, ch) * 0.48);
          grad.addColorStop(0, `rgba(254, 240, 138, ${state.convergeFlash * 0.55})`);
          grad.addColorStop(0.45, `rgba(56, 189, 248, ${state.convergeFlash * 0.35})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, cw, ch);
        }

        this.rafId = requestAnimationFrame(loop);
      };

      this.rafId = requestAnimationFrame(loop);
    }

    _resizeCanvas(canvas) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // -------------------------------------------------------------------------
    // Síntesis de audio Web Audio (sin dependencias externas)
    // -------------------------------------------------------------------------
    _canPlayAudio() {
      return this.audio && !this.audio.muted && this.audio.ctx && this.audio.ctx.state !== 'closed';
    }

    _playStudioSwell() {
      if (!this._canPlayAudio()) return;
      const ctx = this.audio.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 2.4);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 4.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 4.5);
    }

    _startOceanWaveSound() {
      this._stopOceanWaveSound();
      if (!this._canPlayAudio()) return;

      const ctx = this.audio.ctx;
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Soft pink-ish noise for realistic breaking ocean surf
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.08) * 1.6;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.linearRampToValueAtTime(1450, now + 1.15);
      filter.frequency.exponentialRampToValueAtTime(420, now + 2.4);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 1.0);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 2.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);

      this.oceanNodes = { noise, gain };
    }

    _stopOceanWaveSound() {
      if (!this.oceanNodes) return;
      const { noise, gain } = this.oceanNodes;
      this.oceanNodes = null;
      try {
        const ctx = this.audio && this.audio.ctx;
        if (ctx) {
          const now = ctx.currentTime;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setTargetAtTime(0.0001, now, 0.05);
          noise.stop(now + 0.16);
        }
      } catch (_) {}
    }

    _playCameraShutter() {
      if (!this._canPlayAudio()) return;
      const ctx = this.audio.ctx;
      const now = ctx.currentTime;

      // Crisp two-click mechanical camera shutter
      [0, 0.055].forEach((offset, i) => {
        const t = now + offset;
        const bufLen = Math.floor(ctx.sampleRate * 0.032);
        const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let k = 0; k < bufLen; k++) {
          data[k] = (Math.random() * 2 - 1) * Math.exp(-k / (bufLen * 0.25));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(i === 0 ? 2200 : 1450, t);
        bp.Q.setValueAtTime(1.4, t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(i === 0 ? 0.22 : 0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.034);

        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(t);
      });
    }

    _playTypeClick() {
      if (!this._canPlayAudio()) return;
      const ctx = this.audio.ctx;
      const now = ctx.currentTime;

      // Vintage mechanical typewriter keystrike: woody body thump + metallic snap
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(210 + Math.random() * 75, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(75, now + 0.032);
      bodyGain.gain.setValueAtTime(0.065, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.04);

      // Sharp ribbon/hammer strike noise burst
      const bufLen = Math.floor(ctx.sampleRate * 0.022);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400 + Math.random() * 900, now);
      hp.Q.setValueAtTime(1.8, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.085, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }

    _startFeedbackTone(durationSec = 2.0) {
      this._stopFeedbackTone();
      if (!this._canPlayAudio()) return;

      const ctx = this.audio.ctx;
      const now = ctx.currentTime;

      const oscMain = ctx.createOscillator();
      const oscHarm = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const masterGain = ctx.createGain();

      // Softer, lower-pitched CRT feedback whistle (2.0s, gentler on the ears)
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(1380, now);
      oscMain.frequency.linearRampToValueAtTime(1620, now + durationSec);

      oscHarm.type = 'sine';
      oscHarm.frequency.setValueAtTime(2760, now);
      oscHarm.frequency.linearRampToValueAtTime(3240, now + durationSec);

      // Gentle eerie wobble
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.5, now);
      lfoGain.gain.setValueAtTime(12, now);
      lfo.connect(lfoGain);
      lfoGain.connect(oscMain.frequency);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.1, now);

      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.042, now + 0.3);
      masterGain.gain.setValueAtTime(0.046, now + durationSec - 0.16);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec + 0.04);

      oscMain.connect(masterGain);
      oscHarm.connect(harmGain);
      harmGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      oscMain.start(now);
      oscHarm.start(now);
      lfo.start(now);

      this.feedbackNodes = { oscMain, oscHarm, lfo, masterGain };
    }

    _stopFeedbackTone() {
      if (!this.feedbackNodes) return;
      const { oscMain, oscHarm, lfo, masterGain } = this.feedbackNodes;
      this.feedbackNodes = null;
      try {
        const ctx = this.audio && this.audio.ctx;
        if (ctx) {
          const now = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setTargetAtTime(0.0001, now, 0.015);
          oscMain.stop(now + 0.06);
          oscHarm.stop(now + 0.06);
          lfo.stop(now + 0.06);
        }
      } catch (_) {}
    }

    _playCrtPowerOff() {
      if (!this._canPlayAudio()) return;
      const ctx = this.audio.ctx;
      const now = ctx.currentTime;

      // Soft tube shutoff drop + click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    _playSynapsePulse(progress = 0) {
      if (!this._canPlayAudio()) return;
      const ctx = this.audio.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = 420 + progress * 460 + Math.random() * 140;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.4, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    _playNeuralReveal() {
      if (!this._canPlayAudio()) return;
      const notes = [261.63, 392.0, 523.25, 659.25, 783.99];
      notes.forEach((n, i) => {
        this.audio._tone(n, 0.55, 'triangle', 0.09, i * 0.075);
      });
    }

    _playContinueConfirm() {
      if (!this._canPlayAudio()) return;
      this.audio._tone(523.25, 0.12, 'triangle', 0.11, 0);
      this.audio._tone(783.99, 0.28, 'triangle', 0.12, 0.07);
    }
  }

  EX.IntroPresentation = IntroPresentation;
})(window);
