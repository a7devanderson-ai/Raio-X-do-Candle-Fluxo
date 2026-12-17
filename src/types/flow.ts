export type FlowDirection = 'buy' | 'sell' | 'neutral';

export type EfficiencyStatus = 'clean_flow' | 'possible_absorption' | 'low_liquidity';

export type FlowScenarioId =
  | 'clean_uptrend'
  | 'macro_up_sell_pressure'
  | 'bottom_absorption'
  | 'neutral_low_liquidity';

export interface LotBandMetrics {
  buyVolume: number;
  sellVolume: number;
  net: number;
  tradeCount: number;
  buyPct: number;
}

export interface Candle5mPayload {
  open: number;
  high: number;
  low: number;
  close: number;
  remainingSeconds: number;
  amplitudePts: number;
}

export interface Delta5mPayload {
  buyVolume: number;
  sellVolume: number;
  net: number;
  buyPct: number;
  sellPct: number;
  totalVolume: number;
}

export interface PulsePayload {
  delta30s: number;
  delta1m: number;
}

export interface LotBandsPayload {
  retail_1_49: LotBandMetrics;
  continuous_50_499: LotBandMetrics;
  institutional_500_plus: LotBandMetrics;
}

export interface DrippingAlertPayload {
  active: boolean;
  direction: FlowDirection;
  streakCount: number;
  totalContracts: number;
}

export interface EfficiencyPayload {
  status: EfficiencyStatus;
  ptsPer1kContracts: number;
  effortPct: number;
  displacementPct: number;
  displacementPts: number;
}

/**
 * Contrato padronizado do Raio-X do Candle & Fluxo (Winprime)
 * pronto para receber payloads reais do backend Python + MetaTrader 5
 * via `setExternalFlowData(data)`.
 */
export interface FlowDataPayload {
  symbol: string;
  timestamp: number;
  macroDirection: FlowDirection;
  candle5m: Candle5mPayload;
  delta5m: Delta5mPayload;
  pulse: PulsePayload;
  lotBands: LotBandsPayload;
  drippingAlert: DrippingAlertPayload;
  efficiency: EfficiencyPayload;
}
