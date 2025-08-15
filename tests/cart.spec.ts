import { test, expect } from '../fixtures/fixture';
import { CartPage } from '../page-objects/cart.page';

test.beforeEach(async ({ page, cartPage }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Cart Page/);
  await cartPage.verifyNumberOfItemsInCart(3); //make sure the cart has 3 test items before running tests
});

test.describe('Cart Page Tests', () => {

  test('Inital cart total is correct', async ({ cartPage }) => {
    const totalCost = await cartPage.getTotalCostOfItemsInCart();
    const totalOutOfStock = await cartPage.getTotalCostOfOutOfStockItems();
    await cartPage.verifyCartTotal(totalCost - totalOutOfStock + 1); // Assume this is $1 for shipping
  });

  test('Cart total updates when item quantity changes', async ({ cartPage }) => {
    const initialTotalCost = await cartPage.getTotalCostOfItemsInCart();
    const initialOutOfStock = await cartPage.getTotalCostOfOutOfStockItems();
    await cartPage.verifyCartTotal(initialTotalCost - initialOutOfStock + 1);

    // Change quantity of second item
    const secondItem = cartPage.cartItems.nth(1);
    await expect(secondItem).toBeVisible();
    const itemName = await secondItem.textContent() || '';
    await cartPage.changeItemQuantity(itemName, 2);

    const updatedTotalCost = await cartPage.getTotalCostOfItemsInCart();
    const updatedOutOfStock = await cartPage.getTotalCostOfOutOfStockItems();
    await cartPage.verifyCartTotal(updatedTotalCost - updatedOutOfStock + 1);
  });

  test('Cart total updates when an item is removed @bug', async ({ cartPage }) => {
    //this test case demonstrates a bug and we expect it to fail
    const initialTotalCost = await cartPage.getTotalCostOfItemsInCart();
    const initialOutOfStock = await cartPage.getTotalCostOfOutOfStockItems();
    await cartPage.verifyCartTotal(initialTotalCost - initialOutOfStock + 1);

    const firstItem = cartPage.cartItems.nth(0);
    const itemName = await firstItem.textContent() || '';
    await cartPage.removeItemWithConfirm(itemName);

    const updatedTotalCost = await cartPage.getTotalCostOfItemsInCart();
    const updatedOutOfStock = await cartPage.getTotalCostOfOutOfStockItems();
    await cartPage.verifyNumberOfItemsInCart(2);
    await cartPage.verifyCartTotal(updatedTotalCost - updatedOutOfStock + 1); //here is the bug

  });

  test('Checkout is enabled when out of stock items are removed', async ({ cartPage }) => {
    await cartPage.verifyCheckoutButtonIsDisabled();

    // Remove out of stock items
    const outOfStockCount = await cartPage.outOfStockItems.count();
    for (let i = 0; i < outOfStockCount; i++) {
      const itemName = await cartPage.outOfStockItems.nth(i).textContent() || '';
      await cartPage.removeItemWithConfirm(itemName);
    }

    await cartPage.verifyCheckoutButtonIsEnabled();
  });

});

