import React from 'react';
import { AlertTriangle, Flame, ShieldCheck } from 'lucide-react';
import { FlowDataPayload } from '../types/flow';
import { formatSignedNumber } from '../utils/formatters';

interface LotTiersPanelProps {
  data: FlowDataPayload;
}

export const LotTiersPanel: React.FC<LotTiersPanelProps> = ({ data }) => {
  const { lotBands, drippingAlert } = data;
  const cont = lotBands.continuous_50_499;
  const retail = lotBands.retail_1_49;
  const inst = lotBands.institutional_500_plus;

  const contTotal = cont.buyVolume + cont.sellVolume;
  const contSellPct = contTotal > 0 ? 100 - cont.buyPct : 50;
  const instTotal = inst.buyVolume + inst.sellVolume;
  const withoutInstitutional = instTotal === 0;

  const contDeltaColor =
    cont.net > 80
      ? 'text-[#10E589]'
      : cont.net < -80
      ? 'text-[#FF435A]'
      : 'text-[#F5A623]';

  const alertPalette = drippingAlert.active
    ? drippingAlert.direction === 'buy'
      ? {
          box: 'bg-[#10E589]/[0.08] border-[#10E589]/40',
          title: 'text-[#10E589]',
          Icon: Flame,
          label: 'Gotejamento Comprador',
        }
      : {
          box: 'bg-[#FF435A]/[0.09] border-[#FF435A]/45',
          title: 'text-[#FF435A]',
          Icon: AlertTriangle,
          label: 'Gotejamento Vendedor',
        }
    : {
        box: 'bg-[#0D1117] border-white/[0.07]',
        title: 'text-[#8B95A5]',
        Icon: ShieldCheck,
        label: 'Sem Gotejamento Ativo',
      };

  const AlertIcon = alertPalette.Icon;

  const retailColor =
    retail.net > 60
      ? 'text-[#10E589]'
      : retail.net < -60
      ? 'text-[#FF435A]'
      : 'text-[#94A3B8]';

  const instColor =
    inst.net > 0
      ? 'text-[#10E589]'
      : inst.net < 0
      ? 'text-[#FF435A]'
      : 'text-[#7C8798]';

  return (
    <section className="rounded-xl bg-[#12171F] border border-white/[0.08] p-5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-white/[0.07]">
        <h2 className="text-sm font-semibold tracking-tight text-[#D4AF37]">
          Faixa de Lotes (50–499)
        </h2>
        <span className="text-xs font-mono tabular-nums text-[#8B95A5]">
          {cont.tradeCount} ordens
        </span>
      </div>

      {/* Primary Focus: 50 to 499 Continuous Force */}
      <div className="py-5 flex flex-col justify-center">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <span className="text-xs font-medium text-[#E8C75A]">
              Força Contínua · 50 a 499 lotes
            </span>
            <div
              className={`mt-1.5 font-mono text-4xl font-bold tracking-tight tabular-nums leading-none ${contDeltaColor}`}
            >
              {formatSignedNumber(cont.net)}
            </div>
          </div>

          <div className="text-right font-mono text-xs tabular-nums space-y-1">
            <div className="text-[#10E589]">
              C {cont.buyVolume.toLocaleString('pt-BR')}
            </div>
            <div className="text-[#FF435A]">
              V {cont.sellVolume.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Single Clean Proportion Bar for 50-499 */}
        <div className="mt-4 h-3 w-full rounded-full bg-[#1A212B] overflow-hidden flex">
          <div
            className="h-full bg-[#10E589] transition-[width] duration-300"
            style={{ width: `${cont.buyPct}%` }}
          />
          <div
            className="h-full bg-[#FF435A] transition-[width] duration-300"
            style={{ width: `${contSellPct}%` }}
          />
        </div>

        {/* Dripping / Summed Pressure Alert */}
        <div
          className={`mt-4 rounded-lg border px-3.5 py-3 transition-colors duration-200 ${alertPalette.box}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <AlertIcon className={`w-4 h-4 shrink-0 ${alertPalette.title}`} />
              <span className={`text-xs font-semibold truncate ${alertPalette.title}`}>
                {alertPalette.label}
              </span>
            </div>

            {drippingAlert.active && (
              <span className="font-mono text-xs font-bold tabular-nums text-[#F3F6FA] whitespace-nowrap shrink-0">
                {drippingAlert.streakCount}× · {drippingAlert.totalContracts} cts
              </span>
            )}
          </div>

          {drippingAlert.active && (
            <div className="mt-1 text-[11px] font-mono text-[#CBD5E1]">
              {withoutInstitutional
                ? 'Pressão somada 50–499 sem lotes 500+'
                : 'Pressão somada 50–499 com reforço 500+'}
            </div>
          )}
        </div>
      </div>

      {/* De-emphasized Secondary Tiers (1-49 & 500+) */}
      <div className="pt-3.5 border-t border-white/[0.07] grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-sans text-[#7C8798]">1–49 Varejo</span>
          <span className={`font-semibold ${retailColor}`}>
            {formatSignedNumber(retail.net)}
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2 pl-3 border-l border-white/[0.07]">
          <span className="font-sans text-[#7C8798]">500+ Inst.</span>
          <span className={`font-semibold ${instColor}`}>
            {instTotal === 0 ? 'Ausente' : formatSignedNumber(inst.net)}
          </span>
        </div>
      </div>
    </section>
  );
};
