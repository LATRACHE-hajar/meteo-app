import { Component, input, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeteoService } from '../../services/meteo';
import Chart from 'chart.js/auto'; // Importation de Chart.js
import { TemperaturePipe } from '../../pipes/temperature.pipe';

@Component({
  selector: 'app-forecast-panel',
  standalone: true,
  imports: [CommonModule,TemperaturePipe],
  templateUrl: './forecast-panel.html',
  styleUrl: './forecast-panel.css'
})
export class ForecastPanel {
  // Reçoit le nom de la ville depuis le composant parent
 coordonnees = input.required<{lat: number, lon: number}>();
  
  // Stocke les 5 jours filtrés
  previsions5Jours = signal<any[]>([]); 
  
  // Variable pour stocker l'instance du graphique
  chart: any; 

  constructor(private meteoService: MeteoService) {
    // L'effect se déclenche automatiquement si la 'ville()' change
    effect(() => {
      if (this.coordonnees()) {
        this.chargerPrevisions(this.coordonnees().lat, this.coordonnees().lon);
      }
    });
  }

  chargerPrevisions(lat: number, lon: number) {
  this.meteoService.getPrevisionsParCoordonnees(lat, lon).subscribe({
    next: (data) => {
      const aujourdHui = new Date().toISOString().split('T')[0];
      const groupesParJour = data.list.reduce((acc: any, item: any) => {
        const date = item.dt_txt.split(' ')[0]; 
        if (date === aujourdHui) return acc;
        if (!acc[date]) {
          let iconeJour = item.weather[0].icon.replace('n', 'd'); 
          acc[date] = { temps: [], icon: iconeJour };
        }
        acc[date].temps.push(item.main.temp_max, item.main.temp_min);
        return acc;
      }, {});
      const previsionsCalculees = Object.keys(groupesParJour).slice(0, 5).map(date => {
        const tempsDuJour = groupesParJour[date].temps;
        return {
          date: date,
          icon: groupesParJour[date].icon,
          temp_max: Math.max(...tempsDuJour),
          temp_min: Math.min(...tempsDuJour)
        };
      });
      this.previsions5Jours.set(previsionsCalculees);
      this.dessinerGraphique(previsionsCalculees);
    }
  });
  }
  

  dessinerGraphique(donnees: any[]) {
  if (this.chart) {
    this.chart.destroy();
  }

  const labels = donnees.map(d => {
    const date = new Date(d.date);
    return date.toLocaleDateString('fr-FR', { weekday: 'short' });
  });
  
  const temperaturesMax = donnees.map(d => Math.round(d.temp_max));

  this.chart = new Chart('canvasPrevisions', {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Temp Max (°C)',
        data: temperaturesMax,
        borderColor: '#e11d48', 
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false, 
      plugins: { legend: { display: false } },
      scales: {
        x: {
          ticks: { color: 'rgba(255, 255, 255, 0.8)'},
          grid: { 
            color: 'rgba(255, 255, 255, 0.1)', 
            display: true 
          }
        },
      y: {
        ticks: { color: 'rgba(255, 255, 255, 0.8)'},
        grid: { 
          color: 'rgba(255, 255, 255, 0.1)', 
          display: true 
        }
      }
      }
    }
  });
  }
}