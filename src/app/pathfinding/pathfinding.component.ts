import { Component, effect, signal } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';
import { DijkstraService, Cell } from '../services/dijkstra.service';

interface CellState extends Cell {
  wall: boolean;
  isStart: boolean;
  isEnd: boolean;
  visited: boolean;
  inPath: boolean;
}

@Component({
  selector: 'app-pathfinding',
  standalone: true,
  imports: [NgFor, NgClass],
  templateUrl: './pathfinding.component.html',
  styleUrls: ['./pathfinding.component.css']
})
export class PathfindingComponent {
  readonly rows = 15;
  readonly cols = 30;
  grid = signal<CellState[][]>([]);
  start = signal<Cell>({ r: 7, c: 5 });
  end = signal<Cell>({ r: 7, c: 24 });
  running = signal(false);
  speedMs = signal(20);
  status = signal('Ready');

  // results
  private visitedOrder: Cell[] = [];
  private path: Cell[] = [];

  constructor(private dijkstra: DijkstraService) {
    this.resetGrid();
  }

  resetGrid() {
    const g: CellState[][] = [];
    for (let r = 0; r < this.rows; r++) {
      const row: CellState[] = [];
      for (let c = 0; c < this.cols; c++) {
        row.push({
          r,
          c,
          wall: false,
          isStart: r === this.start().r && c === this.start().c,
          isEnd: r === this.end().r && c === this.end().c,
          visited: false,
          inPath: false
        });
      }
      g.push(row);
    }
    this.grid.set(g);
    this.visitedOrder = [];
    this.path = [];
    this.running.set(false);
    this.status.set('Ready');
  }

  toggleWall(cell: CellState) {
    if (this.running()) return;
    if (cell.isStart || cell.isEnd) return;
    const g = this.grid().map(row => row.map(c => ({ ...c })));
    g[cell.r][cell.c].wall = !g[cell.r][cell.c].wall;
    this.grid.set(g);
  }

  setStart(cell: CellState) {
    if (this.running()) return;
    if (cell.isEnd) return;
    this.start.set({ r: cell.r, c: cell.c });
    this.resetGrid();
  }

  setEnd(cell: CellState) {
    if (this.running()) return;
    if (cell.isStart) return;
    this.end.set({ r: cell.r, c: cell.c });
    this.resetGrid();
  }

  run() {
    if (this.running()) return;
    this.status.set('Running Dijkstra...');
    const gridSnapshot = this.grid();
    const result = this.dijkstra.compute(
      this.rows,
      this.cols,
      this.start(),
      this.end(),
      (r, c) => gridSnapshot[r][c].wall
    );
    this.visitedOrder = result.visitedOrder;
    this.path = result.path;
    this.animate();
  }

  onSpeedChange(event: Event) {
    const target = event.target as HTMLSelectElement | null;
    if (!target) return;
    const v = Number(target.value);
    if (!Number.isNaN(v)) this.speedMs.set(v);
  }

  private animate() {
    this.running.set(true);
    let step = 0;
    const visitPhaseCount = this.visitedOrder.length;
    const pathPhaseStart = visitPhaseCount;
    const totalSteps = visitPhaseCount + this.path.length;

    const tick = () => {
      if (step < visitPhaseCount) {
        const v = this.visitedOrder[step];
        this.markVisited(v);
      } else if (step < totalSteps) {
        const p = this.path[step - pathPhaseStart];
        this.markPath(p);
      } else {
        this.running.set(false);
        this.status.set(this.path.length ? 'Complete' : 'Unreachable');
        return;
      }
      step++;
      setTimeout(tick, this.speedMs());
    };
    tick();
  }

  private markVisited(cell: Cell) {
    const g = this.grid().map(r => r.map(c => ({ ...c })));
    g[cell.r][cell.c].visited = true;
    this.grid.set(g);
  }

  private markPath(cell: Cell) {
    const g = this.grid().map(r => r.map(c => ({ ...c })));
    g[cell.r][cell.c].inPath = true;
    this.grid.set(g);
  }
}
