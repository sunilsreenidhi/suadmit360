import {expect} from '@playwright/test';

export class AdminLoginPage {
    constructor(page) {
        this.page = page;
        this.email = page.locator('[formcontrolname="email"]');
        this.password = page.locator('[formcontrolname="password"]');
        this.loginButton = page.getByRole('button', { name: 'LOGIN' });
        this.rememberMeCheckbox = page.locator('[formcontrolname="remember"]');
    }

    async navigateToLogin() {
        await this.page.goto(process.env.STG_BASE_URL);
        expect(this.email).toBeVisible();``
    }

    async clickLogin() {
        await this.loginButton.click();
    }

    async clickRememberMe() {
        await this.rememberMeCheckbox.click();
    }

    async adminLogin(email, password) {
        await this.navigateToLogin();
        await this.email.fill(email);
        await this.password.fill(password);
        await this.clickLogin();
    }
}