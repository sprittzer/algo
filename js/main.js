'use strict';

const ROWS = 26, COLS = 52;

const grid     = new Grid(ROWS, COLS);
const animator = new Animator(grid);

let isMouseDown = false;
let dragTarget  = null; // null | 'start' | 'end'

// ── Инициализация ─────────────────────────────────────────────────────────────

function init() {
  const container = document.getElementById('grid');
  grid.mount(container);

  container.addEventListener('mousedown', e => {
    e.preventDefault();
    isMouseDown = true;
    const el = e.target.closest('[data-r]');
    if (!el) return;
    const r = +el.dataset.r, c = +el.dataset.c;

    if (grid.isStart(r, c)) {
      dragTarget = 'start';
    } else if (grid.isEnd(r, c)) {
      dragTarget = 'end';
    } else {
      dragTarget = null;
      if (!animator.isRunning) grid.setWall(r, c, 1);
    }
  });

  container.addEventListener('mousemove', e => {
    if (!isMouseDown) return;
    const el = e.target.closest('[data-r]');
    if (!el) return;
    const r = +el.dataset.r, c = +el.dataset.c;

    if (dragTarget === 'start') {
      if (!animator.isRunning && !grid.isEnd(r, c) && grid.data[r][c] !== 1)
        grid.moveStart(r, c);
    } else if (dragTarget === 'end') {
      if (!animator.isRunning && !grid.isStart(r, c) && grid.data[r][c] !== 1)
        grid.moveEnd(r, c);
    } else {
      if (!animator.isRunning) grid.setWall(r, c, 1);
    }
  });

  document.addEventListener('mouseup', () => {
    isMouseDown = false;
    dragTarget  = null;
  });

  // ПКМ — стереть стену
  container.addEventListener('contextmenu', e => {
    e.preventDefault();
    const el = e.target.closest('[data-r]');
    if (el && !animator.isRunning) grid.setWall(+el.dataset.r, +el.dataset.c, 0);
  });

  // Колбэки аниматора
  animator.onVisited = () => {
    document.getElementById('s-visited').textContent = animator.visitedCount;
    updateStepLabel();
  };
  animator.onPathStart = len => {
    document.getElementById('s-path').textContent = len;
    setHint(`Путь найден – ${len} клеток`, 'success');
  };
  animator.onStep = () => {
    document.getElementById('s-visited').textContent = animator.visitedCount;
    updateStepLabel();
  };
  animator.onDone = found => {
    updatePlayBtn();
    updateStepLabel();
    if (!found) setHint('Путь не найден', 'error');
  };
}


function prepareBFS() {
  grid.clearVisualization();
  resetStats();
  const t0 = performance.now();
  const result = runBFS(grid.data, ROWS, COLS, grid.startPos, grid.endPos);
  document.getElementById('s-time').textContent = (performance.now() - t0).toFixed(1) + ' мс';
  animator.prepare(result.visitedLevels, result.path, result.maxDist);
  updateStepLabel();
}

function togglePlayPause() {
  if (animator.isRunning && !animator.isPaused) {
    animator.pause();
  } else {
    if (!animator.isReady || animator.isDone) {
      prepareBFS();
      setHint('Волна распространяется…');
    }
    animator.play();
  }
  updatePlayBtn();
}

function doStepForward() {
  if (!animator.isReady || animator.isDone) {
    prepareBFS();
    setHint('Пошаговый режим');
  }
  if (animator.isRunning && !animator.isPaused) animator.pause();
  animator.stepForward();
  updatePlayBtn();
}

function doStepBack() {
  if (!animator.isReady) return;
  if (animator.isRunning && !animator.isPaused) animator.pause();
  animator.stepBack();
  updatePlayBtn();
}

function updateSpeed(val) {
  animator.stepDelay = Math.round(400 * Math.pow(5 / 400, (val - 1) / 9));
}

function resetAll() {
  animator.stop();
  grid.clearWalls();
  grid.startPos = { r: Math.floor(ROWS / 2), c: Math.floor(COLS * 0.08) };
  grid.endPos   = { r: Math.floor(ROWS / 2), c: Math.floor(COLS * 0.92) };
  grid.renderAll();
  resetStats();
  updatePlayBtn();
  setHint('Рисуй стены (ЛКМ), стирай (ПКМ), тащи старт/финиш мышью');
}

function loadMaze() {
  if (animator.isRunning) return;
  animator.stop();
  grid.loadMaze(generateMaze(ROWS, COLS));
  resetStats();
  updatePlayBtn();
  setHint('Лабиринт готов, нажми ▶');
}

// ── UI ────────────────────────────────────────────────────────────────────────

function updatePlayBtn() {
  const btn = document.getElementById('btn-playpause');
  const playing = animator.isRunning && !animator.isPaused;
  btn.textContent = playing ? '⏸' : '▶';
  btn.title       = playing ? 'Пауза' : 'Запустить / Продолжить';
}

function resetStats() {
  document.getElementById('s-visited').textContent = '0';
  document.getElementById('s-path').textContent    = '–';
  document.getElementById('s-time').textContent    = '–';
  document.getElementById('s-step').textContent    = '–';
}

function updateStepLabel() {
  const el = document.getElementById('s-step');
  el.textContent = animator.isReady
    ? `${animator.currentStep} / ${animator.totalSteps}`
    : '–';
}

function setHint(msg, cls = '') {
  const el = document.getElementById('hint');
  el.textContent = msg;
  el.className   = 'hint' + (cls ? ' hint--' + cls : '');
}

init();
