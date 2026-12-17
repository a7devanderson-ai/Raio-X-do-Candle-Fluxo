import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  PauseCircle,
} from 'lucide-react';
import { FlowDataPayload } from '../types/flow';
import { FlowSummaryCard } from './FlowSummaryCard';

interface StatusAndSummaryPanelProps {
  data: FlowDataPayload;
  onOpenScannerPreview: () => void;
}

export const StatusAndSummaryPanel: React.FC<StatusAndSummaryPanelProps> = ({
  data,
  onOpenScannerPreview,
}) => {
  const { efficiency, delta5m } = data;

  const isClean = efficiency.status === 'clean_flow';
  const isAbsorption = efficiency.status === 'possible_absorption';

  const statusTone = isClean
    ? delta5m.net < -140
      ? {
          text: 'text-[#FF435A]',
          Icon: CheckCircle2,
          shortLabel: 'Fluxo Limpo (Venda)',
        }
      : {
          text: 'text-[#10E589]',
          Icon: CheckCircle2,
          shortLabel: 'Fluxo Limpo',
        }
    : isAbsorption
    ? {
        text: 'text-[#F5A623]',
        Icon: AlertTriangle,
        shortLabel: 'Possível Absorção',
      }
    : {
        text: 'text-[#F5A623]',
        Icon: PauseCircle,
        shortLabel: 'Baixa Liquidez',
      };

  const StatusIcon = statusTone.Icon;

  return (
    <section className="rounded-xl bg-[#12171F] border border-white/[0.08] p-5 flex flex-col justify-between h-full">
      {/* Top Zone: Fluxo Limpo vs Absorção */}
      <div>
        <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-white/[0.07]">
          <h2 className="text-sm font-semibold tracking-tight text-[#D4AF37]">
            Deslocamento vs. Absorção
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#8B95A5]">
            {efficiency.ptsPer1kContracts.toFixed(1).replace('.', ',')} pts/1k
          </span>
        </div>

        <div className="py-5">
          <div className="flex items-center gap-2.5">
            <StatusIcon className={`w-6 h-6 shrink-0 ${statusTone.text}`} />
            <span className={`font-display text-2xl font-bold tracking-tight ${statusTone.text}`}>
              {statusTone.shortLabel}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3 text-xs font-mono tabular-nums text-[#94A3B8]">
            <span>
              Esforço <strong className="text-[#E6EDF3] font-medium">{efficiency.effortPct}%</strong>
            </span>
            <span aria-hidden="true" className="text-[#3E4856]">
              ·
            </span>
            <span>
              Desloc.{' '}
              <strong className={`font-medium ${statusTone.text}`}>
                {efficiency.displacementPct}%
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#3E4856]">
              ·
            </span>
            <span>{efficiency.displacementPts} pts</span>
          </div>
        </div>
      </div>

      {/* Bottom Zone: Standalone <FlowSummaryCard /> ready to export */}
      <div className="pt-4 border-t border-white/[0.07]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-medium text-[#D4AF37]">
            Card Resumo · &lt;FlowSummaryCard /&gt;
          </span>
          <button
            type="button"
            onClick={onOpenScannerPreview}
            className="inline-flex items-center gap-1 text-xs text-[#94A3B8] hover:text-[#E8C75A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Scanner</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <FlowSummaryCard data={data} compact />
      </div>
    </section>
  );
};
