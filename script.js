document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector(".main-nav");

if (menuButton && mainNavigation) menuButton.addEventListener("click", function () {
    const menuIsOpen = menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!menuIsOpen));
    menuButton.setAttribute("aria-label", menuIsOpen ? "Open navigation" : "Close navigation");
    mainNavigation.classList.toggle("is-open");
});

const navigationLinks = mainNavigation ? mainNavigation.querySelectorAll("a") : [];

navigationLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        mainNavigation.classList.remove("is-open");
    });
});

const showcaseViewButtons = document.querySelectorAll(".showcase-view-button");
const showcaseImages = document.querySelectorAll(".showcase-image");
const showcaseCaption = document.querySelector(".showcase-caption");

if (showcaseViewButtons.length > 0) {
    showcaseViewButtons.forEach(function (button, index) {
        button.addEventListener("click", function () {
            showcaseViewButtons.forEach(function (viewButton, viewIndex) {
                const selected = viewIndex === index;
                viewButton.classList.toggle("is-active", selected);
                viewButton.setAttribute("aria-pressed", String(selected));
                showcaseImages[viewIndex].hidden = !selected;
            });

            showcaseCaption.textContent = index === 0
                ? "Shark Zip Hoodie — styled view"
                : "Shark Zip Hoodie — product view";
        });
    });
}

const revealItems = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach(function (item) {
        revealObserver.observe(item);
    });
} else {
  
    revealItems.forEach(function (item) {
        item.classList.add("is-visible");
    });
}

const filterButtons = document.querySelectorAll(".filter-button");
const shopProductCards = document.querySelectorAll(".shop-product-card");
const cartToggle = document.querySelector(".cart-toggle");
const cartPanel = document.querySelector(".cart-panel");
const cartClose = document.querySelector(".cart-close");
const cartItemsContainer = document.querySelector(".cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
// Storage can be unavailable or contain old data. Start with an empty bag then.
function readCart() {
    try {
        const saved = JSON.parse(sessionStorage.getItem("demoCart") || "[]");
        return Array.isArray(saved) ? saved.filter(function (item) {
            return item && typeof item.name === "string" && typeof item.size === "string" &&
                Number.isFinite(item.price) && item.price >= 0 && Number.isInteger(item.quantity) && item.quantity > 0;
        }) : [];
    } catch (error) {
        return [];
    }
}

function saveCart(items) {
    try {
        sessionStorage.setItem("demoCart", JSON.stringify(items));
    } catch (error) {
        console.warn("Bag storage is unavailable in this browser.", error);
    }
}

// Escape saved text before inserting it into an HTML template.
function escapeCartText(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
}

let cartItems = readCart();

document.querySelectorAll(".image-swap-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
        const card = button.closest(".shop-product-card");
        const alternateIsVisible = card.classList.toggle("is-alt-visible");

        button.setAttribute("aria-pressed", String(alternateIsVisible));
        button.setAttribute("aria-label", alternateIsVisible ? "Show main product photo" : "Show alternate product photo");
    });
});

document.querySelectorAll(".home-product-card .quick-add-size").forEach(function (button) {
    button.addEventListener("click", function () {
        const card = button.closest(".home-product-card");
        const productId = card.dataset.id;
        const productName = card.querySelector(".product-info h3").textContent;
        const productPrice = Number(card.dataset.price);
        const size = button.dataset.size;
        const matchingItem = cartItems.find(function (item) {
            return item.id === productId && item.size === size;
        });

        if (matchingItem) {
            matchingItem.quantity += 1;
        } else {
            cartItems.push({ id: productId, name: productName, size: size, price: productPrice, quantity: 1 });
        }

        saveCart(cartItems);
        card.querySelector(".quick-add-status").textContent = `ADDED · ${size}`;
    });
});

if (shopProductCards.length > 0) {
    const requestedAudience = new URLSearchParams(window.location.search).get("audience");
    const audience = ["men", "women", "kids"].includes(requestedAudience) ? requestedAudience : "all";
    let selectedCategory = "all";

    function filterShopProducts() {
        shopProductCards.forEach(function (card) {
            const matchesCategory = selectedCategory === "all" || card.dataset.category === selectedCategory;
            const matchesAudience = audience === "all" || (card.dataset.audience || "").split(" ").includes(audience);
            card.hidden = !matchesCategory || !matchesAudience;
        });
    }

    if (audience !== "all") {
        document.querySelector("#audience-label").textContent = "NEW ARRIVALS / " + audience.toUpperCase();
        document.querySelector("#audience-notice").hidden = false;
    }

    filterShopProducts();

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            selectedCategory = button.dataset.filter;
    
            filterButtons.forEach(function (filterButton) {
                filterButton.classList.remove("is-active");
                filterButton.setAttribute("aria-pressed", "false");
            });
    
            button.classList.add("is-active");
            button.setAttribute("aria-pressed", "true");
    
            filterShopProducts();
        });
    });
    
    cartToggle.addEventListener("click", function () {
        const cartIsOpen = cartToggle.getAttribute("aria-expanded") === "true";
        cartToggle.setAttribute("aria-expanded", String(!cartIsOpen));
        cartPanel.hidden = cartIsOpen;
    });
    
    cartClose.addEventListener("click", function () {
        cartToggle.setAttribute("aria-expanded", "false");
        cartPanel.hidden = true;
        cartToggle.focus();
    });
    
    function updateCart() {
        cartItemsContainer.textContent = "";
        let itemCount = 0;
        let totalPrice = 0;
    
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty">Your bag is empty.</p>';
        }
    
        cartItems.forEach(function (item, index) {
            itemCount += item.quantity;
            totalPrice += item.price * item.quantity;
    
            const cartRow = document.createElement("div");
            cartRow.className = "cart-item";
            cartRow.innerHTML = `<div><h3>${escapeCartText(item.name)}</h3><p>SIZE ${escapeCartText(item.size)} · QTY ${item.quantity}</p></div><p class="cart-item-price">₸${(item.price * item.quantity).toLocaleString("en-US")}</p><button class="remove-cart-item" type="button" data-index="${index}">REMOVE</button>`;
            cartItemsContainer.appendChild(cartRow);
        });
    
        cartCount.textContent = itemCount;
        cartTotal.textContent = `₸${totalPrice.toLocaleString("en-US")}`;
        sessionStorage.setItem("demoCart", JSON.stringify(cartItems));
    }
    
    shopProductCards.forEach(function (card) {
        const addButton = card.querySelector(".add-to-cart");
    
        addButton.addEventListener("click", function () {
            const size = card.querySelector(".size-select").value;
            const name = card.querySelector(".product-info h2").textContent;
            const productId = card.dataset.id;
            const price = Number(card.dataset.price);
            const matchingItem = cartItems.find(function (item) {
                return item.id === productId && item.size === size;
            });
    
            if (matchingItem) {
                matchingItem.quantity += 1;
            } else {
                cartItems.push({ id: productId, name: name, size: size, price: price, quantity: 1 });
            }
    
            updateCart();
        });
    });
    
    cartItemsContainer.addEventListener("click", function (event) {
        const removeButton = event.target.closest(".remove-cart-item");
    
        if (removeButton) {
            cartItems.splice(Number(removeButton.dataset.index), 1);
            updateCart();
        }
    });

    updateCart();
}

const checkoutItemsContainer = document.querySelector("#checkout-items");

if (checkoutItemsContainer) {
    const checkoutCart = readCart();
    const checkoutSubtotal = document.querySelector("#checkout-subtotal");
    const checkoutTotal = document.querySelector("#checkout-total");
    const simulatePaymentButton = document.querySelector("#simulate-payment");
    const paymentStatus = document.querySelector("#payment-status");
    const paymentFields = document.querySelectorAll(".payment-field input");
    const cardholderInput = document.querySelector("#cardholder");
    const cardNumberInput = document.querySelector("#card-number");
    const cardExpiryInput = document.querySelector("#card-expiry");
    const cardholderPreview = document.querySelector("#preview-cardholder");
    const cardNumberPreview = document.querySelector("#preview-card-number");
    const cardExpiryPreview = document.querySelector("#preview-card-expiry");
    let subtotal = 0;

    cardholderInput.addEventListener("input", function () {
        cardholderPreview.textContent = cardholderInput.value.trim().toUpperCase() || "CARDHOLDER";
    });

    cardNumberInput.addEventListener("input", function () {
        const digits = cardNumberInput.value.replace(/\D/g, "").slice(0, 16);
        const groups = digits.match(/.{1,4}/g) || [];
        cardNumberInput.value = groups.join(" ");
        cardNumberPreview.textContent = digits
            ? `•••• •••• •••• ${digits.slice(-4).padStart(4, "•")}`
            : "•••• •••• •••• ••••";
    });

    cardExpiryInput.addEventListener("input", function () {
        const digits = cardExpiryInput.value.replace(/\D/g, "").slice(0, 4);
        cardExpiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
        cardExpiryPreview.textContent = cardExpiryInput.value || "MM/YY";
    });

    checkoutItemsContainer.textContent = "";

    if (checkoutCart.length === 0) {
        checkoutItemsContainer.innerHTML = '<p class="checkout-empty">Your demo bag is empty. Add an item in the shop first.</p>';
        simulatePaymentButton.disabled = true;
    } else {
        checkoutCart.forEach(function (item) {
            subtotal += item.price * item.quantity;

            const orderItem = document.createElement("div");
            orderItem.className = "checkout-order-item";
            orderItem.innerHTML = `<div><h3>${escapeCartText(item.name)}</h3><p>SIZE ${escapeCartText(item.size)} · QTY ${item.quantity}</p></div><strong>₸${(item.price * item.quantity).toLocaleString("en-US")}</strong>`;
            checkoutItemsContainer.appendChild(orderItem);
        });
    }

    checkoutSubtotal.textContent = `₸${subtotal.toLocaleString("en-US")}`;
    checkoutTotal.textContent = `₸${subtotal.toLocaleString("en-US")}`;

    simulatePaymentButton.addEventListener("click", function () {
        const allFieldsFilled = Array.from(paymentFields).every(function (field) {
            return field.value.trim() !== "";
        });

        if (!allFieldsFilled) {
            paymentStatus.textContent = "Fill in the sample fields to continue the demo.";
            return;
        }

        paymentStatus.textContent = "Demo complete. No payment was processed or card details saved.";
        saveCart([]);
        paymentFields.forEach(function (field) { field.value = ""; });
        cardholderPreview.textContent = "CARDHOLDER";
        cardNumberPreview.textContent = "•••• •••• •••• ••••";
        cardExpiryPreview.textContent = "MM/YY";
        simulatePaymentButton.disabled = true;
    });
}
