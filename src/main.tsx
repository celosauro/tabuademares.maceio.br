import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SharePage } from './pages/SharePage'
import { SSRDataProvider } from './contexts/SSRDataContext'
import { TideData } from './types/tide'
import { PeriodKey } from './utils/period'
import { isShareRoute } from './utils/routes'

// Lê os dados SSR serializados no HTML pelo vite-prerender-plugin
function getSSRData(): Map<PeriodKey, TideData> {
  const initialData = new Map<PeriodKey, TideData>();
  
  try {
    const prerenderDataEl = document.getElementById('prerender-data');
    if (prerenderDataEl) {
      const data = JSON.parse(prerenderDataEl.textContent || '{}');
      if (data.period && data.tideData) {
        initialData.set(data.period as PeriodKey, data.tideData as TideData);
        console.log('[Hydrate] Dados SSR carregados para:', data.period);
      }
    }
  } catch (e) {
    console.warn('[Hydrate] Erro ao ler dados SSR:', e);
  }
  
  return initialData;
}

const container = document.getElementById('root')!;
const ssrData = getSSRData();

// A rota /share é renderizada só no cliente (o prerender gera apenas o shell)
if (isShareRoute(window.location.pathname)) {
  createRoot(container).render(
    <StrictMode>
      <SSRDataProvider>
        <SharePage />
      </SSRDataProvider>
    </StrictMode>
  );
} else if (container.hasChildNodes() && ssrData.size > 0) {
  hydrateRoot(
    container,
    <StrictMode>
      <SSRDataProvider initialData={ssrData}>
        <App />
      </SSRDataProvider>
    </StrictMode>
  );
} else {
  createRoot(container).render(
    <StrictMode>
      <SSRDataProvider>
        <App />
      </SSRDataProvider>
    </StrictMode>
  );
}
