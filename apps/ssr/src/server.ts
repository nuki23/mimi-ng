import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import { ROUTES } from './app';

const engine = new AngularNodeAppEngine({ allowedHosts: ['127.0.0.1'] });

/** Pinta una página; los archivos los sirve `check.mjs`, que es quien levanta el servidor. */
export const reqHandler = createNodeRequestHandler(async (request, response, next) => {
  const page = await engine.handle(request);
  if (page) await writeResponseToNodeResponse(page, response);
  else next();
});

/** Las páginas que recorre `check.mjs`. */
export const paths = ROUTES.map((route) => `/${route.path}`);
