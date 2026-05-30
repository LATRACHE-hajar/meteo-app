import { Component,output,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MeteoService } from '../../services/meteo';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-recherche',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './recherche.html',
  styleUrl: './recherche.css',
})
export class Recherche {
  ville = '';
  villeSoumise = output<string>();
  suggestions = signal<any[]>([]);
  geolocDemandee = output<void>();
  // Nouvel output pour envoyer les coordonnées
  coordonneesSoumises = output<{lat: number, lon: number, nom: string}>();
  // 1. Création du Subject (un flux de données réactif)
  private rechercheSubject = new Subject<string>();

  constructor(private meteoService: MeteoService) {}

  ngOnInit() {
    // 2. Configuration du pipeline RxJS
    this.rechercheSubject.pipe(
      debounceTime(300), // Attend 300ms après la dernière touche tapée
      distinctUntilChanged(), // Ignore si c'est la même recherche qu'avant
      switchMap((terme) => {
        // switchMap annule la requête précédente si une nouvelle arrive
        if (terme.length >= 2) {
          return this.meteoService.getSuggestionsVilles(terme).pipe(
            catchError(() => of([])) // Protège le flux en cas d'erreur API
          );
        } else {
          return of([]); // Renvoie un tableau vide si moins de 2 caractères
        }
      })
    ).subscribe({
      next: (data) => this.suggestions.set(data)
    });
  }

  chercherSuggestions() {
    // On pousse la nouvelle valeur dans le flux RxJS au lieu de faire un subscribe direct
    this.rechercheSubject.next(this.ville.trim());
  }

  /*selectionnerVille(nomVille: string) {
    this.ville = nomVille;
    this.suggestions.set([]);
    this.lancerRecherche();
  }*/

    selectionnerVille(sugg: any) {
    this.suggestions.set([]);
    // On envoie les coordonnées exactes à la page d'accueil
    this.coordonneesSoumises.emit({ lat: sugg.lat, lon: sugg.lon, nom: sugg.name });
    this.ville = ''; 
  }

  lancerRecherche() {
    if (this.ville.trim()) {
      this.villeSoumise.emit(this.ville);
      this.suggestions.set([]);
      this.ville = ''; 
    }
  }
}
