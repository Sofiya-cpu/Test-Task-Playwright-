import { test, expect, Page } from "@playwright/test";
import { LoginPage } from "./pages/login.page";
import { FeaturePage } from "./pages/feature.page";
import { FeaturePriority } from "../api/enums/features";
import { faker } from "@faker-js/faker";

test.describe("Features E2E", () => {
  let page: Page;
  let loginPage: LoginPage;
  let featurePage: FeaturePage;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();

    loginPage = new LoginPage(page);
    await loginPage.visit();
    await loginPage.login("dev@launchpad.test", "dev123");
  });

  test("Features. E2E.", async ({ request }) => {
    const testFeature = {
      title: faker.lorem.words(3) + Date.now(),
      description: faker.lorem.words(5),
      priority: FeaturePriority.CRITICAL,
    };
    const featuresPage = new FeaturePage(page);
    await featuresPage.navigate();

    await featuresPage.clickNewFeature();
    await featuresPage.fillFeatureForm(
      testFeature.title,
      testFeature.description,
      testFeature.priority,
    );
    await featuresPage.saveFeature();

    await expect(
      featuresPage.getFeatureByTitle(testFeature.title),
      "The feature should be present in the list",
    ).toBeVisible();

    await featuresPage.clickDeleteFeature(testFeature.title);

    await expect(
      featuresPage.getFeatureByTitle(testFeature.title),
      "The feature should not be visible after removal",
    ).not.toBeVisible();
  });
});
