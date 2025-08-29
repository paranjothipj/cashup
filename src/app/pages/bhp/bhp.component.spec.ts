import { BhpComponent } from './bhp.component'

import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('BhpComponent', () => {
  let component: BhpComponent;
  let fixture: ComponentFixture<BhpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BhpComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BhpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
