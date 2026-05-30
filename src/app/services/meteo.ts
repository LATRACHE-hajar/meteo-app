import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable,from } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class MeteoService {
  private BASE_URL = 'https://api.openweathermap.org/data/2.5';

  constructor(private http: HttpClient) { }

  getMeteoActuelle(ville: string): Observable<any> {
    const url = `${this.BASE_URL}/weather?q=${ville}&units=metric&lang=en`;
    return this.http.get(url);
  }

  getPrevisions(ville: string): Observable<any> {
    const url = `${this.BASE_URL}/forecast?q=${ville}&units=metric&lang=en`;
    return this.http.get(url);
  }
  /*
  getSuggestionsVilles(requete: string): Observable<any> {
    // API de géocodage d'OpenWeatherMap
    const url = `http://api.openweathermap.org/geo/1.0/direct?q=${requete}&limit=10`;
    return this.http.get(url);
  }
    */

  getSuggestionsVilles(requete: string): Observable<any> {
    // URL de l'API cartographique gratuite OpenStreetMap
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${requete}&limit=10`;

    // 1. On utilise fetch() pour appeler l'API sans déclencher l'intercepteur OpenWeather
    // 2. from() convertit la promesse en Observable (pour rester compatible avec ton code)
    return from(fetch(url).then(res => res.json())).pipe(
      map((donnees: any[]) => {
        // 3. On "maquille" les données d'OpenStreetMap pour qu'elles aient
        // exactement la même structure que celles d'OpenWeatherMap !
        return donnees.map(lieu => ({
          name: lieu.name || lieu.display_name.split(',')[0], // Nom du quartier
          country: lieu.display_name.split(',').pop(), // Le pays est souvent à la fin
          lat: parseFloat(lieu.lat),
          lon: parseFloat(lieu.lon)
        }));
      })
    );
  }

  //pour recuperer la meteo par coordonnees GPS
  getMeteoParCoordonnees(lat: number, lon: number): Observable<any> {
    const url = `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&lang=en`;
    return this.http.get(url);
  }

  // Pour récupérer les PREVISIONS (5 jours) par coordonnées GPS
  getPrevisionsParCoordonnees(lat: number, lon: number): Observable<any> {
    const url = `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&lang=en`;
    return this.http.get(url);
  }

}
