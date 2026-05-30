import { Component,OnInit,signal } from '@angular/core';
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
  imports: [CommonModule,TemperaturePipe],
  templateUrl: './favoris.html',
  styleUrl: './favoris.css'
})
export class Favoris implements OnInit{
  villesFavorites = signal<any[]>([]);
  enChargement = signal<boolean>(true);

  constructor(public favorisService: FavorisService,
    private meteoService: MeteoService,
    private router: Router) {}

  ngOnInit() {
    this.actualiserMeteo();
  }

  actualiserMeteo() {
    // 1. On récupère la liste des villes sauvegardées
    const villesSauvegardees = this.favorisService.favoris();

    if (villesSauvegardees.length === 0) {
      this.villesFavorites.set([]);
      this.enChargement.set(false);
      return;
    }

    // 2. On prépare une requête de mise à jour pour CHAQUE ville
    const requetes = villesSauvegardees.map(ville => {
      // On utilise les coordonnées GPS pour être sûr de bien retrouver les quartiers exacts
      return this.meteoService.getMeteoParCoordonnees(ville.coord.lat, ville.coord.lon).pipe(
        catchError(() => of(ville)) // Si erreur réseau, on affiche au moins l'ancienne sauvegarde
      );
    });

    // 3. On lance toutes les requêtes en parallèle !
    forkJoin(requetes).subscribe(resultatsFrais => {
      const tempsUniversel = new Date().getTime();

      // 4. On recalcule l'heure locale exacte pour chaque ville mise à jour
      const resultatsAvecHeure = resultatsFrais.map((res, index) => {
        const decalageVille = (res.timezone || 0) * 1000;
        return {
          ...res,
          name: villesSauvegardees[index].name, // On garde le nom exact de ta recherche
          heureLocale: new Date(tempsUniversel + decalageVille)
        };
      });

      // 5. On affiche le résultat à l'écran
      this.villesFavorites.set(resultatsAvecHeure);
      this.enChargement.set(false);
    });
  }

  supprimer(nom: string, event: Event) {
    event.stopPropagation();
    this.favorisService.supprimerVille(nom);
    // On retire instantanément la ville de l'affichage
    this.villesFavorites.update(villes => villes.filter(v => v.name !== nom));
  }

  voirDetails(nomVille: string) {
    this.router.navigate(['/'], { queryParams: { ville: nomVille } });
  }
}