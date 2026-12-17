import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  ExternalLink,
  Minus,
} from 'lucide-react';
import { FlowDataPayload, FlowDirection } from '../types/flow';
import { formatSignedNumber } from '../utils/formatters';

export interface FlowSummaryCardProps {
  /** Payload padronizado vindo do serviço/hook ou backend Python/MT5 */
  data: FlowDataPayload;
  /** Variante compacta (padrão) para encaixe direto em Scanner Macro */
  compact?: boolean;
  /** Ação opcional para abrir o Raio-X completo a partir do Scanner */
  onOpenFullXRay?: () => void;
}

function deriveSummaryVerdict(data: FlowDataPayload): {
  headline: string;
  tone: FlowDirection;
  statusText: string;
} {
  const { delta5m, drippingAlert, efficiency, lotBands } = data;

  if (efficiency.status === 'possible_absorption') {
    return {
      headline: 'Possível Absorção',
      tone: 'neutral',
      statusText: 'Possível Absorção',
    };
  }

  if (efficiency.status === 'low_liquidity') {
    return {
      headline: 'Fluxo Neutro',
      tone: 'neutral',
      statusText: 'Baixa Liquidez',
    };
  }

  if (drippingAlert.active && drippingAlert.direction === 'sell') {
    return {
      headline: 'Pressão Vendedora 50+',
      tone: 'sell',
      statusText: 'Gotejamento 50+',
    };
  }

  if (drippingAlert.active && drippingAlert.direction === 'buy') {
    return {
      headline: 'Pressão Compradora 50+',
      tone: 'buy',
      statusText: 'Gotejamento 50+',
    };
  }

  if (delta5m.net <= -140 || lotBands.continuous_50_499.net <= -200) {
    return {
      headline: 'Fluxo Vendedor Limpo',
      tone: 'sell',
      statusText: 'Fluxo Limpo',
    };
  }

  if (delta5m.net >= 140 || lotBands.continuous_50_499.net >= 200) {
    return {
      headline: 'Fluxo Comprador Limpo',
      tone: 'buy',
      statusText: 'Fluxo Limpo',
    };
  }

  return {
    headline: 'Fluxo Neutro',
    tone: 'neutral',
    statusText: 'Equilíbrio',
  };
}

/**
 * Componente modular e desacoplado pronto para ser extraído e
 * integrado diretamente ao Scanner Macro Winprime.
 */
export const FlowSummaryCard: React.FC<FlowSummaryCardProps> = ({
  data,
  compact = false,
  onOpenFullXRay,
}) => {
  const { delta5m, pulse, lotBands, efficiency } = data;
  const verdict = deriveSummaryVerdict(data);

  const toneStyles =
    verdict.tone === 'buy'
      ? {
          accentText: 'text-[#10E589]',
          border: 'border-[#10E589]/35',
          tint: 'bg-[#10E589]/[0.05]',
          Icon: ArrowUpRight,
        }
      : verdict.tone === 'sell'
      ? {
          accentText: 'text-[#FF435A]',
          border: 'border-[#FF435A]/35',
          tint: 'bg-[#FF435A]/[0.05]',
          Icon: ArrowDownRight,
        }
      : {
          accentText: 'text-[#F5A623]',
          border: 'border-[#F5A623]/35',
          tint: 'bg-[#F5A623]/[0.05]',
          Icon: efficiency.status === 'possible_absorption' ? AlertTriangle : Minus,
        };

  const StatusIcon = toneStyles.Icon;

  return (
    <div
      className={`rounded-lg border ${toneStyles.border} ${toneStyles.tint} bg-[#0D1117] transition-colors duration-200 ${
        compact ? 'p-3.5' : 'p-4'
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#8B95A5]">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className="font-semibold text-[#D4AF37]">{data.symbol}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{verdict.statusText}</span>
        </div>

        {onOpenFullXRay && (
          <button
            type="button"
            onClick={onOpenFullXRay}
            className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[#D4AF37] hover:text-[#E8C75A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Abrir</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Veredito imediato */}
      <div className="mt-2 flex items-center gap-2">
        <StatusIcon className={`w-4 h-4 shrink-0 ${toneStyles.accentText}`} />
        <p className="font-display text-sm font-semibold tracking-tight text-[#F3F6FA] truncate">
          <span className={toneStyles.accentText}>{verdict.headline}</span>
          <span className="mx-1.5 text-[#4B5563]" aria-hidden="true">
            |
          </span>
          <span className="font-mono tabular-nums text-[#E6EDF3]">
            Delta {formatSignedNumber(delta5m.net)}
          </span>
        </p>
      </div>

      {/* Leitura rápida em 1 linha */}
      <div className="mt-2 flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#8B95A5]">
        <span>
          30s{' '}
          <strong
            className={
              pulse.delta30s > 40
                ? 'text-[#10E589] font-semibold'
                : pulse.delta30s < -40
                ? 'text-[#FF435A] font-semibold'
                : 'text-[#F5A623] font-semibold'
            }
          >
            {formatSignedNumber(pulse.delta30s)}
          </strong>
        </span>
        <span aria-hidden="true" className="text-[#3E4856]">
          ·
        </span>
        <span>
          50–499{' '}
          <strong
            className={
              lotBands.continuous_50_499.net > 100
                ? 'text-[#10E589] font-semibold'
                : lotBands.continuous_50_499.net < -100
                ? 'text-[#FF435A] font-semibold'
                : 'text-[#CBD5E1] font-semibold'
            }
          >
            {formatSignedNumber(lotBands.continuous_50_499.net)}
          </strong>
        </span>
      </div>
    </div>
  );
};
