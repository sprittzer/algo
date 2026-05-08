'use strict';

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function runBFS(data, rows, cols, start, end) {
  const dist = Array.from({ length: rows }, () => new Int32Array(cols).fill(-1));
  const prev = Array.from({ length: rows }, () => new Array(cols).fill(null));

  dist[start.r][start.c] = 0;
  let queue = [[start.r, start.c]];
  const visitedLevels = [];
  let maxDist = 0;
  let found = false;

  while (queue.length > 0 && !found) {
    const nextQueue = [];
    const level = [];

    for (const [r, c] of queue) {
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (data[nr][nc] === 1 || dist[nr][nc] !== -1) continue;

        dist[nr][nc] = dist[r][c] + 1;
        prev[nr][nc] = [r, c];
        if (dist[nr][nc] > maxDist) maxDist = dist[nr][nc];

        level.push({ r: nr, c: nc, dist: dist[nr][nc] });
        nextQueue.push([nr, nc]);

        if (nr === end.r && nc === end.c) found = true;
      }
    }

    if (level.length > 0) visitedLevels.push(level);
    queue = nextQueue;
  }
  const path = [];

  if (dist[end.r][end.c] !== -1) {
    let [r, c] = [end.r, end.c];
    while (!(r === start.r && c === start.c)) {
      path.push([r, c]);
      [r, c] = prev[r][c];
    }
    path.reverse();
  }
  return { visitedLevels, path, maxDist };
}
