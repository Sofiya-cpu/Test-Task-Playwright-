import { expect, Locator, Page } from "@playwright/test";

export class FeaturePage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private pageloaded = () => this.page.getByRole("table");
  private featuresMenuLink = () =>
    this.page.getByRole("link", { name: "Features" });
  private newFeatureButton = () =>
    this.page.getByRole("button", { name: /new feature/i });
  private titleInput = () => this.page.getByRole("textbox", { name: /title/i });
  private descriptionTextarea = () =>
    this.page.getByRole("textbox", { name: /description/i });
  private prioritySelect = () =>
    this.page.getByRole("combobox", { name: /priority/i });
  private saveButton = () => this.page.getByRole("button", { name: /^save$/i });
  private getDeleteButton(title: string): Locator {
    return this.page.locator(
      `tr:has(a:has-text("${title}")) td.actions-cell button.secondary`,
    );
  }

  public async navigate(): Promise<FeaturePage> {
    await this.featuresMenuLink().click();
    await this.pageloaded().waitFor({ state: "visible" });
    return this;
  }

  public async clickNewFeature(): Promise<void> {
    await this.newFeatureButton().click();
  }

  public async fillFeatureForm(
    title: string,
    description: string,
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
    status?: "DRAFT" | "IN_PROGRESS" | "READY" | "RELEASED",
  ): Promise<void> {
    await this.titleInput().fill(title);
    await this.descriptionTextarea().fill(description);
    await this.prioritySelect().selectOption(priority);
  }

  public async saveFeature(): Promise<void> {
    await this.saveButton().click();
    await this.page.locator(".modal-content").waitFor({ state: "hidden" });
  }

  public getFeatureByTitle(title: string): Locator {
    return this.page.locator(`table.data-table tbody tr a:text("${title}")`);
  }

  public async clickDeleteFeature(title: string): Promise<void> {
    await Promise.all([
      this.page.waitForEvent("dialog").then((dialog) => dialog.accept()),
      this.getDeleteButton(title).click(),
    ]);
  }
}
