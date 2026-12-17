import React, { useState } from 'react';
import { Check, Code2, Copy, LayoutGrid } from 'lucide-react';
import { FlowDataPayload } from '../types/flow';
import { formatPriceWin } from '../utils/formatters';
import { FlowSummaryCard } from './FlowSummaryCard';

interface ScannerIntegrationPreviewProps {
  data: FlowDataPayload;
  mode: 'scanner' | 'contract';
  onOpenFullXRay: () => void;
}

const INTEGRATION_SNIPPET = `import {
  setExternalFlowData,
  connectFlowWebSocket,
} from './services/flowDataService';
import { FlowDataPayload } from './types/flow';

// 1) WebSocket direto do backend Python (FastAPI + MetaTrader 5):
const disconnect = connectFlowWebSocket('wss://seu-backend/ws/winfut');

// 2) Ou via API REST / Firestore onSnapshot:
// onSnapshot(docRef, (snap) => {
//   setExternalFlowData(snap.data() as FlowDataPayload);
// });

// Ao receber o primeiro payload real em setExternalFlowData(data),
// a simulacao de fallback e desativada automaticamente.`;

export const ScannerIntegrationPreview: React.FC<ScannerIntegrationPreviewProps> = ({
  data,
  mode,
  onOpenFullXRay,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (mode === 'contract') {
    const jsonPreview = JSON.stringify(data, null, 2);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-xl bg-[#12171F] border border-white/[0.08] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
              <h2 className="text-[15px] font-semibold text-[#D4AF37] inline-flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#D4AF37]" />
                Integração Python / MetaTrader 5
              </h2>
              <button
                type="button"
                onClick={() => handleCopy(INTEGRATION_SNIPPET)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#E8C75A] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10E589]" />
                    <span className="text-[#10E589]">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Exemplo</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-xs text-[#94A3B8] leading-relaxed">
              A camada de dados está isolada em{' '}
              <code className="font-mono text-[#E8C75A]">src/services/flowDataService.ts</code>{' '}
              e <code className="font-mono text-[#E8C75A]">src/hooks/useFlowData.ts</code>.
              Basta chamar <code className="font-mono text-[#E8C75A]">setExternalFlowData(data)</code>{' '}
              com o JSON vindo do Python/MT5 (WebSocket, REST ou Firestore).
            </p>

            <pre className="mt-4 rounded-lg bg-[#080A0C] border border-white/[0.07] p-4 text-xs font-mono text-[#CBD5E1] overflow-x-auto leading-relaxed">
              <code>{INTEGRATION_SNIPPET}</code>
            </pre>
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.07]">
            <span className="text-xs text-[#8B95A5] block mb-2.5">
              Saída renderizada em tempo real pelo componente extraível:
            </span>
            <FlowSummaryCard
              data={data}
              compact
              onOpenFullXRay={onOpenFullXRay}
            />
          </div>
        </section>

        <section className="lg:col-span-7 rounded-xl bg-[#12171F] border border-white/[0.08] p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#D4AF37]">
                Contrato Completo — FlowDataPayload
              </h2>
              <p className="text-xs text-[#8B95A5] mt-0.5">
                Schema JSON padronizado com todas as chaves oficiais
              </p>
            </div>
            <span className="font-mono text-xs text-[#8B95A5]">
              src/types/flow.ts
            </span>
          </div>

          <pre className="mt-4 rounded-lg bg-[#080A0C] border border-white/[0.07] p-4 text-[11px] font-mono text-[#CBD5E1] overflow-auto max-h-[460px] leading-relaxed tabular-nums">
            <code>{jsonPreview}</code>
          </pre>
        </section>
      </div>
    );
  }

  // Scanner Macro Preview Mode
  const macroBiasText =
    data.macroDirection === 'buy'
      ? 'Alta (Acima VWAP)'
      : data.macroDirection === 'sell'
      ? 'Baixa (Abaixo VWAP)'
      : 'Lateral (Em VWAP)';
  const macroBiasColor =
    data.macroDirection === 'buy'
      ? 'text-[#10E589]'
      : data.macroDirection === 'sell'
      ? 'text-[#FF435A]'
      : 'text-[#F5A623]';

  return (
    <section className="rounded-xl bg-[#12171F] border border-white/[0.08] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/[0.07]">
        <div>
          <h2 className="text-[15px] font-semibold text-[#D4AF37] inline-flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#D4AF37]" />
            Encaixe no Scanner Macro Winprime
          </h2>
          <p className="text-xs text-[#8B95A5] mt-0.5">
            Demonstração de como o componente <code className="font-mono text-[#E8C75A]">&lt;FlowSummaryCard /&gt;</code> convive com indicadores macro sem poluir o grid
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFullXRay}
          className="px-3.5 py-1.5 rounded-md text-xs font-medium text-[#E8C75A] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Voltar ao Raio-X Completo
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 rounded-lg bg-[#0D1117] border border-white/[0.07] p-4 flex flex-col justify-between">
          <div className="flex items-baseline justify-between pb-3 border-b border-white/[0.06]">
            <span className="text-sm font-semibold text-[#E6EDF3]">
              Scanner Macro · {data.symbol}
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-[#E8C75A]">
              {formatPriceWin(data.candle5m.close)} pts
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4">
            <div>
              <span className="text-[11px] text-[#7C8798] block">Estrutura M15</span>
              <span className={`text-xs font-semibold mt-1 block ${macroBiasColor}`}>
                {macroBiasText}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#7C8798] block">VWAP Diária</span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#E6EDF3] mt-1 block">
                129.480 pts
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#7C8798] block">Amplitude 5m</span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#E6EDF3] mt-1 block">
                {data.candle5m.amplitudePts} pts
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#7C8798] block">Volume 5m</span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#E6EDF3] mt-1 block">
                {data.delta5m.totalVolume.toLocaleString('pt-BR')} cts
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.06] text-xs text-[#8B95A5]">
            Leitura combinada: use o Macro para contexto de região e o slot{' '}
            <span className="text-[#E8C75A] font-medium">FlowSummaryCard</span> ao lado para
            confirmar se o fluxo 50+ valida ou contradiz a operação.
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg bg-[#090C10] border border-dashed border-[#D4AF37]/40 p-4">
          <div className="flex items-center justify-between text-xs mb-2.5">
            <span className="font-mono text-[#D4AF37]">Slot &lt;FlowSummaryCard /&gt;</span>
            <span className="text-[#7C8798]">Componente isolado</span>
          </div>

          <FlowSummaryCard
            data={data}
            compact
            onOpenFullXRay={onOpenFullXRay}
          />
        </div>
      </div>
    </section>
  );
};
