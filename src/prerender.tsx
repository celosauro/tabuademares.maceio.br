import { renderToString } from 'react-dom/server';
import { StrictMode } from 'react';
import App from './App';
import { SSRDataProvider } from './contexts/SSRDataContext';
import { TideData } from './types/tide';
import { PeriodKey, getCurrentPeriodKey } from './utils/period';
import { isShareRoute } from './utils/routes';
import { loadTideData } from './utils/tideData';

interface PrerenderData {
  url: string;
}

interface HeadElement {
  type: string;
  props: Record<string, string>;
}

interface PrerenderResult {
  html: string;
  data?: Record<string, unknown>;
  head?: {
    lang?: string;
    title?: string;
    elements?: Set<HeadElement>;
  };
}

/**
 * Função de pré-renderização executada durante o build.
 * Gera o HTML estático do componente App para ser injetado no index.html.
 * 
 * @param data - Dados da rota sendo pré-renderizada
 * @returns HTML pré-renderizado com meta tags
 */
export async function prerender(data: PrerenderData): Promise<PrerenderResult> {
  console.log(`[Prerender] Gerando HTML para: ${data.url}`);

  // A rota /share depende da data atual do navegador: gera apenas o shell e renderiza no cliente
  if (isShareRoute(data.url)) {
    return {
      html: '',
      head: {
        lang: 'pt-BR',
        title: 'Compartilhar Maré do Dia - Tábua de Marés Maceió',
        elements: new Set<HeadElement>([
          { type: 'meta', props: { name: 'robots', content: 'noindex, nofollow' } },
        ]),
      },
    };
  }

  // Carrega os dados do mês atual para SSR
  const currentPeriod = getCurrentPeriodKey();
  const tideData = await loadTideData(currentPeriod);

  // Cria o mapa de dados iniciais para o SSR
  const initialData = new Map<PeriodKey, TideData>();
  initialData.set(currentPeriod, tideData);

  console.log(`[Prerender] Mês atual: ${currentPeriod}, dados: ${tideData.monthName} ${tideData.year}`);

  // Renderiza o componente App com os dados pré-carregados
  const html = renderToString(
    <StrictMode>
      <SSRDataProvider initialData={initialData}>
        <App />
      </SSRDataProvider>
    </StrictMode>
  );

  console.log(`[Prerender] HTML gerado com ${html.length} caracteres`);

  // Serializa os dados do mês atual para o cliente
  const ssrData = {
    period: currentPeriod,
    tideData: tideData,
  };

  // Retorna o HTML pré-renderizado com dados serializados
  // O plugin injeta os dados em <script type="application/json" id="prerender-data">
  return {
    html,
    data: ssrData,
    head: {
      lang: 'pt-BR',
      title: 'Tábua de Marés Maceió 2027 - Horários de Maré Alagoas',
    }
  };
}
