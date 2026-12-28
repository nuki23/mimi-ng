import { type BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { RenderMode, provideServerRendering, withRoutes } from '@angular/ssr';
import { App, PROVIDERS } from './app';

export default (context: BootstrapContext) =>
  bootstrapApplication(
    App,
    {
      providers: [
        PROVIDERS,
        provideServerRendering(withRoutes([{ path: '**', renderMode: RenderMode.Server }])),
      ],
    },
    context,
  );
