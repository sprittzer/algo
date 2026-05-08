'use strict';

class Animator {
  constructor(grid) {
    this.grid      = grid;
    this.stepDelay = 60; // мс

    this._phase    = 'idle';
    this._rafId    = null;
    this._paused   = false;
    this._ready    = false;
    this._stepping = false;

    this._levels  = [];
    this._path    = [];
    this._maxDist = 0;
    this._lIdx    = 0;
    this._pIdx    = 0;
    this._lastTs  = 0;
    this._lAcc    = 0;
    this._pAcc    = 0;

    this._trail = [];

    this.onVisited   = null;
    this.onPathStart = null;
    this.onStep      = null;
    this.onDone      = null;
  }

  get isRunning() { return this._phase === 'wave' || this._phase === 'path'; }
  get isPaused()  { return this._paused; }
  get isReady()   { return this._ready; }
  get isDone()    { return this._phase === 'done'; }

  get currentStep()  { return this._lIdx + this._pIdx; }
  get totalSteps()   { return this._levels.length + this._path.length; }
  get visitedCount() {
    let n = 0;
    for (let i = 0; i < this._lIdx; i++) n += this._levels[i].length;
    return n;
  }

  prepare(levels, path, maxDist) {
    this.stop();
    this._levels  = levels;
    this._path    = path;
    this._maxDist = maxDist;
    this._lIdx    = 0;
    this._pIdx    = 0;
    this._lAcc    = 0;
    this._pAcc    = 0;
    this._lastTs  = 0;
    this._trail   = [];
    this._ready   = true;
    this._phase   = 'wave';
  }

  // ── Воспроизведение ──────────────────────────────────────────────────────

  play() {
    if (!this._ready) return;
    this._paused = false;
    this._lastTs = 0;
    if (!this._rafId) this._rafId = requestAnimationFrame(ts => this._frame(ts));
  }

  pause() {
    this._paused = true;
    if (this._rafId) { cancelAnimationFrame(this._rafId); this._rafId = null; }
  }

  stop() {
    if (this._rafId) { cancelAnimationFrame(this._rafId); this._rafId = null; }
    this._phase    = 'idle';
    this._paused   = false;
    this._ready    = false;
    this._stepping = false;
    this._trail    = [];
  }

  stepForward() {
    if (!this._ready || this._stepping) return;
    if (this.currentStep >= this.totalSteps) return;
    this._stepping = true;

    if (this._lIdx < this._levels.length) {
      this._cascadePaint(this._levels[this._lIdx++]);

      setTimeout(() => {
        this._stepping = false;
        this.onVisited?.(this.visitedCount);
        this.onStep?.();
        if (this._lIdx >= this._levels.length && this._path.length > 0) {
          this._settleTrail();
          this.onPathStart?.(this._path.length);
        }
      }, 160);

    } else if (this._pIdx < this._path.length) {
      const [r, c] = this._path[this._pIdx++];
      this.grid.paintPath(r, c);
      this._stepping = false;
      this.onStep?.();
      if (this._pIdx >= this._path.length) this.onDone?.(true);
    }
  }

  stepBack() {
    if (!this._ready || this._stepping) return;
    if (this.currentStep === 0) return;

    if (this._pIdx > 0)      this._pIdx--;
    else if (this._lIdx > 0) this._lIdx--;

    this._trail = [];
    this.grid.clearVisualization();

    for (let i = 0; i < this._lIdx; i++) this.grid.visitLevel(this._levels[i]);
    for (let i = 0; i < this._pIdx; i++) {
      const [r, c] = this._path[i];
      this.grid.paintPath(r, c);
    }

    this.onVisited?.(this.visitedCount);
    this.onStep?.();
  }

  // ── Главный цикл ─────────────────────────────────────────────────────────

  _frame(ts) {
    if (!this.isRunning || this._paused) { this._rafId = null; return; }
    if (this._lastTs === 0) this._lastTs = ts;

    const dt = Math.min(ts - this._lastTs, 100);

    if (this._phase === 'wave') {
      this._lAcc += dt;

      while (this._lAcc >= this.stepDelay && this._lIdx < this._levels.length) {
        this._lAcc -= this.stepDelay;
        this._cascadePaint(this._levels[this._lIdx++]);
      }

      this.onVisited?.(this.visitedCount);

      if (this._lIdx >= this._levels.length) {
        this._lAcc = 0;
        this._settleTrail();
        if (this._path.length > 0) {
          this._phase = 'path';
          this.onPathStart?.(this._path.length);
        } else {
          this._finish(false); return;
        }
      }

    } else if (this._phase === 'path') {
      // Путь — тот же stepDelay на клетку
      this._pAcc += dt;
      while (this._pAcc >= this.stepDelay && this._pIdx < this._path.length) {
        this._pAcc -= this.stepDelay;
        const [r, c] = this._path[this._pIdx++];
        this.grid.paintPath(r, c);
      }
      if (this._pIdx >= this._path.length) { this._finish(true); return; }
    }

    this._lastTs = ts;
    this._rafId  = requestAnimationFrame(ts => this._frame(ts));
  }

  // ── Каскадное затухание: ──

  _cascadePaint(newLevel) {
    const t = this._trail;
    const n = t.length;

    if (n >= 3) this.grid.visitLevel(t[n - 3]); 
    if (n >= 2) this.grid.fade2Level(t[n - 2]);
    if (n >= 1) this.grid.fade1Level(t[n - 1]);

    this.grid.frontLevel(newLevel);

    t.push(newLevel);
    if (t.length > 3) t.shift();
  }

  _settleTrail() {
    for (const level of this._trail) this.grid.visitLevel(level);
    this._trail = [];
  }

  _finish(pathFound) {
    this._settleTrail();
    this._phase  = 'done';
    this._rafId  = null;
    this._paused = false;
    this.onDone?.(pathFound);
  }
}
