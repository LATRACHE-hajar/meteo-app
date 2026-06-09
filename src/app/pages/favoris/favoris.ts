import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavorisService } from '../../services/favoris';
import { Router } from '@angular/router';
import { TemperaturePipe } from '../../pipes/temperature.pipe';
import { MeteoService } from '../../services/meteo';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-favoris',
  standalone: true,
  imports: [CommonModule, TemperaturePipe],
  templateUrl: './favoris.html',
  styleUrl: './favoris.css'
})
export class Favoris implements OnInit {
  villesFavorites = signal<any[]>([]);
  enChargement = signal<boolean>(true);

  constructor(
    public favorisService: FavorisService,
    private meteoService: MeteoService,
    private router: Router
  ) {}

  ngOnInit() {
    this.actualiserMeteo();
  }

  actualiserMeteo() {
    const villesSauvegardees = this.favorisService.favoris();

    if (villesSauvegardees.length === 0) {
      this.villesFavorites.set([]);
      this.enChargement.set(false);
      return;
    }

    const requetes = villesSauvegardees.map(ville => {
      return this.meteoService.getMeteoParCoordonnees(ville.coord.lat, ville.coord.lon).pipe(
        catchError(() => of(ville)) 
      );
    });

    forkJoin(requetes).subscribe(resultatsFrais => {
      const resultatsAvecHeure = resultatsFrais.map((res, index) => {
        return {
          ...res,
          name: villesSauvegardees[index].name, 
          // ✅ OPTION 1 : Horloge temps réel en direct alignée à la minute près
          heureLocale: res.timezone !== undefined 
            ? new Date(Date.now() + (res.timezone * 1000)) 
            : new Date()
        };
      });

      this.villesFavorites.set(resultatsAvecHeure);
      this.enChargement.set(false);
    });
  }

  supprimer(nom: string, event: Event) {
    event.stopPropagation();
    this.favorisService.supprimerVille(nom);
    this.villesFavorites.update(villes => villes.filter(v => v.name !== nom));
  }

  voirDetails(nomVille: string) {
    this.router.navigate(['/'], { queryParams: { ville: nomVille } });
  }
}