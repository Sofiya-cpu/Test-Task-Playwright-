import { Page } from "@playwright/test";

export class LoginPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private emailInput = () => this.page.getByRole("textbox", { name: "Email" });
  private passwordInput = () =>
    this.page.getByRole("textbox", { name: "Password" });
  private loginButton = () => this.page.getByRole("button", { name: "Login" });
  private pageLoaded = () => this.page.locator(".login-container");

  public async visit(): Promise<LoginPage> {
    await this.page.goto("http://localhost:3000/login");
    await this.pageLoaded().waitFor({ state: "visible" });
    return this;
  }

  public async login(email: string, password: string): Promise<void> {
    await this.emailInput().fill(email);
    await this.passwordInput().fill(password);
    await this.loginButton().click();

    await this.pageLoaded().waitFor({ state: "hidden" });
  }
}
