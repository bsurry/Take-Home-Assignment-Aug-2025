## Original Assignment

# Assignment Details:
 Imagine that you’re the only QA in the project. You are required to write test automation for a specific UI, based on this page: https://gb-saa-test.vercel.app/. Your task will focus on identifying key test scenarios and implementing automation to cover these scenarios.
 
# Specific Challenges and Requirements:
 - Prepare a brief explanation of your testing approach and considerations you made while writing these tests.
 - (Optional) Discuss how you would organize performance testing.
  
# Submission Guidelines:
- Please complete this task within the week and provide a link to a GitHub repository. It's not recommended to spend more than 2 hours on this task.
- Feel free to reach out with any questions or clarifications you may need during this assessment.

## First Pass/Investigation of the website manually:

Here are the things I discovered/decided while working through the website manually before deciding what to test for this demo project:

- navigation - nav menu does essentially nothing so I won't be doing anything with that
- cart initial population - the three items in the cart at page load are like the test preconditions/setup (at least thats how I am treating them)
- there is no way to add additional items to the cart from a shopping page so that will not be included
- the initial cart total is correct (once you realize that the red shaded item is out of stock and there is a $1 fee)


# A note on UI:

while the cart total stuff works mostly works, I would consider the following things to be UI/usability bugs:
- the red banner for out of stock is unclear what it means, I had to play around in the DOM to know
- in the DOM there is a note about removing an item that is OOS to continue to checkout on the checkout button, but the user doesnt see this, no error on trying to click it or hover over text
- the note about low stock is there on hover but also could be clearer
- the $1 fee that is added to the total cost I assume is "correct" but the user should see what this fee is as an additional line item (is it shipping? tax? other?)
- I might be missing something but I dont see any impact of the discounted item or the countdown timer associated with it so I will be ignoring for this testing. No matter what it seems confusing to the user also, If I was the QA Id need to seek clarification on this


# Additional Findings (bugs):

- the +arrow / -arrow quantity button allows you to go below 0 items to include negative number of items which then creates negative value prices which is a bug, this is not included in my testing in playwright but it would be if I had more time
- price doesn't change if you remove an item from the cart, you need to + or - an item or type a quantity to get the right price again, will cover this bug this in playwright


## Decision of what to test
For this time-boxed project I decided to focus on a few targetted tests about the total price and also the endablement of the checkout button with the removal of the out of stock item

## Notes about structure/set up of tests
1. I used page object functions to improve readability and reusability of the code
2. I used a fixture file to instantiate the page object so each test doesnt need to do this (cartPage is available to each test as the fixture is passed in)
3. I used a tag for @bug on the test we expect to fail so you could use --grep @bug to run just this or --grep-invert @bug to skip this one
4. I am forcing playwright to always generate a trace bc this is all a local dev exercise. I would do traces only on retry for CI
5. I didnt create any custom scripts to run, just run `npx playwright test` in terminal to run
6. I left the default of using all three default browsers
7. I added the check in the before each to make sure the 3 test items were loaded which helped with test stabiltiy
8. I did have copilot suggestions on while writing this (I don't think there was a restriction there), but I did not use it as an agent and did not let it to suggest what should be tested or how my tests should be formatted.
9. I love adding custom error messages to expect statements, I added one in the page object function: `verifyCartTotal` just to show this in at least one place

## Things I struggled with / aren't perfect but I went with anyway
1. I was struggling to access the up down arrows on the quantity field via locators, I just gave up in the interest of time.
2. I didn't love that for now to calculate the price I have to get the price of all and then subtract the out of stock, but it was the quick way I came up with in the time (I would have rather it been smart enough to just not add out of stock items in the first place in `getTotalCostOfItemsInCart`).
3. the functions `getTotalCostOfItemsInCart` and `getTotalCostOfOutOfStockItems` accept the displayed cost and quantity on the page as truth. this is ok if we have some other testing in place to verify that is true. In reality I might not do it this way - instead maybe have some data-driven tests with a set of products, quantities, prices and then expected totals as fixed data. I kind of liked the idea at first of demonstrating the ability to dynamically determine these items though so I went for it. I kind of regret this path but decided not to go back.


## Time spent
Hands on keyboard coding time: right about 2 hours but I probably had an extra 1.5 hr btw the manual investiation + documentation

## Short discussion on performance testing
I would focus on:
 - cart load time (large number of items in cart)
 - add to cart time
 - checkout time

 For the following:
 - load/soak: test of normal expected traffic
 - peak/spike: traffic expected for something like maybe a flash sale
 - stress test: push and see where we break

 Performance is important for shopping apps as customers can get frustrated and abandon the purchase so performance should be a priority in testing for this app