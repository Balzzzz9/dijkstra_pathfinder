import { Injectable } from '@angular/core';

export type Cell = { r: number; c: number };

export interface DijkstraResult {
  visitedOrder: Cell[]; // in the order nodes were popped from the queue
  path: Cell[]; // shortest path from start to end (inclusive), empty if unreachable
  distances: number[][]; // final distances grid
}

@Injectable({ providedIn: 'root' })
export class DijkstraService {
  compute(
    rows: number,
    cols: number,
    start: Cell,
    end: Cell,
    isBlocked: (r: number, c: number) => boolean
  ): DijkstraResult {
    const INF = Number.POSITIVE_INFINITY;
    const dist: number[][] = Array.from({ length: rows }, () => Array(cols).fill(INF));
    const prev: (Cell | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null));
    const visitedOrder: Cell[] = [];

    type PQItem = { r: number; c: number; d: number };
    const pq: PQItem[] = [];

    const push = (item: PQItem) => {
      pq.push(item);
    };
    const popMin = (): PQItem | undefined => {
      if (pq.length === 0) return undefined;
      let bestIdx = 0;
      for (let i = 1; i < pq.length; i++) {
        if (pq[i].d < pq[bestIdx].d) bestIdx = i;
      }
      const [item] = pq.splice(bestIdx, 1);
      return item;
    };

    const inBounds = (r: number, c: number) => r >= 0 && r < rows && c >= 0 && c < cols;

    dist[start.r][start.c] = 0;
    push({ r: start.r, c: start.c, d: 0 });

    const deltas = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];

    const visited = new Set<string>();
    const key = (r: number, c: number) => `${r},${c}`;

    while (true) {
      const current = popMin();
      if (!current) break;
      const { r, c, d } = current;

      if (visited.has(key(r, c))) continue; // skip stale entries
      visited.add(key(r, c));
      visitedOrder.push({ r, c });

      if (r === end.r && c === end.c) break; // reached target

      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc) || isBlocked(nr, nc)) continue;
        const nd = d + 1; // uniform weight
        if (nd < dist[nr][nc]) {
          dist[nr][nc] = nd;
          prev[nr][nc] = { r, c };
          push({ r: nr, c: nc, d: nd });
        }
      }
    }

    // Reconstruct path
    const path: Cell[] = [];
    if (isFinite(dist[end.r][end.c])) {
      let cur: Cell | null = end;
      while (cur) {
        path.push(cur);
        const p: Cell | null = prev[cur.r][cur.c];
        cur = p;
      }
      path.reverse();
    }

    return { visitedOrder, path, distances: dist };
  }
}
