import { useEffect, useState } from 'react';
import { FlowDataPayload } from '../types/flow';
import {
  clearExternalFlowData,
  getCurrentFlowData,
  isUsingExternalFlowData,
  setExternalFlowData,
  subscribeFlowData,
} from '../services/flowDataService';

export interface UseFlowDataResult {
  data: FlowDataPayload;
  isExternal: boolean;
  setExternalFlowData: (data: FlowDataPayload) => void;
  clearExternalFlowData: () => void;
}

/**
 * Hook principal de consumo do fluxo no Raio-X.
 * Mantém a simulação apenas como fallback enquanto `setExternalFlowData(data)`
 * não receber um payload real vindo do Python/MT5.
 */
export function useFlowData(): UseFlowDataResult {
  const [data, setData] = useState<FlowDataPayload>(() => getCurrentFlowData());
  const [isExternal, setIsExternal] = useState<boolean>(() => isUsingExternalFlowData());

  useEffect(() => {
    const unsubscribe = subscribeFlowData((nextPayload) => {
      setData(nextPayload);
      setIsExternal(isUsingExternalFlowData());
    });
    return unsubscribe;
  }, []);

  return {
    data,
    isExternal,
    setExternalFlowData,
    clearExternalFlowData,
  };
}
