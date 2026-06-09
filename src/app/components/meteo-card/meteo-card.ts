import { Component, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavorisService } from '../../services/favoris';
import { MeteoService } from '../../services/meteo';
import { TemperaturePipe } from '../../pipes/temperature.pipe';

@Component({
  selector: 'app-meteo-card',
  standalone: true,
  imports: [CommonModule, TemperaturePipe],
  templateUrl: './meteo-card.html',
  styleUrl: './meteo-card.css',
})
export class MeteoCard {
  meteo = input<any>();
  messageVisible = signal(false);
  
  // Horloge temps réel (Option 1) calculée dynamiquement à partir de Date.now()
  heureLocale = computed(() => {
    const donnees = this.meteo();
    if (!donnees || donnees.timezone === undefined) {
      return null;
    }
    // Heure système actuelle en UTC + décalage propre à la ville
    return new Date(Date.now() + (donnees.timezone * 1000));
  });

  constructor(private favorisService: FavorisService, private meteoService: MeteoService) { }

  ajouterFavori() {
    this.favorisService.ajouterVille(this.meteo());
    this.messageVisible.set(true);
    
    setTimeout(() => {
      this.messageVisible.set(false);
    }, 1500);
  }
}