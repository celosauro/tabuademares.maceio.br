import { DayData, MONTHS, TideData } from '../types/tide';
import { PeriodKey } from './period';

interface RawTideData {
  ano: number;
  mes: number;
  mesNome: string;
  fonte: string;
  dataExtracao: string;
  dias: {
    dia: number;
    diaSemana: string;
    mares: {
      hora: string;
      altura: number;
    }[];
  }[];
}

function transformData(raw: RawTideData): TideData {
  return {
    year: raw.ano,
    month: raw.mes,
    monthName: raw.mesNome,
    source: raw.fonte,
    extractionDate: raw.dataExtracao,
    days: raw.dias.map((dia): DayData => ({
      day: dia.dia,
      weekDay: dia.diaSemana,
      tides: dia.mares.map((mare) => ({
        time: mare.hora,
        height: mare.altura,
      })),
    })),
  };
}

// Um chunk por mês, carregado sob demanda
const dataLoaders = import.meta.glob<RawTideData>('../data/*/*.json', { import: 'default' });

export async function loadTideData(period: PeriodKey): Promise<TideData> {
  const [year, month] = period.split('-');
  const monthKey = MONTHS[Number(month) - 1]?.key;
  const loader = dataLoaders[`../data/${year}/${monthKey}_${year}.json`];

  if (!loader) throw new Error(`Sem dados de maré para o período ${period}`);
  return transformData(await loader());
}
