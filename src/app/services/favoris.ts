import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavorisService {

  favoris = signal<any[]>(this.chargerDepuisStorage());

  private chargerDepuisStorage(): any[] {
    const data = localStorage.getItem('favoris');
    return data ? JSON.parse(data) : [];
  }

  private sauvegarder() {
    localStorage.setItem(
      'favoris',
      JSON.stringify(this.favoris())
    );
  }

  ajouterVille(ville: any) {

    const existe = this.favoris().some(
      v => v.name === ville.name
    );

    if (!existe) {
      this.favoris.update(favs => [...favs, ville]);
      this.sauvegarder();
    }
  }

  supprimerVille(nom: string) {

    this.favoris.update(favs =>
      favs.filter(v => v.name !== nom)
    );

    this.sauvegarder();
  }
}