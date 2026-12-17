import React, { useState } from 'react';
import { Code2 } from 'lucide-react';
import { useFlowData } from './hooks/useFlowData';
import { DualFlowPanel } from './components/DualFlowPanel';
import { LotTiersPanel } from './components/LotTiersPanel';
import { StatusAndSummaryPanel } from './components/StatusAndSummaryPanel';
import { ScannerIntegrationPreview } from './components/ScannerIntegrationPreview';

type WorkspaceView = 'xray' | 'scanner' | 'contract';

export function App() {
  const { data } = useFlowData();
  const [activeView, setActiveView] = useState<WorkspaceView>('xray');

  return (
    <div className="min-h-screen bg-[#080A0C] text-[#E6EDF3] flex flex-col">
      {/* Top Navigation Bar — 3-Zone Winprime Contract */}
      <header className="border-b border-white/[0.07] bg-[#0B0E13]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveView('xray')}
            className="font-display text-base font-bold tracking-tight text-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Winprime Capital
          </button>

          <nav
            aria-label="Modos de visualização"
            className="flex items-center gap-6 text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveView('xray')}
              className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'xray'
                  ? 'border-[#D4AF37] text-[#F3F6FA]'
                  : 'border-transparent text-[#8B95A5] hover:text-[#E6EDF3]'
              }`}
            >
              Raio-X do Candle
            </button>
            <button
              type="button"
              onClick={() => setActiveView('scanner')}
              className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'scanner'
                  ? 'border-[#D4AF37] text-[#F3F6FA]'
                  : 'border-transparent text-[#8B95A5] hover:text-[#E6EDF3]'
              }`}
            >
              Scanner Macro
            </button>
            <button
              type="button"
              onClick={() => setActiveView('contract')}
              className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'contract'
                  ? 'border-[#D4AF37] text-[#F3F6FA]'
                  : 'border-transparent text-[#8B95A5] hover:text-[#E6EDF3]'
              }`}
            >
              Contrato TS
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveView(activeView === 'contract' ? 'xray' : 'contract')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold text-[#080A0C] bg-[#D4AF37] hover:bg-[#E8C75A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{activeView === 'contract' ? 'Voltar ao Painel' : 'Exportar Card'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content — Clean 3-Block Live Trading Viewport */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-6 py-5 flex flex-col gap-4">
        {/* Clean 1-Line Context Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h1 className="text-lg font-bold tracking-tight text-[#F3F6FA]">
              Raio-X do Candle &amp; Fluxo
            </h1>
            <span className="text-xs font-mono text-[#8B95A5]">
              <strong className="text-[#D4AF37] font-semibold">{data.symbol}</strong> · Ao Vivo
            </span>
          </div>

          <span className="text-xs font-mono text-[#8B95A5]">
            Macro:{' '}
            <strong
              className={
                data.macroDirection === 'buy'
                  ? 'text-[#10E589] font-semibold'
                  : data.macroDirection === 'sell'
                  ? 'text-[#FF435A] font-semibold'
                  : 'text-[#F5A623] font-semibold'
              }
            >
              {data.macroDirection === 'buy'
                ? 'Alta'
                : data.macroDirection === 'sell'
                ? 'Baixa'
                : 'Neutro'}
            </strong>
          </span>
        </div>

        {/* Strictly 3 Core Bento Blocks */}
        {activeView === 'xray' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <DualFlowPanel data={data} />
            <LotTiersPanel data={data} />
            <StatusAndSummaryPanel
              data={data}
              onOpenScannerPreview={() => setActiveView('scanner')}
            />
          </div>
        ) : (
          <ScannerIntegrationPreview
            data={data}
            mode={activeView}
            onOpenFullXRay={() => setActiveView('xray')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
