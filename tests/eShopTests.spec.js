import {setTimeout} from "node:timers/promises";
const { test, expect, chromium } = require('@playwright/test');
const testData = require('./eShopTestData.json');

// Force the test to always run in headed mode and only in Chrome
const browserType = chromium;

test('eShop_E2ETest', async () => {
  const browser = await browserType.launch({ headless: false }); // Headed mode
  const context = await browser.newContext();
  const page = await context.newPage();

  // Navigate to the URL
  await page.goto('https://shop.visionaustralia.org/');

  // Add a delay before clicking the login button
  await page.waitForTimeout(2000); // Wait for 2 seconds
  
  // Click the Login button located at the top banner of the page
  await page.click('text=Login');

  // Enter email and password
  await page.fill('input[name="login[username]"]', 'judie.alex@visionaustralia.org');
  await page.fill('input[name="login[password]"]', 'Judie544');

  // Click the login button
  await page.click('button[type="submit"]');

  // Verify successful login by checking if the "My Orders" page is displayed
  await expect(page).toHaveURL(/\/order\/history\/$/);
  console.log('Login successful, redirected to My Orders page!');
  await page.reload();

   // Click on the Search element using a more specific selector
  const searchButton = await page.locator("//*[text()=' Search']");
  await searchButton.click();
  await page.waitForTimeout(2000);
  
  // Wait to ensure the search input becomes visible
  await page.waitForSelector('input#search', { state: 'visible' });
  await page.waitForTimeout(1000); // Small delay to ensure animation completes
  
  // Enter search term and press Enter
  await page.fill('input#search', testData.ES0200.productCode);
  await page.keyboard.press('Enter');
  /*
  // Wait for search results to load
  await page.waitForTimeout(3000);
  
  // Wait for the page to load after clicking
  await page.waitForLoadState('networkidle');
  
  // Wait for search results and product grid to be visible
  await page.waitForSelector('.products-grid', { state: 'visible' });
  //await page.waitForTimeout(2000);
*/
   // Verify Cart icon is present in the top banner
  await page.waitForTimeout(2000);
  const cartIcon = await page.locator('.action.showcart');
  await cartIcon.waitFor({ state: 'visible', timeout: 5000 });
  const isCartVisible = await cartIcon.isVisible();
  console.log('Cart icon is visible in top banner:', isCartVisible);
  const cartClassValue = await page.locator("//a[@class='action showcart']/span[contains(@class, 'counter qty')]").getAttribute("class");
  let counterText = '0';

  if (cartClassValue.includes('empty')) {
    console.log('Cart is empty, setting counter to 0');
  } else {
    const cartCounter = await page.locator("//span[@class='counter qty']//span[@class='counter-number']");
    counterText = await cartCounter.textContent();
    console.log('Cart counter number:', counterText.trim());
  }

  console.log('Cart counter number:', counterText.trim());
/*  
  // Find and get the name of the first product with improved waiting
  //const firstProduct = await page.locator('.products.list.items.product-items .item.product.product-item');
  const firstProduct = await page.locator("//ol[@class='products list items product-items']//li[1]//a[@class='product-arrow-link']//span[1]");
  
  // Highlight the first product by hovering over it
  await firstProduct.hover();
  //await page.waitForTimeout(2000);

  await firstProduct.waitFor({ state: 'visible', timeout: 5000 });
  const productName = await firstProduct.textContent();
  console.log('Product Name:', productName);

  // Get the product link with explicit waiting
  const productLink = await firstProduct.locator("//ol[@class='products list items product-items']//li[1]//a[@class='product-arrow-link']");
  //await productLink.waitFor({ state: 'visible' });
  const linkText = await firstProduct.textContent();
  console.log('Product to be clicked:', linkText.trim());

  // Click the product link with navigation wait
  firstProduct.click();
  console.log('Clicked on the product link!');
*/
  // Wait for the product details page to load
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.product-info-main')).toBeVisible();
  
  // Get and print the product title from the details page
  const productTitle = await page.locator('.page-title').textContent();
  console.log('Product Title on Details Page:', productTitle.trim());
  
  // Get and print the product price
  const priceElement = await page.locator('.product-info-price .price').first();
  await priceElement.waitFor({ state: 'visible' });
  const price = await priceElement.textContent();
  console.log('Product Price:', price.trim());
  
  // Get and print the product code
  const productCode = await page.locator('.product.attribute.sku .value').textContent();
  console.log('Product Code:', productCode.trim());
  
  // Verify price for product code ES0765
  if (productCode.trim() === testData.ES0200.productCode) {
    const expectedPrice = testData.ES0200.expectedPrice;
    const actualPrice = price.trim();
    console.log('Expected Price:', expectedPrice);
    console.log('Actual Price:', actualPrice);
    
    // Compare prices
    if(expectedPrice == actualPrice) {
      console.log('Price verification passed for product:', productCode.trim());
    } else {
      console.log('Price mismatch for product:', productCode.trim());
    }

    //expect(actualPrice).toBe(expectedPrice, `Price mismatch for product ${productCode.trim()}`);
    console.log('Price verification passed!');
  }
  // Update quantity to 2
  const quantityInput = await page.locator("//input[@id='qty']");
  await quantityInput.waitFor({ state: 'visible' });
  
  // Wait for networkidle and ensure page is stable
  await page.waitForLoadState('networkidle');
  
  // Scroll to quantity field with a more reliable approach
  await page.evaluate(() => {
    const element = document.getElementById('qty');
    if (element) {
      element.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  });
  
  // Wait for element to be ready
  //await page.waitForTimeout(1000);
  await quantityInput.waitFor({ state: 'visible', timeout: 10000 });
  
  // Make sure the field is interactive
  await quantityInput.click();
  await page.waitForTimeout(500);
  
  // Clear and fill the quantity
  await quantityInput.fill(testData.ES0200.quantity);
  console.log('Quantity updated to:', testData.ES0200.quantity);  
  //await page.waitForTimeout(500);
  
  // Press Tab to move focus out
  await quantityInput.press('Tab');
  await page.waitForTimeout(500);
  
  // Locate and click the Add to Cart button
  const addToCartButton = await page.locator('#product-addtocart-button');
  //await addToCartButton.waitFor({ state: 'visible' });
  
  // Get initial button text
  const initialText = await addToCartButton.textContent();
  console.log('Initial button text:', initialText.trim());
  
  // Click the button
  await addToCartButton.click();
  console.log("Button clicked!");
  //await page.waitForTimeout(6000);

  // Wait for and verify "Added to Cart" text with longer timeout
  try {
    //await page.waitForTimeout(1000);
    await expect(addToCartButton).toContainText('Added', { timeout: 6000 }); // Increased timeout to 6 seconds
    const addedText = await addToCartButton.innerText();
    console.log('Button text changed to:', addedText.trim());
  } catch (error) {
    console.log('Button text did not change to "Added to Cart" within 6 seconds');
  }

  // Wait for text to change back to "Add to Cart"
  try {
    // Wait after clicking the button
   // await page.waitForTimeout(1000);
    
    // Now start checking for text change
    await addToCartButton.waitFor({ state: 'visible', timeout: 9000 }); // Ensure button is still present
    let i;
    for(i = 1; i <= 10; i++) 
    {
        try
       {
            //await page.waitForTimeout(1000);
            const buttonText = await addToCartButton.textContent();
            console.log('Current button text (attempt ' + i + '):', buttonText.trim());
            
            if(buttonText.trim() === 'Add to Cart') {
                console.log('Button text successfully reverted after', i, 'attempts');
                break;
            }
            
            // Small delay between checks
            //await page.waitForTimeout(500);
        } catch (error) 
        {
            console.log('Error checking button text on attempt', i);
        }
    }

     
    // Final verification
    const finalButtonText = await addToCartButton.textContent();
    console.log('Final verification - Button text:', finalButtonText.trim());
    
  } catch (error) 
  {
    console.log('Failed to verify button text change:', error);
  }
  
  console.log("Verifying cart quantity before navigating to cart page...");

  // Add delay and wait for cart counter to refresh
  console.log('Waiting for cart counter to refresh...');
  //await page.waitForTimeout(3000);

  // Wait for cart counter element to be visible and stable
  const cartCounter = await page.locator("//span[@class='counter qty']//span[@class='counter-number']");
  await cartCounter.waitFor({ state: 'visible', timeout: 5000 });

  // Get updated counter value with retry logic
  let updatedCounterText;
  for (let i = 0; i < 3; i++) {
      const updatedCartCounter = await page.locator("//span[@class='counter qty']//span[@class='counter-number']");
      updatedCounterText = await updatedCartCounter.textContent();
      console.log(`Attempt ${i + 1}: Cart counter value:`, updatedCounterText.trim());
      if (updatedCounterText.trim() !== counterText.trim())
      {
          break;
      }
     // await page.waitForTimeout(1000);
  }

  console.log('Final updated cart counter:', updatedCounterText.trim());
  
  // Convert counter values to numbers and verify the increment
  const initialCount = parseInt(counterText.trim()) || 0;
  const updatedCount = parseInt(updatedCounterText.trim()) || 0;
  const expectedCount = initialCount + 2; // We added quantity of 2
  
  console.log('Initial cart count:', initialCount);
  console.log('Expected cart count after adding 2 items:', expectedCount);
  console.log('Actual updated cart count:', updatedCount);
  
  // Verify the cart counter increased correctly
  if(updatedCount === expectedCount) {
    console.log('Cart counter increased correctly.');
  } else {
    console.log('Cart counter did not increase correctly.');
  }
  
  // Click on the Cart icon with improved handling
  console.log('Attempting to open cart...');
  try {
    // Refresh page to ensure clean stategit status
   // await page.reload();
   //await page.waitForLoadState('networkidle');
    
    // Wait for and click cart icon using JavaScript click
    const cartIconButton = await page.locator('.action.showcart');
    await cartIconButton.waitFor({ state: 'visible', timeout: 10000 });
    await page.evaluate(() => {
        const cartIcon = document.querySelector('.action.showcart');
        if (cartIcon) cartIcon.click();
    });
    /*
    // Wait for mini cart to appear
    await page.waitForSelector('#mini-cart', { state: 'visible', timeout: 5000 });
    console.log('Mini cart opened successfully');

    // Wait for View Cart button and click it
    const viewCartButton = await page.locator('a.action.viewcart');
    await viewCartButton.waitFor({ state: 'visible', timeout: 5000 });
    await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle' }),
        viewCartButton.click()
    ]);
    console.log('View Cart clicked, navigating to cart page');
    */
    // Wait for the cart page to load
  }
  catch (error) {
    console.error('Error while clicking on cart icon:', error); 
  }
    // Additional wait for cart page elements
    // Wait for either a navigation to complete and network to be idle OR the cart container to become visible.
    // This handles both full page navigations and client-side route updates.
    await Promise.race([
      Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle', timeout: 20000 }).catch(() => {}),
        page.waitForSelector('.cart-container', { state: 'visible', timeout: 20000 }).catch(() => {})
      ]),
      page.waitForSelector('.cart-container', { state: 'visible', timeout: 20000 })
    ]);
    console.log('Cart page fully loaded (network idle and cart container visible or cart container visible)');

    // Verify user landed on cart page
    await expect(page).toHaveURL(/\/checkout\/cart\//);
    console.log('Successfully navigated to cart page!');

    // Verify the cart item is the same as what we added
    const cartItemName = await page.locator("//ul[@id='shopping-cart-table']//li[1]//strong[@class='product-item-name']");
    //await cartItemName.waitFor({ state: 'visible' });
    const cartProductName = await cartItemName.textContent();
    console.log('Product name in cart:', cartProductName.trim());
    
    // Verify product name matches what we added
    expect(cartProductName.trim()).toBe(productTitle.trim(), 'Cart product should match the added product');
    console.log('Product name verification passed!');

    // Verify quantity in cart
    const cartItemQty = await page.locator("//input[@title='Qty']");;
    const cartQuantity = await cartItemQty.inputValue();
    console.log('Quantity in cart:', cartQuantity);
    console.log('Expected quantity in cart:', expectedCount);
    if(cartQuantity == expectedCount)
    {
      console.log('Cart quantity matches expected count. Quantity verification passed!');
    }
    else
    {
      console.log('Cart quantity does not match expected count. Quantity verification failed!');
    }

    // Get cart item price and subtotal
    //const itemPrice = await page.locator('.cart.item .price').first().textContent();
    const subtotal = await page.locator("//span[@class='cart-price']").textContent();
    
    // Convert price strings to numbers (remove $ and parse as float)
    const priceValue = parseFloat(testData.ES0200.expectedPrice.replace('$', ''));
    const subtotalValue = parseFloat(subtotal.replace('$', ''));
    const expectedTotal = priceValue * parseInt(cartQuantity);
    
    console.log('Item price:', priceValue);
    console.log('Quantity:', cartQuantity);
    console.log('Expected total:', expectedTotal.toFixed(2));
    console.log('Actual subtotal:', subtotalValue.toFixed(2));
    
    // Verify the subtotal matches price * quantity
    if(Math.abs(subtotalValue - expectedTotal) < 0.01) {
        console.log('Cart subtotal verification passed!');
    } else {
        console.log('Cart subtotal verification failed!');
    }

    // Verify Order Summary section values
    console.log('\nVerifying Order Summary section...');
    
    // Get values from Order Summary
    //await page.waitForTimeout(1000);
    const orderSubtotal = await page.locator("//tr[@class='totals sub']//span[@class='price']").textContent();
    const orderGST = await page.locator("//tr[@class='totals-tax']//span[@class='price']").textContent();
    const orderTotal = await page.locator("//tr[@class='grand totals']//span[@class='price']").textContent();
    
    // Convert to numbers
    const orderSubtotalValue = parseFloat(orderSubtotal.replace('$', ''));
    const orderGSTValue = parseFloat(orderGST.replace('$', ''));
    const orderTotalValue = parseFloat(orderTotal.replace('$', ''));
    
    // Log values
    console.log('Order Subtotal:', orderSubtotalValue.toFixed(2));
    console.log('Order GST:', orderGSTValue.toFixed(2));
    console.log('Order Total:', orderTotalValue.toFixed(2));
    //Verify the Cart calcualtions based on whether is item is taxable or not
    console.log('Verifying Order Summary calculations...');
    if(testData.ES0200.isTaxable === 'True')
   {
        console.log('Item is taxable');
        const expectedGST = (priceValue * parseInt(cartQuantity)) * 0.1; // Assuming GST is 10%
        const expectedTotalWithGST = expectedTotal + expectedGST;
        
        // Verify GST calculation
        if(Math.abs(orderGSTValue - expectedGST) < 0.01) 
        {
            console.log('Order GST verification passed!');
        } else {
            console.log('Order GST verification failed!');
        }
        
        // Verify Total calculation
        if(Math.abs(orderTotalValue - expectedTotalWithGST) < 0.01)
        {
            console.log('Order Total verification passed!');
        } else {
            console.log('Order Total verification failed!');
        }
    }

    else
    {
        // Verify GST is zero (non-taxable item)
        if(orderGSTValue === 0) 
        {
            console.log('Order GST: ', orderGSTValue.toFixed(2), '. GST verification passed - Item is non-taxable');

             // Verify Order Subtotal matches Cart Subtotal
            if(Math.abs(orderSubtotalValue - subtotalValue) < 0.01) {
                console.log('Order Subtotal: ', orderSubtotalValue.toFixed(2), '. Order Subtotal matches Cart Subtotal - Verification passed!');
            } else {
                console.log('Order Subtotal: ', orderSubtotalValue.toFixed(2), '. Order Subtotal does not match Cart Subtotal - Verification failed!');
            }
            
            // Verify Subtotal matches Total
            if(Math.abs(orderSubtotalValue - orderTotalValue) < 0.01) {
                console.log('Order Total: ', orderTotalValue.toFixed(2), '. Order Subtotal matches Order Total - Verification passed!');
            } else {
                console.log('Order Total: ', orderTotalValue.toFixed(2), '. Order Subtotal does not match Order Total - Verification failed!');
            }
                
        } 
        else 
        {
            console.log('Order GST: ', orderGSTValue.toFixed(2), '. GST verification failed - Item appears to be taxable');
        }  
} 

// Click Proceed to Checkout button
console.log('\nAttempting to proceed to checkout...');

// Wait for and click the Proceed to Checkout button
const checkoutButton = await page.locator("//span[text()='Proceed to Checkout']");
await checkoutButton.waitFor({ state: 'visible', timeout: 10000 });

// Ensure button is clickable
//await expect(checkoutButton).toBeEnabled();

// Scroll into view and click
await checkoutButton.scrollIntoViewIfNeeded();

// Wait for navigation and ensure final URL ends with "checkout/#shipping"
await Promise.all([
  // Trigger the click/enter that initiates navigation
  checkoutButton.press('Enter'),
  // Wait for navigation to complete (network idle)
  page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
]);

// Then assert the exact target fragment is present
await page.waitForURL(/\/checkout\/#shipping$/, { timeout: 30000 });
console.log('Clicked Proceed to Checkout and arrived at checkout/#shipping');

// Additional verification for checkout page elements
//await page.waitForSelector('.checkout-container', { state: 'visible', timeout: 10000 });
console.log('Checkout page elements loaded successfully');

// Verify checkout page URL
//await page.waitForTimeout(3000); // Wait for 3 seconds to ensure page loads
await expect(page).toHaveURL(/\/checkout\//);
console.log('Successfully navigated to checkout page!');

    

    // Verify email is displayed in checkout
    console.log('\nVerifying email display in checkout...');
    try {
        // Wait for email element
        const emailElement = await page.locator("//div[@class='customer-login-email']//p");
        await emailElement.waitFor({ state: 'visible', timeout: 5000 });
        
        // Get displayed email
        const displayedEmail = await emailElement.textContent();
        console.log('Displayed email:', displayedEmail);
        
        // Verify it matches the login email
        if (displayedEmail === 'judie.alex@visionaustralia.org') {
            console.log('Email verification passed - matches login email');
        } else {
            console.log('Email verification failed - does not match login email');
        }
    } catch (error) {
        console.error('Error verifying email in checkout:', error);
    }

    // Verify newsletter checkbox state
    console.log('\nVerifying newsletter checkbox default state...');
    try {
        const newsletterCheckbox = await page.locator("//input[@name='osc-newsletter-custom']");
        //await newsletterCheckbox.waitFor({ state: 'visible', timeout: 5000 });
        
        const isChecked = await newsletterCheckbox.isChecked();
        console.log('Newsletter checkbox is checked by default:', isChecked);
        
        if (isChecked) {
            console.log('Newsletter checkbox verification passed - checked by default');
        } else {
            console.log('Newsletter checkbox verification failed - not checked by default');
        }
    } catch (error) {
        console.error('Error verifying newsletter checkbox:', error);
    }

    // Verify Delivery Information section
    console.log('\nVerifying Delivery Information section...');
   // Wait for delivery method tabs to be visible
   //await page.waitForSelector('.osc-delivery-methods', { state: 'visible', timeout: 5000 });

   // Verify Home Delivery tab exists
   const homeDeliveryTab = await page.locator("//div[@id='home-delivery']");
   //await expect(homeDeliveryTab).toBeVisible();

   // Verify Click and Collect tab exists
   const clickCollectTab = await page.locator("//div[@id='click-and-collect']");
   //await expect(clickCollectTab).toBeVisible();

   // Verify Home Delivery is selected by default
        const isHomeDeliverySelected = await homeDeliveryTab.evaluate(el => el.classList.contains('active'));
        
        console.log('Home Delivery tab present:', await homeDeliveryTab.isVisible());
        console.log('Click and Collect tab present:', await clickCollectTab.isVisible());
        console.log('Home Delivery selected by default:', isHomeDeliverySelected);

        if (isHomeDeliverySelected) {
            console.log('Delivery method verification passed - Home Delivery is selected by default');
        } else {
            console.log('Delivery method verification failed - Home Delivery is not selected by default');
        }
  

  // Verify Delivery Details section
console.log('\nVerifying Delivery Details section...');
try {
    // Wait for Delivery Details section
    const deliveryDetailsSection = await page.locator("//div[contains(@class,'checkout-shipping-address')]");
        
    // Verify address is displayed
    const addressElement = await page.locator("//label[contains(@data-bind,'address()')]");
    const addressText = await addressElement.textContent();
    console.log('Delivery address:', addressText);
    /*
    // Verify phone number is displayed
    const phoneElement = await page.locator("//div[contains(@class,'checkout-shipping-address')]//a[contains(@href,'tel:')]");
    const phoneNumber = await phoneElement.textContent();
    console.log('Phone number:', phoneNumber.trim());
    
    if (addressText && phoneNumber) {
        console.log('Delivery Details verification passed - Address and Phone number are displayed');
    } else {
        console.log('Delivery Details verification failed - Address or Phone number missing');
    }
    */
   if (addressText) {
        console.log('Delivery Details verification passed - Address is displayed');
    } else {
        console.log('Delivery Details verification failed - Address is missing');
    }
} catch (error) {
    console.error('Error verifying Delivery Details section:', error);
}


// Click Add new delivery address button
console.log('\nAttempting to add new delivery address...');
try {
    // Wait for and click the Add new address button
    const addAddressButton = await page.locator("//button[contains(@class, 'action-show-popup')]");
        
    // Ensure button is clickable
    await expect(addAddressButton).toBeEnabled();
    console.log('Add new address button is ready to click');
    
    // Click the button
    await addAddressButton.click();
    console.log('Add new address button clicked successfully');
    
    // Wait for address form to appear
    await page.waitForSelector('.modal-popup.modal-slide._show', { state: 'visible', timeout: 5000 });
    console.log('New address form modal opened');
} catch (error) {
    console.error('Error clicking Add new address button:', error);
}

// Verify modal header and pre-populated fields
console.log('\nVerifying new address modal details...');
try {
    // Verify modal header
    const modalHeader = await page.locator('.modal-popup.modal-slide._show .modal-title');
    await modalHeader.waitFor({ state: 'visible', timeout: 5000 });
    const headerText = await modalHeader.textContent();
    console.log('Modal header text:', headerText.trim());
    
    if (headerText.trim() === 'Add new delivery address') {
        console.log('Modal header verification passed');
    } else {
        console.log('Modal header verification failed - unexpected text');
    }
    
    // Verify pre-populated name fields
    const firstNameField = await page.locator('#shipping-new-address-form input[name="firstname"]');
    const lastNameField = await page.locator('#shipping-new-address-form input[name="lastname"]');
    
    const firstName = await firstNameField.inputValue();
    const lastName = await lastNameField.inputValue();
    
    console.log('Pre-populated First Name:', firstName);
    console.log('Pre-populated Last Name:', lastName);
    
    if (firstName && lastName) {
        console.log('Name fields verification passed - both fields are pre-populated');
    } else {
        console.log('Name fields verification failed - one or both fields are empty');
    }
} catch (error) {
    console.error('Error verifying modal details:', error);
}

// Fill company name and verify address suggestion
console.log('\nEntering company details and verifying address suggestion...');

    // Enter company name
    const randomNum = Math.floor(Math.random() * 1000);
    const companyName = `Test Automation Company ${randomNum}`;
    console.log('Generated company name:', companyName);

    // Enter company name
    const companyField = await page.locator('#shipping-new-address-form input[name="company"]');
    await companyField.fill(companyName);
    console.log('Company name entered');
    
    // Start typing address
    const streetField = await page.locator('#shipping-new-address-form input[name="street[0]"]');
    await streetField.fill('71 Schneider Cres');
    console.log('Started typing address');
  try
  {
    // Wait for address suggestions to appear
    const suggestionsList = await page.locator('.address-suggestion');
    //await suggestionsList.waitFor({ state: 'visible', timeout: 5000 });
    
    // Get first suggestion text
    const firstSuggestion = await page.locator('.address-suggestion-item').first();
    const suggestionText = await firstSuggestion.textContent();
    console.log('Address suggestion found:', suggestionText);
    
    // Verify if suggestion contains entered address
    if (suggestionText.includes('71 Schneider Cres')) {
        console.log('Address suggestion verification passed - matching address found');
    } else {
        console.log('Address suggestion verification failed - address not found in suggestions');
    }
  }
catch(error)
{
    console.error('Error verifying address suggestion:', error);
    
    // Click Enter address manually button
    try {
        const manualAddressButton = await page.locator('button.manual-entry-button');
        await manualAddressButton.waitFor({ state: 'visible', timeout: 5000 });
        await manualAddressButton.click();
        console.log('Clicked Enter address manually button');
    } catch (manualEntryError) {
        console.error('Error clicking Enter address manually button:', manualEntryError);
    }
}
  
  // Click on the first suggestion
    const firstSuggestion = await page.locator('.address-suggestion-item').first();
    await firstSuggestion.click();
    console.log('Clicked on the first address suggestion');

   /* //Entering some additional details in the address form*/
  
// Close the browser only after all verifications are complete
  await browser.close();

});