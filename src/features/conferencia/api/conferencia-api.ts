import { appConfig } from '@/src/config/env';
import { unwrapApiData } from '@/src/core/api/api-response';
import { apiEndpoints } from '@/src/core/api/endpoints';
import { HttpClient } from '@/src/core/api/http-client';
import {
  mapApiAsset,
  mapApiConferenceSession,
  mapApiValidationResult,
} from '@/src/domain/patrimonio/api-mappers';
import {
  AssetValidationResult,
  ConferenceSession,
} from '@/src/domain/patrimonio/types';
import {
  confirmMockAsset,
  getMockConferenceSession,
  validateMockAsset,
} from '@/src/features/conferencia/data/mock-conferencia';

type ValidationOrigin = 'scanner' | 'manual';

type ValidateAssetInput = {
  plaqueta: string;
  origem: ValidationOrigin;
};

export type ConferenceGateway = {
  getActiveSession(): Promise<ConferenceSession>;
  validateAssetByPlaqueta(sessionId: string, input: ValidateAssetInput): Promise<AssetValidationResult>;
  confirmAssetLocation(sessionId: string, assetId: string): Promise<AssetValidationResult>;
};

class HttpConferenceGateway implements ConferenceGateway {
  constructor(private readonly httpClient: HttpClient) {}

  async getActiveSession() {
    const response = await this.httpClient.request<unknown>(apiEndpoints.conferencias.current);

    return mapApiConferenceSession(unwrapApiData(response));
  }

  async validateAssetByPlaqueta(sessionId: string, input: ValidateAssetInput) {
    const response = await this.httpClient.request<unknown>(apiEndpoints.conferencias.scan(sessionId), {
      method: 'POST',
      body: {
        codigo_patrimonial: input.plaqueta,
        plaqueta: input.plaqueta,
        origem: input.origem,
      },
    });

    return mapApiValidationResult(unwrapApiData(response));
  }

  async confirmAssetLocation(sessionId: string, assetId: string): Promise<AssetValidationResult> {
    const response = await this.httpClient.request<unknown>(apiEndpoints.conferencias.confirmarItem(sessionId, assetId), {
      method: 'POST',
    });
    const payload = unwrapApiData(response);
    const result = mapApiValidationResult(payload);

    if (result.bem) {
      return result;
    }

    return {
      resultado: 'localizado',
      mensagem: 'Localizacao confirmada pela API do EGap.',
      bem: mapApiAsset({ id: assetId, status: 'localizado' }),
    };
  }
}

class MockConferenceGateway implements ConferenceGateway {
  getActiveSession() {
    return getMockConferenceSession();
  }

  validateAssetByPlaqueta(_sessionId: string, input: ValidateAssetInput) {
    return validateMockAsset(input.plaqueta);
  }

  confirmAssetLocation(_sessionId: string, assetId: string) {
    return confirmMockAsset(assetId);
  }
}

export const conferenceGateway: ConferenceGateway = appConfig.useMockApi
  ? new MockConferenceGateway()
  : new HttpConferenceGateway(new HttpClient(appConfig.apiBaseUrl));
