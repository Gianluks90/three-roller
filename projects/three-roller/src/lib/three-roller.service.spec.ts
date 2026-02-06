import { TestBed } from '@angular/core/testing';

import { ThreeRollerService } from './three-roller.service';

describe('ThreeRollerService', () => {
  let service: ThreeRollerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThreeRollerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
