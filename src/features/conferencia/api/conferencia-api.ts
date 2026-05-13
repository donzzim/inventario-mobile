import { appConfig } from '@/src/config/env';
import { HttpClient } from '@/src/core/api/http-client';
import {
  AssetValidationResult,
  ConferenceSession,
} from '@/src/domain/patrimonio/types';
import {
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
};

class HttpConferenceGateway implements ConferenceGateway {
  constructor(private readonly httpClient: HttpClient) {}

  getActiveSession() {
    return this.httpClient.request<ConferenceSession>('/mobile/conferencias/ativa');
  }

  validateAssetByPlaqueta(sessionId: string, input: ValidateAssetInput) {
    return this.httpClient.request<AssetValidationResult>(
      `/mobile/conferencias/${sessionId}/bens/validacoes`,
      {
        method: 'POST',
        body: input,
      }
    );
  }
}

class MockConferenceGateway implements ConferenceGateway {
  getActiveSession() {
    return getMockConferenceSession();
  }

  validateAssetByPlaqueta(_sessionId: string, input: ValidateAssetInput) {
    return validateMockAsset(input.plaqueta);
  }
}

export const conferenceGateway: ConferenceGateway = appConfig.useMockApi
  ? new MockConferenceGateway()
  : new HttpConferenceGateway(new HttpClient(appConfig.apiBaseUrl));
