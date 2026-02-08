import { test, expect } from "@playwright/test";
import { getAuthToken } from "./helpers/getToken.helper";
import { endpoints } from "./feature.library/endpoints";
import {
  createFeature,
  deleteFeatureById,
  getFeatureById,
} from "./helpers/feature.management";
import { FeaturePriority, FeatureStatus } from "./enums/features";

test.describe("Features API", () => {
  let authToken: string;
  let featureId: string;

  test.beforeAll(async ({ request }) => {
    authToken = await getAuthToken(request);
  });

  test.afterEach(async ({ request }) => {
    if (featureId) {
      await deleteFeatureById(request, featureId, authToken);
      featureId = "";
    }
  });

  test("Get features with no authentification", async ({ request }) => {
    const response = await request.get(endpoints.features);

    expect(
      response.status(),
      "401 error should appear for not authorised user",
    ).toBe(401);
  });

  test("User can create a feature", async ({ request }) => {
    const featureTitle = "Test Feature";
    const featureDescription = "Automated test";
    const { response, feature } = await createFeature(request, authToken, {
      title: featureTitle,
      description: featureDescription,
      priority: FeaturePriority.MEDIUM,
      status: FeatureStatus.DRAFT,
    });

    featureId = feature.id;

    expect(response.status(), "Status should be success 201").toBe(201);
    expect(feature.id, "Feature Id should be retrieved").toBe(featureId);
    expect(feature.title).toBe(featureTitle);
    expect(feature.description, "Feature description should match").toBe(
      featureDescription,
    );
    expect(feature.status, "Feature status should be DRAFT").toBe(
      FeatureStatus.DRAFT,
    );
    expect(feature.priority, "Feature priority should be MEDIUM").toBe(
      FeaturePriority.MEDIUM,
    );
    expect(feature.createdAt, "CreatedAt should be defined").toBeDefined();
    expect(feature.updatedAt, "UpdatedAt should be defined").toBeDefined();
    expect(feature.deletedAt, "DeletedAt should be null").toBeNull();
    expect(feature.userId, "UserId should be defined").toBeDefined();
    expect(feature.releaseId, "ReleaseId should be null").toBeNull();
    expect(feature.user, "User object should be defined").toBeDefined();
    expect(feature.user.id, "User id should be defined").toBeDefined();
    expect(feature.user.name, "User name should be defined").toBeDefined();
    expect(feature.user.email, "User email should be defined").toBeDefined();
  });

  test("User can retrieve the feature", async ({ request }) => {
    const featureTitle = "Retrieved Feature";
    const featureDescription = "Automated test";

    const { response, feature } = await createFeature(request, authToken, {
      title: featureTitle,
      description: featureDescription,
      priority: FeaturePriority.MEDIUM,
      status: FeatureStatus.DRAFT,
    });

    featureId = feature.id;

    expect(response.status()).toBe(201);

    const { response: getResponse, data: retrievedFeature } =
      await getFeatureById(request, featureId, authToken);

    expect(getResponse.status(), "Status should be success 200").toBe(200);

    expect(retrievedFeature.id, "Feature Id should be retrieved").toBe(
      featureId,
    );
    expect(retrievedFeature.title).toBe(featureTitle);
    expect(
      retrievedFeature.description,
      "Feature description should match",
    ).toBe(featureDescription);
    expect(retrievedFeature.status, "Feature status should be DRAFT").toBe(
      FeatureStatus.DRAFT,
    );
    expect(retrievedFeature.priority, "Feature priority should be MEDIUM").toBe(
      FeaturePriority.MEDIUM,
    );
    expect(
      retrievedFeature.createdAt,
      "CreatedAt should be defined",
    ).toBeDefined();
    expect(
      retrievedFeature.updatedAt,
      "UpdatedAt should be defined",
    ).toBeDefined();
    expect(retrievedFeature.deletedAt, "DeletedAt should be null").toBeNull();
    expect(retrievedFeature.userId, "UserId should be defined").toBeDefined();
    expect(retrievedFeature.releaseId, "ReleaseId should be null").toBeNull();
    expect(
      retrievedFeature.user,
      "User object should be defined",
    ).toBeDefined();
    expect(retrievedFeature.user.id, "User id should be defined").toBeDefined();
    expect(
      retrievedFeature.user.name,
      "User name should be defined",
    ).toBeDefined();
    expect(
      retrievedFeature.user.email,
      "User email should be defined",
    ).toBeDefined();
  });
});
