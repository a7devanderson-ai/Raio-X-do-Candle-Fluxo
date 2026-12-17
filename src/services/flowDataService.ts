import { FlowDataPayload } from '../types/flow';
import {
  advanceFallbackState,
  buildPayloadFromFallbackState,
  createFallbackState,
  FallbackSimState,
} from '../hooks/useSimulatedFlow';

type FlowDataListener = (payload: FlowDataPayload) => void;

/**
 * Serviço isolado de dados para o Raio-X do Candle & Fluxo (Winprime).
 *
 * Para plugar dados reais vindos do backend Python + MetaTrader 5:
 * - Chame `setExternalFlowData(data)` ao receber ticks via WebSocket, API REST ou Firestore.
 * - Assim que o primeiro payload externo chegar, o simulador de fallback é pausado automaticamente.
 * - Caso deseje voltar ao fallback simulado, chame `clearExternalFlowData()`.
 */
class FlowDataService {
  private listeners = new Set<FlowDataListener>();
  private fallbackState: FallbackSimState = createFallbackState('macro_up_sell_pressure', false);
  private currentData: FlowDataPayload = buildPayloadFromFallbackState(this.fallbackState);
  private externalFeedActive = false;
  private fallbackTimer: number | null = null;

  public getCurrentData(): FlowDataPayload {
    return this.currentData;
  }

  public isUsingExternalData(): boolean {
    return this.externalFeedActive;
  }

  /**
   * Injeta um FlowDataPayload real vindo de fonte externa (Python/MT5).
   * Desativa automaticamente o simulador de fallback.
   */
  public setExternalFlowData(data: FlowDataPayload): void {
    if (!this.externalFeedActive) {
      this.externalFeedActive = true;
      this.stopFallbackLoop();
    }

    this.currentData = {
      ...data,
      timestamp: data.timestamp || Date.now(),
    };

    this.emit();
  }

  /**
   * Limpa o modo externo e volta para o simulador de fallback local.
   */
  public clearExternalFlowData(): void {
    this.externalFeedActive = false;
    this.fallbackState = createFallbackState('macro_up_sell_pressure', false);
    this.currentData = buildPayloadFromFallbackState(this.fallbackState);
    this.emit();

    if (this.listeners.size > 0) {
      this.startFallbackLoop();
    }
  }

  public subscribe(listener: FlowDataListener): () => void {
    this.listeners.add(listener);

    if (!this.externalFeedActive && this.listeners.size === 1) {
      this.startFallbackLoop();
    }

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stopFallbackLoop();
      }
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.currentData);
    }
  }

  private startFallbackLoop(): void {
    if (this.fallbackTimer !== null || this.externalFeedActive) return;

    this.fallbackTimer = window.setInterval(() => {
      if (this.externalFeedActive) {
        this.stopFallbackLoop();
        return;
      }
      this.fallbackState = advanceFallbackState(this.fallbackState);
      this.currentData = buildPayloadFromFallbackState(this.fallbackState);
      this.emit();
    }, 950);
  }

  private stopFallbackLoop(): void {
    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }
}

const flowDataService = new FlowDataService();

/**
 * Alimenta a tela com dados reais (Python / MetaTrader 5).
 * Desativa automaticamente o fallback simulado.
 */
export function setExternalFlowData(data: FlowDataPayload): void {
  flowDataService.setExternalFlowData(data);
}

/**
 * Retorna ao simulador de fallback caso o stream externo seja desconectado.
 */
export function clearExternalFlowData(): void {
  flowDataService.clearExternalFlowData();
}

export function getCurrentFlowData(): FlowDataPayload {
  return flowDataService.getCurrentData();
}

export function isUsingExternalFlowData(): boolean {
  return flowDataService.isUsingExternalData();
}

export function subscribeFlowData(listener: FlowDataListener): () => void {
  return flowDataService.subscribe(listener);
}

/**
 * Adaptador WebSocket pronto para o backend Python/MT5.
 */
export function connectFlowWebSocket(wsUrl: string): () => void {
  const socket = new WebSocket(wsUrl);

  socket.onmessage = (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as FlowDataPayload;
      if (parsed && parsed.candle5m && parsed.delta5m) {
        setExternalFlowData(parsed);
      }
    } catch {
      // Ignora mensagens malformadas
    }
  };

  return () => {
    socket.close();
  };
}

// Bridge opcional no window para facilitar testes diretos via console/iframe
declare global {
  interface Window {
    winprimeFlow?: {
      setExternalFlowData: (data: FlowDataPayload) => void;
      clearExternalFlowData: () => void;
      getCurrentFlowData: () => FlowDataPayload;
    };
  }
}

if (typeof window !== 'undefined') {
  window.winprimeFlow = {
    setExternalFlowData,
    clearExternalFlowData,
    getCurrentFlowData,
  };
}
