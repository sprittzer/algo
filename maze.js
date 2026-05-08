'use strict';

// Генерация лабиринта
function generateMaze(rows, cols) {
  const data    = Array.from({ length: rows }, () => new Uint8Array(cols).fill(1));
  const visited = Array.from({ length: rows }, () => new Uint8Array(cols));

  data[1][1] = 0;
  visited[1][1] = 1;
  const stack = [[1, 1]];
  const d4 = [[-2, 0], [2, 0], [0, -2], [0, 2]];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors = [];

    for (const [dr, dc] of d4) {
      const nr = r + dr, nc = c + dc;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && !visited[nr][nc]) {
        neighbors.push([nr, nc, r + dr / 2, c + dc / 2]);
      }
    }

    if (neighbors.length > 0) {
      const [nr, nc, wr, wc] = neighbors[Math.floor(Math.random() * neighbors.length)];
      data[wr][wc] = 0;
      data[nr][nc] = 0;
      visited[nr][nc] = 1;
      stack.push([nr, nc]);
    } else {
      stack.pop();
    }
  }

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (data[r][c] === 1 && Math.random() < 0.30) {
        data[r][c] = 0;
      }
    }
  }

  const startPos = { r: 1, c: 1 };
  data[1][1] = 0;

  const dist = Array.from({ length: rows }, () => new Int32Array(cols).fill(-1));
  dist[1][1] = 0;
  const queue = [[1, 1]];
  const dirs4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  let farthest = { r: 1, c: 1 };
  let maxDist = 0;

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    for (const [dr, dc] of dirs4) {
      const nr = r + dr, nc = c + dc;
      if (nr <= 0 || nr >= rows - 1 || nc <= 0 || nc >= cols - 1) continue;
      if (data[nr][nc] === 1 || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[r][c] + 1;
      if (dist[nr][nc] > maxDist) {
        maxDist = dist[nr][nc];
        farthest = { r: nr, c: nc };
      }
      queue.push([nr, nc]);
    }
  }

  const endPos = farthest;
  data[endPos.r][endPos.c] = 0;

  return { data, startPos, endPos };
}
