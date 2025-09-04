import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { routes } from './app.routes';

// ✅ Correct imports
// import { provideIcons } from 'lucide-angular';
//import { Lock, User } from 'lucide-angular/icons';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),

    // ✅ This works with lucide-angular@0.526.0
    // provideIcons({
    //   Lock,
    //   User
    // })
  ]
};
