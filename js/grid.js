'use strict';

class Grid {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.data = this._emptyData();
    this.startPos = { r: Math.floor(rows / 2), c: Math.floor(cols * 0.08) };
    this.endPos   = { r: Math.floor(rows / 2), c: Math.floor(cols * 0.92) };
    this.cellEls  = [];
    this.cellSize = 18;
  }

  mount(container) {
    const maxW = Math.min(window.innerWidth - 52, 1200);
    const maxH = window.innerHeight - 300;
    const cw = Math.floor((maxW - (this.cols - 1) * 2) / this.cols);
    const ch = Math.floor((maxH - (this.rows - 1) * 2) / this.rows);
    this.cellSize = Math.max(10, Math.min(cw, ch, 26));

    container.style.gridTemplateColumns = `repeat(${this.cols}, ${this.cellSize}px)`;
    container.style.gridTemplateRows    = `repeat(${this.rows}, ${this.cellSize}px)`;
    container.style.setProperty('--cell-font', Math.max(7, Math.floor(this.cellSize * 0.52)) + 'px');

    container.innerHTML = '';
    this.cellEls = [];

    for (let r = 0; r < this.rows; r++) {
      this.cellEls[r] = [];
      for (let c = 0; c < this.cols; c++) {
        const el = document.createElement('div');
        el.className = 'cell cell--free';
        el.dataset.r = r;
        el.dataset.c = c;
        container.appendChild(el);
        this.cellEls[r][c] = el;
      }
    }

    this.renderAll();
  }

  renderAll() {
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++)
        this.renderCell(r, c);
  }

  renderCell(r, c) {
    const el = this.cellEls[r][c];
    el.className = 'cell';
    el.textContent = '';

    if (this.isStart(r, c))    el.classList.add('cell--start');
    else if (this.isEnd(r, c)) el.classList.add('cell--end');
    else if (this.data[r][c])  el.classList.add('cell--wall');
    else                       el.classList.add('cell--free');
  }

  // ── Покраска уровней ──────────────────────────────────────────────────────

  frontLevel(cells)  { for (const { r, c, dist } of cells) this.paintFront(r, c, dist); }
  fade1Level(cells)  { for (const { r, c, dist } of cells) this.paintFade1(r, c, dist); }
  fade2Level(cells)  { for (const { r, c, dist } of cells) this.paintFade2(r, c, dist); }
  visitLevel(cells)  { for (const { r, c, dist } of cells) this.paintVisited(r, c, dist); }

  paintFront(r, c, dist) {
    if (this.isStart(r, c) || this.isEnd(r, c)) return;
    const el = this.cellEls[r][c];
    el.className = 'cell cell--front';
    el.textContent = dist;
  }

  paintFade1(r, c, dist) {
    if (this.isStart(r, c) || this.isEnd(r, c)) return;
    const el = this.cellEls[r][c];
    el.className = 'cell cell--fade1';
    el.textContent = dist;
  }

  paintFade2(r, c, dist) {
    if (this.isStart(r, c) || this.isEnd(r, c)) return;
    const el = this.cellEls[r][c];
    el.className = 'cell cell--fade2';
    el.textContent = dist;
  }

  paintVisited(r, c, dist) {
    if (this.isStart(r, c) || this.isEnd(r, c)) return;
    const el = this.cellEls[r][c];
    el.className = 'cell cell--wave';
    el.textContent = dist;
  }

  paintPath(r, c) {
    if (this.isStart(r, c) || this.isEnd(r, c)) return;
    const el = this.cellEls[r][c];
    el.className = 'cell cell--path';
    el.textContent = '';
  }

  // ── Редактирование ────────────────────────────────────────────────────────

  setWall(r, c, val) {
    if (this.isStart(r, c) || this.isEnd(r, c)) return;
    this.data[r][c] = val;
    this.renderCell(r, c);
  }

  moveStart(r, c) {
    const old = { ...this.startPos };
    this.startPos = { r, c };
    this.renderCell(old.r, old.c);
    this.renderCell(r, c);
  }

  moveEnd(r, c) {
    const old = { ...this.endPos };
    this.endPos = { r, c };
    this.renderCell(old.r, old.c);
    this.renderCell(r, c);
  }

  clearWalls() {
    this.data = this._emptyData();
    this.renderAll();
  }

  loadMaze(mazeResult) {
    this.data      = mazeResult.data;
    this.startPos  = mazeResult.startPos;
    this.endPos    = mazeResult.endPos;
    this.renderAll();
  }

  clearVisualization() {
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++)
        this.renderCell(r, c);
  }

  isStart(r, c) { return r === this.startPos.r && c === this.startPos.c; }
  isEnd(r, c)   { return r === this.endPos.r   && c === this.endPos.c; }

  _emptyData() {
    return Array.from({ length: this.rows }, () => new Uint8Array(this.cols));
  }
}
