import { APIRequestContext } from "@playwright/test";
import { endpoints } from "../feature.library/endpoints";

export async function deleteFeatureById(
  request: APIRequestContext,
  id: string,
  authToken: string,
): Promise<void> {
  const url = endpoints.deleteFeature.replace("{id}", id);

  await request.delete(url, {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });
}

export async function createFeature(
  request: APIRequestContext,
  authToken: string,
  featureData: CreateFeatureData,
) {
  const response = await request.post(endpoints.features, {
    headers: { Authorization: `Bearer ${authToken}` },
    data: featureData,
  });

  const feature = await response.json();

  return { response, feature };
}

export async function getFeatureById(
  request: APIRequestContext,
  featureId: string,
  authToken: string,
) {
  const response = await request.get(endpoints.featureById(featureId), {
    headers: { Authorization: `Bearer ${authToken}` },
  });

  return {
    response,
    data: await response.json(),
  };
}
