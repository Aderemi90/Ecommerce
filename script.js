
const response = await fetch("data.json")
if (!response.ok){
    throw new Error("There was a problem with the API")
}
const data = await response.json()


let productHTML = ""

data.forEach((product)=>{
    productHTML += `
    <div class="product-container">
        <img class="product-image" src="${product.image.thumbnail}" alt="product-list">
        <button class="add-to-cart main-btn" data-product-name="${product.name}">Add to cart</button>
        <div class="main-btn quantity-controls hidden">
            <button class="js-add-cart" data-product-name="${product.name}">+</button>
            <div class="quantity-display">1</div>
            <button class="js-minus-cart" data-product-name="${product.name}">-</button>
        </div>
        <div class="main-menu">
            <div> ${product.category}</div>
            <div>${product.name}</div>
            <div>$${product.price.toFixed(2)}</div>
        </div>
    </div>
    `
})
document.querySelector(".main").innerHTML = productHTML

// INCREASE BUTTON TO ADD TO CART

let cart = []
document.querySelectorAll(".js-add-cart").forEach((button)=>{
    button.addEventListener('click', ()=>{
        const quantityDisplay = button.parentElement.querySelector(".quantity-display");
        const productName = button.dataset.productName
        let itemAddition = cart.find((cartItem)=> productName === cartItem.productName)

        if (itemAddition){
            itemAddition.quantity += 1;
        }else{
            itemAddition = { productName: productName, quantity: 1}
            cart.push(itemAddition)
        }
        quantityDisplay.textContent = itemAddition.quantity;
        renderCart(cart, data)
    })
})
// DECREASE BUTTON TO ADD TO CART
document.querySelectorAll(".js-minus-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const quantityDisplay = button.parentElement.querySelector(".quantity-display");
    const productName = button.dataset.productName;
    let itemDeduct = cart.find(
      (cartItem) => productName === cartItem.productName
    );

    if (itemDeduct) {
      itemDeduct.quantity -= 1;
    }


    if (itemDeduct && itemDeduct.quantity <= 0) {
      cart = cart.filter((item) => item.productName !== productName);
      quantityDisplay.textContent = 0;

      const productContainer = button.closest(".product-container");
      const addToCartBtn = productContainer.querySelector(".add-to-cart");
      const quantityControls = productContainer.querySelector(".quantity-controls");

      if (addToCartBtn && quantityControls) {
        addToCartBtn.classList.remove("hidden");
        quantityControls.classList.add("hidden");  
      }
    } else if (itemDeduct) {
      quantityDisplay.textContent = itemDeduct.quantity;
    }

    renderCart(cart, data);
  });
});

//  ADD TO CART
document.querySelectorAll(".add-to-cart").forEach((button)=>{
    button.addEventListener('click', ()=>{
        const productName = button.dataset.productName
        let matchingItems = cart.find((cartItem)=> productName === cartItem.productName)

        const productContainer = button.closest(".product-container");
        const quantityControls = productContainer.querySelector(".quantity-controls");
        const quantityDisplay = quantityControls.querySelector(".quantity-display");

        // hide Add button, show +/− controls
        button.classList.add("hidden");
        quantityControls.classList.remove("hidden");

        if (matchingItems){
            matchingItems.quantity += 1;
        }else{
            matchingItems = {productName: productName, quantity: 1}
            cart.push(matchingItems)
        }
        quantityDisplay.textContent = matchingItems.quantity;
        renderCart(cart, data)
    })
})


// RENDER CART
function renderCart(cart, data) {
  let cartHTML = "";
  let total = 0;
  let cartQuantity = 0;

  cart.forEach((cartItem) => {
    cartQuantity += cartItem.quantity;
  });

  cartHTML += `
    <div class="order-header">
      <h2 class="js-cart-quantity">Your Cart (${cartQuantity})</h2>
    </div>
  `;
  

  cart.forEach((cartItem) => {
    let mutualProduct = data.find(
      (product) => product.name === cartItem.productName
    );
    
    const subtotal = cartItem.quantity * mutualProduct.price;
    total += subtotal;

    cartHTML += `
      <div class="order-container">
        <div>${mutualProduct.name}</div>
        <div class=price-quant>
            <div>${cartItem.quantity}x</div>
            <div>@$${mutualProduct.price.toFixed(2)}</div>
            <div>$${subtotal.toFixed(2)}</div>
            <button class="js-remove-button remove-button" data-product-name="${mutualProduct.name}"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `;
  });

  cartHTML += `
    <div class="order-container">
      <strong>Order Total: $${total.toFixed(2)}</strong>
      <button>Confirm Order</button>
    </div>
  `;

  document.querySelector(".sub-main").innerHTML = cartHTML;
}

// REMOVE FROM CART

document.querySelector(".sub-main").addEventListener("click", (e) => {
  const button = e.target.closest(".js-remove-button");
  if (!button) return;

  const productName = button.dataset.productName;

  const matchingProduct = cart.find(
    (cartItem) => cartItem.productName === productName
  );

  if (matchingProduct) {
    cart = cart.filter((cartItem) => cartItem.productName !== productName);

    const productElement = document.querySelector(
      `[data-product-name="${productName}"]`
    );

    if (productElement) {
      const productContainer = productElement.closest(".product-container");
      const addToCartBtn = productContainer.querySelector(".add-to-cart");
      const quantityControls = productContainer.querySelector(".quantity-controls");

      if (addToCartBtn && quantityControls) {
        addToCartBtn.classList.remove("hidden");
        quantityControls.classList.add("hidden");
      }
    }
  }
  renderCart(cart, data);
});
