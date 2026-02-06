import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreeRollerComponent } from './three-roller.component';

describe('ThreeRollerComponent', () => {
  let component: ThreeRollerComponent;
  let fixture: ComponentFixture<ThreeRollerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThreeRollerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThreeRollerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
