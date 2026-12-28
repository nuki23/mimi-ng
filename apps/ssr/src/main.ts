import { bootstrapApplication } from '@angular/platform-browser';
import { App, PROVIDERS } from './app';

bootstrapApplication(App, { providers: PROVIDERS }).catch((error) => console.error(error));
