import { Component,input,signal,effect} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavorisService } from '../../services/favoris';
import { MeteoService } from '../../services/meteo';
import { TemperaturePipe } from '../../pipes/temperature.pipe';

@Component({
  selector: 'app-meteo-card',
  standalone: true,
  imports: [CommonModule,TemperaturePipe],
  templateUrl: './meteo-card.html',
  styleUrl: './meteo-card.css',
})
export class MeteoCard {
  //On déclare une entrée (input signal) qui va recevoir les données
  meteo = input<any>();
  // Variable pour afficher la date actuelle sous un format pro
  heureLocale = signal<Date>(new Date());
  messageVisible = signal(false);

  constructor(private favorisService: FavorisService,private meteoService: MeteoService) {
    effect(() => {
      const donnees = this.meteo();
      if (donnees) {
        
        // --- NOUVEAU : CALCUL DE L'HEURE LOCALE ---
        if (donnees.timezone !== undefined) {
          // getTime() donne le temps universel (UTC) exact en millisecondes
          const tempsUniversel = new Date().getTime(); 
          // timezone donne le décalage de la ville en secondes (on multiplie par 1000 pour les ms)
          const decalageVille = donnees.timezone * 1000;
          
          // On crée une date ajustée avec l'heure exacte de la ville recherchée
          this.heureLocale.set(new Date(tempsUniversel + decalageVille));
        }
      }
    });
  }

  

  ajouterFavori() {
  this.favorisService.ajouterVille(this.meteo());
  this.messageVisible.set(true);
  setTimeout(() => {
    this.messageVisible.set(false);
  }, 1500);
  }

}
