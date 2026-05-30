// 1. N'oubliez pas d'importer 'signal' depuis @angular/core
import { Component, OnInit, signal } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { MeteoService } from '../../services/meteo';
import { Recherche } from '../../components/recherche/recherche';
import { MeteoCard } from '../../components/meteo-card/meteo-card';
import { ForecastPanel } from '../../components/forecast-panel/forecast-panel';
import { ActivatedRoute } from '@angular/router'; //pour les villes en favoris

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule, Recherche,MeteoCard,ForecastPanel],
  templateUrl: './accueil.html',
  styleUrl: './accueil.css'
})
export class Accueil implements OnInit {
  // 2. On transforme la variable classique en Signal (initialisé à null)
  donneesMeteo = signal<any>(null);

  constructor(
    private meteoService: MeteoService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // 3. On écoute les paramètres de l'URL
    this.route.queryParams.subscribe(params => {
      const villeDepuisFavoris = params['ville'];
      
      if (villeDepuisFavoris) {
        // Si on vient de la page favoris avec une ville précise
        this.rechercherMeteo(villeDepuisFavoris);
      } else {
        // S'il n'y a rien dans l'URL, on charge la ville par défaut
        this.rechercherMeteo('Casablanca'); 
      }
    });
  }

  rechercherMeteo(ville: string) {
    // 3. On utilise .set() pour modifier la valeur d'un signal
    this.donneesMeteo.set(null); 

    this.meteoService.getMeteoActuelle(ville).subscribe({
      next: (data) => {
        // 4. Dès que les données arrivent, le signal force la mise à jour de l'écran !
        this.donneesMeteo.set(data); 
      },
      error: (err) => {
        alert("City not found!"); // Fait disparaître le chargement et prévient l'utilisateur
        this.rechercherMeteo('Casablanca'); // Recharge une ville par défaut
      }
    });
  }

  rechercherParCoordonnees(lieu: {lat: number, lon: number, nom: string}) {
    this.donneesMeteo.set(null); 

    this.meteoService.getMeteoParCoordonnees(lieu.lat, lieu.lon).subscribe({
      next: (data) => {
        data.name = lieu.nom; // 👈 Astuce de pro : On force le nom du quartier à l'écran !
        this.donneesMeteo.set(data);
      },
      error: (err) => {
        alert("Weather data not available for this location.");
        this.rechercherMeteo('Casablanca');
      }
    });
  }

  utiliserGeolocalisation() {
    // 1. On affiche le texte "Chargement..."
    this.donneesMeteo.set(null); 

    // 2. On vérifie si le navigateur supporte la géolocalisation
    if (navigator.geolocation) {
      
      // 3. On demande la position de l'utilisateur
      navigator.geolocation.getCurrentPosition(
        // Si l'utilisateur accepte :
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          
          // On appelle notre nouvelle méthode du service
          this.meteoService.getMeteoParCoordonnees(lat, lon).subscribe({
            next: (data) => this.donneesMeteo.set(data),
            error: (err) => console.error('Erreur API Géoloc', err)
          });
        },
        // Si l'utilisateur refuse ou s'il y a une erreur :
        (erreur) => {
          console.warn('Géolocalisation refusée ou indisponible.', erreur);
          alert('Impossible de vous localiser. Affichage par défaut.');
          this.utiliserGeolocalisation();
        }
      );
    } else {
      alert("Votre navigateur ne supporte pas la géolocalisation.");
    }
  }
}