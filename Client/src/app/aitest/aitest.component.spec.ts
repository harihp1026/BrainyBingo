import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AitestComponent } from './aitest.component';

describe('AitestComponent', () => {
  let component: AitestComponent;
  let fixture: ComponentFixture<AitestComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AitestComponent]
    });
    fixture = TestBed.createComponent(AitestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
