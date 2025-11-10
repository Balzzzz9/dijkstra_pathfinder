import { TestBed } from '@angular/core/testing';
import { DijkstraService, Cell } from './dijkstra.service';

describe('DijkstraService', () => {
  let service: DijkstraService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DijkstraService);
  });

  it('finds direct path in small grid', () => {
    const rows = 3, cols = 3;
    const start: Cell = { r: 1, c: 0 };
    const end: Cell = { r: 1, c: 2 };
    const result = service.compute(rows, cols, start, end, () => false);
    expect(result.path.map(p => `${p.r},${p.c}`)).toEqual(['1,0','1,1','1,2']);
    expect(result.distances[end.r][end.c]).toBe(2);
  });

  it('returns empty path if blocked', () => {
    const rows = 3, cols = 3;
    const start: Cell = { r: 1, c: 0 };
    const end: Cell = { r: 1, c: 2 };
    const result = service.compute(rows, cols, start, end, (r,c) => r === 1 && c === 1);
    expect(result.path.length).toBe(0);
    expect(result.distances[end.r][end.c]).toBe(Number.POSITIVE_INFINITY);
  });
});
