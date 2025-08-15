import { test as base, Page } from '@playwright/test';
import { CartPage } from '../page-objects/cart.page';

// Define custom fixtures
type MyFixtures = {
    cartPage: CartPage;
    page: Page;
};

// the fixture instantiates the CartPage page object each time we use it
export const test = base.extend<MyFixtures>({
    cartPage: async ({ page }, use) => {
        const cartPage = new CartPage(page);
        await use(cartPage);
    },
});

export const expect = test.expect;