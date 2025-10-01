import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewEmployer } from './review-employer';

describe('ReviewEmployer', () => {
  let component: ReviewEmployer;
  let fixture: ComponentFixture<ReviewEmployer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewEmployer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewEmployer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
