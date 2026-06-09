import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class MeteoService {
  private BASE_URL = 'https://api.openweathermap.org/data/2.5';

  constructor(private http: HttpClient) { }

  // 1. Météo actuelle par nom de ville
  getMeteoActuelle(ville: string): Observable<any> {
    const url = `${this.BASE_URL}/weather?q=${ville}&units=metric&lang=fr`;
    return this.http.get(url);
  }

  // 2. Prévisions (5 jours) par nom de ville
  getPrevisions(ville: string): Observable<any> {
    const url = `${this.BASE_URL}/forecast?q=${ville}&units=metric&lang=fr`;
    return this.http.get(url);
  }

  // 3. Météo actuelle par coordonnées GPS (utilisé pour la géolocalisation)
  getMeteoParCoordonnees(lat: number, lon: number): Observable<any> {
    const url = `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&lang=fr`;
    return this.http.get(url);
  }

  // 4. Prévisions (5 jours) par coordonnées GPS
  getPrevisionsParCoordonnees(lat: number, lon: number): Observable<any> {
    const url = `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&lang=fr`;
    return this.http.get(url);
  }

  // 5. Suggestions de villes (Barre de recherche auto-complétion)
  getSuggestionsVilles(requete: string): Observable<any> {
    // API cartographique gratuite OpenStreetMap
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${requete}&limit=10`;

    // Utilisation de fetch() pour ne pas déclencher l'intercepteur OpenWeather
    return from(fetch(url).then(res => res.json())).pipe(
      map((donnees: any[]) => {
        // Transformation des données d'OpenStreetMap vers le format attendu
        return donnees.map(lieu => ({
          name: lieu.name || lieu.display_name.split(',')[0], 
          country: lieu.display_name.split(',').pop()?.trim(), // trim() enlève les espaces en trop
          lat: parseFloat(lieu.lat),
          lon: parseFloat(lieu.lon)
        }));
      })
    );
  }
}