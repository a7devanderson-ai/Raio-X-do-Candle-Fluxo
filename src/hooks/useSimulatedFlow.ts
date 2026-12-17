import {
  FlowDataPayload,
  FlowDirection,
  FlowScenarioId,
  LotBandMetrics,
} from '../types/flow';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function roundToTick(price: number): number {
  return Math.round(price / 5) * 5;
}

function buildLotBand(
  buyVolume: number,
  sellVolume: number,
  tradeCount: number
): LotBandMetrics {
  const total = buyVolume + sellVolume;
  return {
    buyVolume,
    sellVolume,
    net: buyVolume - sellVolume,
    tradeCount,
    buyPct: total > 0 ? Math.round((buyVolume / total) * 100) : 50,
  };
}

export interface FallbackSimState {
  scenarioId: FlowScenarioId;
  macroDirection: FlowDirection;
  candle5m: FlowDataPayload['candle5m'];
  lotBands: FlowDataPayload['lotBands'];
  delta30s: number;
  delta1m: number;
  drippingStreak: {
    direction: FlowDirection;
    streakCount: number;
    totalContracts: number;
  };
  displacementPts: number;
  timestamp: number;
}

export function createFallbackState(
  scenarioId: FlowScenarioId = 'macro_up_sell_pressure',
  freshCandle = false
): FallbackSimState {
  const now = Date.now();
  const remainingSeconds = freshCandle ? 288 : 132;
  const scale = freshCandle ? 0.35 : 1;

  if (scenarioId === 'clean_uptrend') {
    const open = 129420;
    const close = freshCandle ? 129465 : 129595;
    const high = close + 10;
    const low = open - 15;
    return {
      scenarioId,
      macroDirection: 'buy',
      timestamp: now,
      candle5m: {
        open,
        high,
        low,
        close,
        remainingSeconds,
        amplitudePts: high - low,
      },
      lotBands: {
        retail_1_49: buildLotBand(Math.round(840 * scale), Math.round(790 * scale), Math.round(92 * scale)),
        continuous_50_499: buildLotBand(Math.round(2340 * scale), Math.round(1380 * scale), Math.round(31 * scale)),
        institutional_500_plus: buildLotBand(freshCandle ? 500 : 1100, freshCandle ? 0 : 500, freshCandle ? 1 : 3),
      },
      delta30s: freshCandle ? 245 : 365,
      delta1m: freshCandle ? 420 : 640,
      drippingStreak: { direction: 'buy', streakCount: freshCandle ? 4 : 6, totalContracts: freshCandle ? 340 : 810 },
      displacementPts: freshCandle ? 45 : 95,
    };
  }

  // Fallback padrão: Macro em Alta + Pressão Vendedora 50+
  const open = 129680;
  const high = 129755;
  const close = freshCandle ? 129715 : 129695;
  const low = 129670;

  return {
    scenarioId: 'macro_up_sell_pressure',
    macroDirection: 'buy',
    timestamp: now,
    candle5m: {
      open,
      high,
      low,
      close,
      remainingSeconds,
      amplitudePts: high - low,
    },
    lotBands: {
      retail_1_49: buildLotBand(Math.round(980 * scale), Math.round(795 * scale), Math.round(108 * scale)),
      continuous_50_499: buildLotBand(Math.round(1140 * scale), Math.round(1965 * scale), Math.round(34 * scale)),
      institutional_500_plus: buildLotBand(0, 0, 0),
    },
    delta30s: freshCandle ? -195 : -295,
    delta1m: freshCandle ? -310 : -515,
    drippingStreak: { direction: 'sell', streakCount: freshCandle ? 5 : 8, totalContracts: freshCandle ? 460 : 940 },
    displacementPts: freshCandle ? 40 : 75,
  };
}

export function advanceFallbackState(prev: FallbackSimState): FallbackSimState {
  const now = Date.now();
  const nextRemaining = prev.candle5m.remainingSeconds <= 2 ? 295 : prev.candle5m.remainingSeconds - 2;

  if (nextRemaining === 295) {
    return createFallbackState(prev.scenarioId, true);
  }

  const r = Math.random();
  const retailBuyAdd = Math.round(20 + Math.random() * 28);
  const retailSellAdd = Math.round(10 + Math.random() * 18);
  let contBuyAdd = 0;
  let contSellAdd = 0;
  let priceDelta = 0;
  let nextStreak = { ...prev.drippingStreak };

  if (r < 0.78) {
    contSellAdd = Math.round(60 + Math.random() * 95);
    priceDelta = r < 0.5 ? -5 : 0;
    nextStreak = {
      direction: 'sell',
      streakCount: Math.min(18, prev.drippingStreak.direction === 'sell' ? prev.drippingStreak.streakCount + 1 : 1),
      totalContracts: prev.drippingStreak.totalContracts + contSellAdd,
    };
  } else {
    contBuyAdd = Math.round(50 + Math.random() * 35);
    priceDelta = 5;
  }

  const tickDelta = retailBuyAdd + contBuyAdd - (retailSellAdd + contSellAdd);
  const nextDelta30s = clamp(Math.round(prev.delta30s * 0.82 + tickDelta * 1.15), -440, -140);
  const nextDelta1m = clamp(Math.round(prev.delta1m * 0.88 + tickDelta * 1.15), -740, -280);
  const nextClose = roundToTick(prev.candle5m.close + priceDelta);
  const nextHigh = Math.max(prev.candle5m.high, nextClose);
  const nextLow = Math.min(prev.candle5m.low, nextClose);

  return {
    ...prev,
    timestamp: now,
    candle5m: {
      ...prev.candle5m,
      high: nextHigh,
      low: nextLow,
      close: nextClose,
      remainingSeconds: nextRemaining,
      amplitudePts: nextHigh - nextLow,
    },
    lotBands: {
      retail_1_49: buildLotBand(
        prev.lotBands.retail_1_49.buyVolume + retailBuyAdd,
        prev.lotBands.retail_1_49.sellVolume + retailSellAdd,
        prev.lotBands.retail_1_49.tradeCount + 2
      ),
      continuous_50_499: buildLotBand(
        prev.lotBands.continuous_50_499.buyVolume + contBuyAdd,
        prev.lotBands.continuous_50_499.sellVolume + contSellAdd,
        prev.lotBands.continuous_50_499.tradeCount + (contBuyAdd > 0 || contSellAdd > 0 ? 1 : 0)
      ),
      institutional_500_plus: prev.lotBands.institutional_500_plus,
    },
    delta30s: nextDelta30s,
    delta1m: nextDelta1m,
    drippingStreak: nextStreak,
    displacementPts: clamp(prev.displacementPts + (priceDelta < 0 ? 5 : 0), 55, 105),
  };
}

export function buildPayloadFromFallbackState(state: FallbackSimState): FlowDataPayload {
  const { candle5m, lotBands, macroDirection } = state;

  const buyVolume =
    lotBands.retail_1_49.buyVolume +
    lotBands.continuous_50_499.buyVolume +
    lotBands.institutional_500_plus.buyVolume;
  const sellVolume =
    lotBands.retail_1_49.sellVolume +
    lotBands.continuous_50_499.sellVolume +
    lotBands.institutional_500_plus.sellVolume;
  const totalVolume = buyVolume + sellVolume;
  const net = buyVolume - sellVolume;
  const buyPct = totalVolume > 0 ? Math.round((buyVolume / totalVolume) * 100) : 50;
  const sellPct = 100 - buyPct;

  const drippingActive =
    state.drippingStreak.streakCount >= 4 &&
    state.drippingStreak.direction !== 'neutral' &&
    Math.abs(lotBands.continuous_50_499.net) >= 240;

  const ptsChange = Math.abs(candle5m.close - candle5m.open);
  const ptsPer1kContracts =
    totalVolume > 200
      ? Number(
          clamp(
            (ptsChange + state.displacementPts * 0.45) / (totalVolume / 1000) + 12,
            24.5,
            39.2
          ).toFixed(1)
        )
      : 0;

  return {
    symbol: 'WINFUT',
    timestamp: state.timestamp,
    macroDirection,
    candle5m,
    delta5m: {
      buyVolume,
      sellVolume,
      net,
      buyPct,
      sellPct,
      totalVolume,
    },
    pulse: {
      delta30s: state.delta30s,
      delta1m: state.delta1m,
    },
    lotBands,
    drippingAlert: {
      active: drippingActive,
      direction: drippingActive ? state.drippingStreak.direction : 'neutral',
      streakCount: state.drippingStreak.streakCount,
      totalContracts: state.drippingStreak.totalContracts,
    },
    efficiency: {
      status: 'clean_flow',
      ptsPer1kContracts,
      effortPct: clamp(Math.round((totalVolume / 7200) * 100), 58, 82),
      displacementPct: clamp(Math.round((state.displacementPts / 110) * 100), 54, 78),
      displacementPts: state.displacementPts,
    },
  };
}
