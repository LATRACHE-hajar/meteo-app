import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin,of} from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MeteoService } from '../../services/meteo';
import { DifferencePipe } from '../../pipes/difference.pipe';
import { TemperaturePipe } from '../../pipes/temperature.pipe';

@Component({
  selector: 'app-comparateur',
  standalone: true,
  imports: [CommonModule, FormsModule,DifferencePipe,TemperaturePipe],
  templateUrl: './comparateur.html',
  styleUrl: './comparateur.css'
})
export class Comparateur {

  ville1 = 'Casablanca';
  ville2 = 'Rabat';

  meteo1 = signal<any>(null);
  meteo2 = signal<any>(null);

  suggestions1 = signal<any[]>([]);
  suggestions2 = signal<any[]>([]);

  constructor(
    private meteoService: MeteoService
  ) {
    this.comparer();
  }

  comparer() {
    forkJoin({
      // On attache un "pipe" RxJS spécifique à chaque ville
      villeA: this.meteoService.getMeteoActuelle(this.ville1).pipe(
        catchError(err => {
          console.warn(`Erreur pour ${this.ville1}`);
          return of(null); // En cas d'erreur, on renvoie null pour ne pas casser le forkJoin
        })
      ),
      villeB: this.meteoService.getMeteoActuelle(this.ville2).pipe(
        catchError(err => {
          console.warn(`Erreur pour ${this.ville2}`);
          return of(null);
        })
      )
    }).subscribe({
      next: (resultat) => {
        this.meteo1.set(resultat.villeA);
        this.meteo2.set(resultat.villeB);
      },
      error: (err) => {
        console.error("Erreur critique inattendue", err);
      }
    });
  }

  chercherSuggestions(valeur: string,numero: number) {
    if (valeur.length >= 2) {
      this.meteoService.getSuggestionsVilles(valeur).subscribe({
        next: (data) => {
          if (numero === 1) {
            this.suggestions1.set(data);
          } else {
            this.suggestions2.set(data);
          }
        }
      });
    } else {
      if (numero === 1) {
        this.suggestions1.set([]);
      } else {
        this.suggestions2.set([]);
      }
    }
  }

  selectionnerVille(ville: string,numero: number) {
    if (numero === 1) {
      this.ville1 = ville;
      this.suggestions1.set([]);
    } else {
      this.ville2 = ville;
      this.suggestions2.set([]);
    }
  }
}