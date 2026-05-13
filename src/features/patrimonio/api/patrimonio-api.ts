import { appConfig } from '@/src/config/env';
import { unwrapApiData } from '@/src/core/api/api-response';
import { apiEndpoints } from '@/src/core/api/endpoints';
import { HttpClient } from '@/src/core/api/http-client';
import { mapApiAsset } from '@/src/domain/patrimonio/api-mappers';
import { PatrimonyAsset } from '@/src/domain/patrimonio/types';
import { getMockConferenceSession } from '@/src/features/conferencia/data/mock-conferencia';

export type PatrimonioGateway = {
  getAssetsBySector(setorId: string | number): Promise<PatrimonyAsset[]>;
};

class HttpPatrimonioGateway implements PatrimonioGateway {
  constructor(private readonly httpClient: HttpClient) {}

  async getAssetsBySector(setorId: string | number) {
    const response = await this.httpClient.request<unknown>(apiEndpoints.patrimonio.setorBens(setorId));
    const payload = unwrapApiData(response);
    const items = Array.isArray(payload) ? payload : [];

    return items.map((item) => mapApiAsset(item));
  }
}

class MockPatrimonioGateway implements PatrimonioGateway {
  async getAssetsBySector() {
    const session = await getMockConferenceSession();

    return session.bens;
  }
}

export const patrimonioGateway: PatrimonioGateway = appConfig.useMockApi
  ? new MockPatrimonioGateway()
  : new HttpPatrimonioGateway(new HttpClient(appConfig.apiBaseUrl));
