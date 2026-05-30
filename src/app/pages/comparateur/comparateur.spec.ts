import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Comparateur } from './comparateur';

describe('Comparateur', () => {
  let component: Comparateur;
  let fixture: ComponentFixture<Comparateur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Comparateur],
    }).compileComponents();

    fixture = TestBed.createComponent(Comparateur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
