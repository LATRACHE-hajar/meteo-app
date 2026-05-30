import { Routes } from '@angular/router';
import { Accueil } from './pages/accueil/accueil';
import { Comparateur } from './pages/comparateur/comparateur';
import { Favoris } from './pages/favoris/favoris';
export const routes: Routes = [
  { path: '', component: Accueil }, 
  { path: 'favoris', component: Favoris },
  { path: 'comparer', component: Comparateur }, 
  { path: '**', redirectTo: '' } 
];