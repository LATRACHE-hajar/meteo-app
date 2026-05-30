import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeteoCard } from './meteo-card';

describe('MeteoCard', () => {
  let component: MeteoCard;
  let fixture: ComponentFixture<MeteoCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeteoCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MeteoCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
