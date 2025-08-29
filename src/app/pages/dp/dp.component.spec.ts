import { DpComponent } from './dp.component'

import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('DpComponent', () => {
  let component: DpComponent;
  let fixture: ComponentFixture<DpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DpComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
