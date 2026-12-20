(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  /**
   * Controles táctiles multi-touch (joystick virtual izquierdo + botón Saltar/Atacar derecho).
   * Se conecta directamente a HumanController (setTouchVector / triggerTouchJump)
   * y se muestra únicamente durante pantallas de juego activas en dispositivos táctiles o móviles.
   */
  class MobileControls {
    constructor(humanCtrl) {
      this.humanCtrl = humanCtrl;
      this.wrap = null;
      this.joystick = null;
      this.knob = null;
      this.jumpBtn = null;
      this.jumpLabel = null;
      this.activePointerId = null;
      this.maxRadius = 38;
      this.observer = null;
    }

    init() {
      this.wrap = document.getElementById('mobile-controls');
      this.joystick = document.getElementById('touch-joystick');
      this.knob = document.getElementById('touch-joystick-knob');
      this.jumpBtn = document.getElementById('touch-jump-btn');
      this.jumpLabel = document.getElementById('touch-jump-label');

      if (!this.wrap || !this.joystick || !this.knob || !this.jumpBtn || !this.humanCtrl) return;

      this._bindJoystick();
      this._bindJumpButton();
      this._observeScreens();
      this.syncVisibility();
    }

    _bindJoystick() {
      const updateFromEvent = (e) => {
        const rect = this.joystick.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = Math.min(rect.width, rect.height) * 0.34;
        this.maxRadius = maxR;

        let dx = e.clientX - cx;
        let dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);

        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }

        this.knob.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`;

        // Normalize with gentle deadzone
        const nx = dx / maxR;
        const ny = dy / maxR;
        const mag = Math.hypot(nx, ny);
        if (mag < 0.14) {
          this.humanCtrl.setTouchVector(0, 0);
        } else {
          this.humanCtrl.setTouchVector(nx, ny);
        }
      };

      const reset = () => {
        this.activePointerId = null;
        this.joystick.classList.remove('dragging');
        this.knob.style.transform = 'translate(-50%, -50%)';
        this.humanCtrl.setTouchVector(0, 0);
      };

      this.joystick.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.activePointerId !== null) return;
        this.activePointerId = e.pointerId;
        this.joystick.classList.add('dragging');
        try {
          this.joystick.setPointerCapture(e.pointerId);
        } catch (_) {}
        updateFromEvent(e);
      });

      this.joystick.addEventListener('pointermove', (e) => {
        if (e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        updateFromEvent(e);
      });

      this.joystick.addEventListener('pointerup', (e) => {
        if (e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        reset();
      });

      this.joystick.addEventListener('pointercancel', (e) => {
        if (e.pointerId !== this.activePointerId) return;
        reset();
      });
    }

    _bindJumpButton() {
      const press = (e) => {
        e.preventDefault();
        this.jumpBtn.classList.add('pressed');
        this.humanCtrl.triggerTouchJump();
      };
      const release = () => {
        this.jumpBtn.classList.remove('pressed');
      };

      this.jumpBtn.addEventListener('pointerdown', press);
      this.jumpBtn.addEventListener('pointerup', release);
      this.jumpBtn.addEventListener('pointercancel', release);
      this.jumpBtn.addEventListener('pointerleave', release);
    }

    _observeScreens() {
      const screens = [
        document.getElementById('screen-game'),
        document.getElementById('screen-adventure')
      ].filter(Boolean);

      this.observer = new MutationObserver(() => this.syncVisibility());
      screens.forEach((s) => {
        this.observer.observe(s, { attributes: true, attributeFilter: ['class'] });
      });

      window.addEventListener('resize', () => this.syncVisibility());
    }

    syncVisibility() {
      if (!this.wrap) return;
      const gameScreen = document.getElementById('screen-game');
      const advScreen = document.getElementById('screen-adventure');

      const inGame = !!(gameScreen && gameScreen.classList.contains('active'));
      const inAdv = !!(advScreen && advScreen.classList.contains('active'));

      if (inGame || inAdv) {
        this.wrap.classList.add('visible');
        this.wrap.classList.toggle('mode-adventure', inAdv);
        if (this.jumpLabel) {
          this.jumpLabel.textContent = inAdv ? 'ATACAR' : 'SALTAR';
        }
      } else {
        this.wrap.classList.remove('visible', 'mode-adventure');
        if (this.humanCtrl) {
          this.humanCtrl.setTouchVector(0, 0);
        }
      }
    }
  }

  EX.MobileControls = MobileControls;
})(window);
