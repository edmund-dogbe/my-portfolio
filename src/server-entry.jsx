// Build-time entry for scripts/prerender.mjs. It is bundled with Vite's production SSR build,
// so imported images resolve to the same hashed /assets/ URLs the client build emits.
// Never loaded by the browser, so fast refresh does not apply.
/* eslint-disable react-refresh/only-export-components */
import { renderToString } from 'react-dom/server';
import App from './App';

export { SEO, SITE_URL, PERSONAL_INFO } from './config/constants';

export function render(path) {
  return renderToString(<App initialPath={path} />);
}
