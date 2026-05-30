import { HttpInterceptorFn } from '@angular/common/http';

export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  // Remplacez par votre vraie clé OpenWeatherMap
  const API_KEY = '6c5780ba650a12b2a6084896e5aad2e8'; 

  // On clone la requête car les requêtes HTTP sont immuables (on ne peut pas les modifier directement)
  // On y ajoute le paramètre 'appid'
  const requeteModifiee = req.clone({
    setParams: {
      appid: API_KEY
    }
  });

  // On passe la requête modifiée au prochain maillon de la chaîne (vers le serveur)
  return next(requeteModifiee);
};