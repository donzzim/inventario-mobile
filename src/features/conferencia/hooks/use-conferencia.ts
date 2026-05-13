import { useCallback, useEffect, useState } from 'react';

import {
  AssetValidationResult,
  ConferenceSession,
  PatrimonyAsset,
} from '@/src/domain/patrimonio/types';
import { summarizeAssets } from '@/src/domain/patrimonio/summarize';
import { conferenceGateway } from '@/src/features/conferencia/api/conferencia-api';

export function useConferencia() {
  const [session, setSession] = useState<ConferenceSession | null>(null);
  const [lastValidation, setLastValidation] = useState<AssetValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSession(await conferenceGateway.getActiveSession());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nao foi possivel carregar a conferencia.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const validatePlaqueta = useCallback(
    async (plaqueta: string, origem: 'scanner' | 'manual' = 'manual') => {
      const normalizedPlaqueta = plaqueta.trim();

      if (!normalizedPlaqueta) {
        setError('Informe ou leia uma plaqueta patrimonial.');
        return;
      }

      try {
        setIsValidating(true);
        setError(null);

        const activeSession = session ?? (await conferenceGateway.getActiveSession());
        const result = await conferenceGateway.validateAssetByPlaqueta(activeSession.id, {
          plaqueta: normalizedPlaqueta,
          origem,
        });

        setLastValidation(result);
        setSession((currentSession) => reconcileSession(currentSession ?? activeSession, result));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Nao foi possivel validar a plaqueta.');
      } finally {
        setIsValidating(false);
      }
    },
    [session]
  );

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  return {
    session,
    lastValidation,
    isLoading,
    isValidating,
    error,
    loadSession,
    validatePlaqueta,
  };
}

function reconcileSession(session: ConferenceSession, result: AssetValidationResult): ConferenceSession {
  if (!result.bem) {
    return session;
  }

  const assets = upsertAsset(session.bens, result.bem);

  return {
    ...session,
    resumo: summarizeAssets(assets),
    bens: assets,
  };
}

function upsertAsset(assets: PatrimonyAsset[], asset: PatrimonyAsset) {
  if (!assets.some((item) => item.id === asset.id)) {
    return asset.status === 'divergente' ? assets : [...assets, asset];
  }

  return assets.map((item) => (item.id === asset.id ? asset : item));
}
