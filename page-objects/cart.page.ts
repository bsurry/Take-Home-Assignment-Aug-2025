import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
    readonly page: Page;
    readonly cartItems: Locator;
    readonly outOfStockItems: Locator;
    readonly cartTotal: Locator;
    readonly checkoutButton: Locator;


    constructor(page: Page) {
        this.page = page;
        this.cartItems = page.locator('.cart-item'); //if this was a project I was on I would try to change these to test-ids by adding them in the app so I could use getByTestId() instead of class name
        this.outOfStockItems = page.locator('.out-of-stock');
        this.cartTotal = page.locator('.cart-total');
        this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    }

    async verifyNumberOfItemsInCart(num: number) {
        expect(this.cartItems).toHaveCount(num);
    }

    async verifyCartTotal(expectedTotal: number) {
        await expect(this.cartTotal, `Cart total expected to be $${expectedTotal}`).toHaveText(`Total: $${expectedTotal.toString()}`);
    }

    async getTotalCostOfItemsInCart() : Promise<number> {
        const totalNumItems = await this.cartItems.count();
        let totalCost = 0;
        for (let i = 0; i < totalNumItems; i++) {   
            const itemPriceText = await this.cartItems.nth(i).locator('.price').textContent();
            const itemPrice = parseFloat(itemPriceText?.replace('$', '') || '0');
            const itemQuantityText = await this.cartItems.nth(i).locator('.quantity').inputValue();
            let itemQuantity = parseInt(itemQuantityText || '0', 10);
            await expect(this.cartItems.nth(i).locator('.out-of-stock')).not.toBeVisible()
            totalCost += itemPrice * itemQuantity;
        }
        return totalCost;
    }

    async getTotalCostOfOutOfStockItems() : Promise<number> {
        const totalNumItems = await this.outOfStockItems.count();
        let totalCost = 0;
        for (let i = 0; i < totalNumItems; i++) {   
            const itemPriceText = await this.outOfStockItems.nth(i).locator('.price').textContent();
            const itemPrice = parseFloat(itemPriceText?.replace('$', '') || '0');
            const itemQuantityText = await this.outOfStockItems.nth(i).locator('.quantity').inputValue();
            let itemQuantity = parseInt(itemQuantityText || '0', 10);
            totalCost += itemPrice * itemQuantity;
        }
        return totalCost;
    }

    async changeItemQuantity (itemName: string, quantity: number) { 
        // I wanted to make a method to just increase by 1 but I was fighting with the locators for the increase/decrease button
        // In the short time frame I just settled on this
        const item = this.cartItems.filter({hasText: itemName});
        await item.getByRole('spinbutton').fill(quantity.toString());
    }   

    async removeItemWithConfirm(itemName: string) {
        const item = this.cartItems.filter({hasText: itemName});
        await item.getByRole('button').click();
        await this.page.getByRole('button').getByText('Yes').click();
    }

    async verifyCheckoutButtonIsDisabled() {
        await expect(this.checkoutButton).toBeDisabled();
    }

    async verifyCheckoutButtonIsEnabled() {
        await expect(this.checkoutButton).toBeEnabled();
    }
}