import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PreferencesService {
  // On utilise un signal, initialisé sur Celsius par défaut
  unite = signal<'C' | 'F'>('C');

  basculerUnite() {
    // Si c'est C, ça devient F, et inversement
    this.unite.update(valeurActuelle => valeurActuelle === 'C' ? 'F' : 'C');
  }
}