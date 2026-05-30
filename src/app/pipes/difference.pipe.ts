import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'difference',
  standalone: true
})
export class DifferencePipe implements PipeTransform {
  // Prend la valeur de la ville 1, la compare à la ville 2, et ajoute une unité (ex: °C ou %)
  transform(valeur1: number, valeur2: number, unite: string = ''): string {
    if (valeur1 === undefined || valeur2 === undefined) return '';
    
    const diff = valeur1 - valeur2;
    // Si la différence est positive, on ajoute un "+", sinon le "-" se met tout seul
    const signe = diff > 0 ? '+' : ''; 
    
    // On retourne la différence arrondie
    return `(${signe}${Math.round(diff)}${unite})`;
  }
}