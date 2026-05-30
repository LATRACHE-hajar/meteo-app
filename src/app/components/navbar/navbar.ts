import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router'; 
import { PreferencesService } from '../../services/preferences';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive], 
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  // On injecte le service public pour pouvoir l'utiliser dans le HTML
  constructor(public prefs: PreferencesService) {}
 }