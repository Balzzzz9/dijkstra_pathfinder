import { TestBed } from '@angular/core/testing';
import { PathfindingComponent } from './pathfinding.component';
import { DijkstraService } from '../services/dijkstra.service';

describe('PathfindingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PathfindingComponent],
      providers: [DijkstraService]
    }).compileComponents();
  });

  it('should create component', () => {
    const fixture = TestBed.createComponent(PathfindingComponent);
    const comp = fixture.componentInstance;
    expect(comp).toBeTruthy();
  });

  it('should produce a path from start to end on empty grid', () => {
    const fixture = TestBed.createComponent(PathfindingComponent);
    const comp = fixture.componentInstance;
    comp.run();
    const service = TestBed.inject(DijkstraService);
    const result = service.compute(comp.rows, comp.cols, comp.start(), comp.end(), () => false);
    expect(result.path.length).toBeGreaterThan(0);
  });
});
