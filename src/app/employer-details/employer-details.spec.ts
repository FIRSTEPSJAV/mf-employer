import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployerDetails } from './employer-details';

describe('EmployerDetails', () => {
  let component: EmployerDetails;
  let fixture: ComponentFixture<EmployerDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployerDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployerDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
