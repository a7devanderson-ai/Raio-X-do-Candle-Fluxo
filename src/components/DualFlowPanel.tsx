import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Minus } from 'lucide-react';
import { FlowDataPayload, FlowDirection } from '../types/flow';
import { formatPriceWin, formatSignedNumber } from '../utils/formatters';

interface DualFlowPanelProps {
  data: FlowDataPayload;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const DualFlowPanel: React.FC<DualFlowPanelProps> = ({ data }) => {
  const [pulseWindow, setPulseWindow] = useState<'30s' | '1m'>('30s');
  const { candle5m, delta5m, pulse, macroDirection } = data;

  const pointsChange = candle5m.close - candle5m.open;
  const deltaDirection: FlowDirection =
    delta5m.net >= 140 ? 'buy' : delta5m.net <= -140 ? 'sell' : 'neutral';

  const deltaColor =
    deltaDirection === 'buy'
      ? 'text-[#10E589]'
      : deltaDirection === 'sell'
      ? 'text-[#FF435A]'
      : 'text-[#F5A623]';

  const candlePricePositive = pointsChange >= 0;

  // Candle SVG geometry
  const range = Math.max(candle5m.high - candle5m.low, 30);
  const pad = range * 0.14;
  const maxP = candle5m.high + pad;
  const minP = candle5m.low - pad;
  const toY = (p: number) => ((maxP - p) / (maxP - minP)) * 92 + 6;

  const yHigh = toY(candle5m.high);
  const yLow = toY(candle5m.low);
  const yOpen = toY(candle5m.open);
  const yClose = toY(candle5m.close);
  const bodyTop = Math.min(yOpen, yClose);
  const bodyHeight = Math.max(Math.abs(yClose - yOpen), 6);

  const candleStroke = candlePricePositive ? '#10E589' : '#FF435A';
  const internalDeltaFill =
    deltaDirection === 'buy'
      ? 'rgba(16, 229, 137, 0.30)'
      : deltaDirection === 'sell'
      ? 'rgba(255, 67, 90, 0.32)'
      : 'rgba(245, 166, 35, 0.25)';

  // Fast Pulse values
  const activePulseDelta = pulseWindow === '30s' ? pulse.delta30s : pulse.delta1m;
  const activePulseIntensity =
    pulseWindow === '30s'
      ? clamp(Math.round((pulse.delta30s / 420) * 100), -100, 100)
      : clamp(Math.round((pulse.delta1m / 760) * 100), -100, 100);

  const pulseColor =
    activePulseDelta > 45
      ? 'text-[#10E589]'
      : activePulseDelta < -45
      ? 'text-[#FF435A]'
      : 'text-[#F5A623]';

  const pulseBarWidth = Math.min(Math.abs(activePulseIntensity) / 2, 50);
  const isPulsePositive = activePulseIntensity >= 0;

  const pulseDirection: FlowDirection =
    pulse.delta30s >= 65 ? 'buy' : pulse.delta30s <= -65 ? 'sell' : 'neutral';
  const referenceDir: FlowDirection =
    pointsChange >= 20 ? 'buy' : pointsChange <= -20 ? 'sell' : macroDirection;

  const alignmentWith5m =
    pulseDirection === 'neutral' || referenceDir === 'neutral'
      ? 'neutral'
      : pulseDirection === referenceDir
      ? 'aligned'
      : 'divergent';

  const AlignmentIcon =
    alignmentWith5m === 'aligned'
      ? CheckCircle2
      : alignmentWith5m === 'divergent'
      ? AlertTriangle
      : Minus;

  const alignmentColor =
    alignmentWith5m === 'aligned'
      ? 'text-[#10E589]'
      : alignmentWith5m === 'divergent'
      ? 'text-[#FF435A]'
      : 'text-[#F5A623]';

  const alignmentShort =
    alignmentWith5m === 'aligned'
      ? 'A favor do 5m'
      : alignmentWith5m === 'divergent'
      ? 'Contra o 5m'
      : 'Neutro';

  return (
    <section className="rounded-xl bg-[#12171F] border border-white/[0.08] p-5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-white/[0.07]">
        <h2 className="text-sm font-semibold tracking-tight text-[#D4AF37]">
          Candle 5m &amp; Fluxo
        </h2>
        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#94A3B8]">
          <span className="text-[#E6EDF3] font-medium">
            {formatPriceWin(candle5m.close)}
          </span>
          <span className={candlePricePositive ? 'text-[#10E589]' : 'text-[#FF435A]'}>
            {formatSignedNumber(pointsChange)} pts
          </span>
          <span aria-hidden="true" className="text-[#3E4856]">
            ·
          </span>
          <span>{formatTimer(candle5m.remainingSeconds)}</span>
        </div>
      </div>

      {/* Middle: Candle Visual + Delta 5m */}
      <div className="py-5 flex items-center justify-between gap-5">
        {/* Candle Visual SVG */}
        <div className="flex flex-col items-center shrink-0 pr-4 border-r border-white/[0.07]">
          <svg
            width="64"
            height="104"
            viewBox="0 0 64 104"
            aria-label="Candle visual 5 minutos com delta interno"
          >
            <line
              x1="6"
              y1={yOpen}
              x2="58"
              y2={yOpen}
              stroke="rgba(212,175,55,0.45)"
              strokeDasharray="2 2"
            />
            <line
              x1="32"
              y1={yHigh}
              x2="32"
              y2={yLow}
              stroke={candleStroke}
              strokeWidth="2"
            />
            <rect
              x="18"
              y={bodyTop}
              width="28"
              height={bodyHeight}
              rx="2"
              fill={internalDeltaFill}
              stroke={candleStroke}
              strokeWidth="1.75"
            />
            <polygon
              points={`50,${yClose} 57,${yClose - 4} 57,${yClose + 4}`}
              fill="#D4AF37"
            />
          </svg>
          <span className="mt-1 text-[11px] font-mono tabular-nums text-[#7C8798]">
            Amp {candle5m.amplitudePts} pts
          </span>
        </div>

        {/* Delta 5m Primary Readout */}
        <div className="flex-1 min-w-0">
          <span className="text-xs text-[#8B95A5]">Delta 5 min</span>
          <div
            className={`mt-1 font-mono text-4xl font-bold tracking-tight tabular-nums leading-none ${deltaColor}`}
          >
            {formatSignedNumber(delta5m.net)}
          </div>

          <div className="mt-4 h-2.5 w-full rounded-full bg-[#1A212B] overflow-hidden flex">
            <div
              className="h-full bg-[#10E589] transition-[width] duration-300"
              style={{ width: `${delta5m.buyPct}%` }}
            />
            <div
              className="h-full bg-[#FF435A] transition-[width] duration-300"
              style={{ width: `${delta5m.sellPct}%` }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-[#10E589]">C {delta5m.buyPct}%</span>
            <span className="text-[#6B778C]">
              {delta5m.totalVolume.toLocaleString('pt-BR')} cts
            </span>
            <span className="text-[#FF435A]">V {delta5m.sellPct}%</span>
          </div>
        </div>
      </div>

      {/* Bottom: Pulso Rápido (30s / 1m) */}
      <div className="pt-4 border-t border-white/[0.07]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#E6EDF3]">Pulso Rápido</span>
            <span className={`inline-flex items-center gap-1 text-xs font-medium ${alignmentColor}`}>
              <AlignmentIcon className="w-3.5 h-3.5" />
              {alignmentShort}
            </span>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-md bg-[#0B0E13] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setPulseWindow('30s')}
              className={`px-2 py-0.5 text-[11px] font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pulseWindow === '30s'
                  ? 'bg-[#D4AF37]/15 text-[#E8C75A]'
                  : 'text-[#8B95A5] hover:text-[#E6EDF3]'
              }`}
            >
              30s
            </button>
            <button
              type="button"
              onClick={() => setPulseWindow('1m')}
              className={`px-2 py-0.5 text-[11px] font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pulseWindow === '1m'
                  ? 'bg-[#D4AF37]/15 text-[#E8C75A]'
                  : 'text-[#8B95A5] hover:text-[#E6EDF3]'
              }`}
            >
              1m
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative h-2.5 flex-1 rounded-full bg-[#0B0E13] border border-white/[0.06] overflow-hidden">
            <div
              className="absolute top-0 bottom-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#D4AF37]/60 z-10"
              aria-hidden="true"
            />
            {isPulsePositive ? (
              <div
                className="absolute top-0 bottom-0 left-1/2 bg-[#10E589] transition-[width] duration-300"
                style={{ width: `${pulseBarWidth}%` }}
              />
            ) : (
              <div
                className="absolute top-0 bottom-0 right-1/2 bg-[#FF435A] transition-[width] duration-300"
                style={{ width: `${pulseBarWidth}%` }}
              />
            )}
          </div>

          <span className={`font-mono text-base font-bold tabular-nums min-w-[64px] text-right ${pulseColor}`}>
            {formatSignedNumber(activePulseDelta)}
          </span>
        </div>
      </div>
    </section>
  );
};
