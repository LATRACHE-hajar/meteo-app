import { Pipe, PipeTransform } from '@angular/core';
import { PreferencesService } from '../services/preferences';

@Pipe({
  name: 'temperature',
  standalone: true,
  pure: false //Permet au pipe de se mettre a jour si le signal change, sans recharger la page
})
export class TemperaturePipe implements PipeTransform {
// On injecte le service dans le pipe
  constructor(private prefs: PreferencesService) {}

  // Par défaut, on affiche en Celsius ('C')
  transform(valeur: number): string {
    if (valeur === undefined || valeur === null) return '';

    // On lit l'unité actuelle depuis le service global
    const uniteActuelle = this.prefs.unite();

    if (uniteActuelle === 'F') {
      const fahrenheit = (valeur * 9/5) + 32;
      return `${Math.round(fahrenheit)}°F`;
    }
    
    return `${Math.round(valeur)}°C`;
  }
}