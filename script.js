// Load products from localStorage or use default products
let products = JSON.parse(localStorage.getItem('posProducts')) || [
    // Default products
    { id: 1, name: 'Softdrinks 8oz', price: 15.00, category: 'drinks', image: null, stock: 50 },
    { id: 2, name: 'Coke Kasalo', price: 35.00, category: 'drinks', image: null, stock: 30 },
    { id: 3, name: 'Sting', price: 25.00, category: 'drinks', image: null, stock: 25 },
    { id: 4, name: 'Mountain Dew', price: 25.00, category: 'drinks', image: null, stock: 20 },
    { id: 5, name: 'Mineral Water', price: 12.00, category: 'drinks', image: null, stock: 100 },
    { id: 6, name: 'Juice (BIG)', price: 15.00, category: 'drinks', image: null, stock: 40 },
    { id: 7, name: 'Chao Fan', price: 15.00, category: 'food', image: null, stock: 15 },
    { id: 8, name: 'Plain Rice', price: 12.00, category: 'food', image: null, stock: 0 }
];

// Get the next product ID
let nextProductId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

// Save products to localStorage
function saveProducts() {
    localStorage.setItem('posProducts', JSON.stringify(products));
}

// PIN Login System
const ADMIN_PIN = "1234"; // Change this to your desired 4-digit PIN
let currentPin = "";
let isLoggedIn = false;

// Check login status on page load
function checkLoginStatus() {
    const loginStatus = sessionStorage.getItem('posLoggedIn');
    if (loginStatus === 'true') {
        isLoggedIn = true;
        hidePinModal();
        initializeAfterLogin();
    } else {
        showPinModal();
    }
}

// Show PIN modal
function showPinModal() {
    const modal = document.getElementById('pinModal');
    modal.style.display = 'flex';
    modal.classList.add('show');
    document.getElementById('posContainer').classList.add('pin-locked');
    clearPin();
    
    // Focus the modal to ensure keyboard events are captured
    modal.focus();
}

// Hide PIN modal
function hidePinModal() {
    const modal = document.getElementById('pinModal');
    modal.style.display = 'none';
    modal.classList.remove('show');
    document.getElementById('posContainer').classList.remove('pin-locked');
}

// Enter PIN digit
function enterPinDigit(digit) {
    if (currentPin.length < 4) {
        currentPin += digit;
        updatePinDisplay();
        
        // Auto-check PIN when 4 digits are entered
        if (currentPin.length === 4) {
            setTimeout(checkPin, 300);
        }
    }
}

// Delete last PIN digit
function deletePinDigit() {
    currentPin = currentPin.slice(0, -1);
    updatePinDisplay();
    document.getElementById('pinError').style.display = 'none';
}

// Clear entire PIN
function clearPin() {
    currentPin = "";
    updatePinDisplay();
    document.getElementById('pinError').style.display = 'none';
}

// Update PIN display dots
function updatePinDisplay() {
    for (let i = 1; i <= 4; i++) {
        const dot = document.getElementById(`pinDot${i}`);
        if (i <= currentPin.length) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    }
}

// Check entered PIN
function checkPin() {
    const savedPin = localStorage.getItem('adminPin') || ADMIN_PIN;
    if (currentPin === savedPin) {
        isLoggedIn = true;
        sessionStorage.setItem('posLoggedIn', 'true');
        hidePinModal();
        document.getElementById('pinError').style.display = 'none';
        
        // Initialize the POS system after successful login
        initializeAfterLogin();
    } else {
        document.getElementById('pinError').style.display = 'block';
        clearPin();
        
        // Shake animation for wrong PIN
        const modal = document.querySelector('.pin-modal-content');
        modal.style.animation = 'pinShake 0.5s ease-in-out';
        setTimeout(() => {
            modal.style.animation = '';
        }, 500);
    }
}

// Logout function
function logout() {
    showConfirm('Logout', 'Are you sure you want to logout?', (confirmed) => {
        if (confirmed) {
            isLoggedIn = false;
            sessionStorage.removeItem('posLoggedIn');
            cart = []; // Clear cart on logout
            renderCart();
            updateSummary();
            showPinModal(); // Show PIN modal again
        }
    });
}

// Initialize after login
function initializeAfterLogin() {
    if (isLoggedIn) {
        renderProducts();
        renderCart();
        updateSummary();
    }
}

let cart = [];
let currentCategory = 'all';

// Toggle sidebar menu
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    
    if (sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
    } else {
        sidebar.classList.add('open');
        overlay.classList.add('show');
    }
}

// PIN Change Functions
function showChangePinModal() {
    // Close sidebar first
    toggleSidebar();
    
    // Clear form and error messages
    document.getElementById('pinChangeForm').reset();
    hideAllPinMessages();
    
    // Show modal
    const modal = document.getElementById('pinChangeModal');
    modal.classList.add('show');
    
    // Focus on current PIN input
    setTimeout(() => {
        document.getElementById('currentPin').focus();
    }, 100);
}

function closePinChangeModal() {
    const modal = document.getElementById('pinChangeModal');
    modal.classList.remove('show');
    
    // Clear form and messages
    document.getElementById('pinChangeForm').reset();
    hideAllPinMessages();
}

function hideAllPinMessages() {
    document.getElementById('currentPinError').style.display = 'none';
    document.getElementById('newPinError').style.display = 'none';
    document.getElementById('confirmPinError').style.display = 'none';
    document.getElementById('pinChangeSuccess').style.display = 'none';
}

function validatePinInput(input) {
    // Remove any non-digit characters and limit to 4 digits
    input.value = input.value.replace(/\D/g, '').slice(0, 4);
}

function validatePinForm() {
    const currentPin = document.getElementById('currentPin').value;
    const newPin = document.getElementById('newPin').value;
    const confirmPin = document.getElementById('confirmPin').value;
    const savedPin = localStorage.getItem('adminPin') || '1234';
    
    let isValid = true;
    hideAllPinMessages();
    
    // Validate current PIN
    if (currentPin !== savedPin) {
        document.getElementById('currentPinError').style.display = 'block';
        isValid = false;
    }
    
    // Validate new PIN format
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
        document.getElementById('newPinError').style.display = 'block';
        isValid = false;
    }
    
    // Validate PIN confirmation
    if (newPin !== confirmPin) {
        document.getElementById('confirmPinError').style.display = 'block';
        isValid = false;
    }
    
    return isValid;
}

function changePinSubmit(event) {
    event.preventDefault();
    
    if (!validatePinForm()) {
        return;
    }
    
    const newPin = document.getElementById('newPin').value;
    
    // Save new PIN
    localStorage.setItem('adminPin', newPin);
    
    // Show success message
    hideAllPinMessages();
    document.getElementById('pinChangeSuccess').style.display = 'block';
    
    // Clear form inputs
    document.getElementById('currentPin').value = '';
    document.getElementById('newPin').value = '';
    document.getElementById('confirmPin').value = '';
    
    closePinChangeModal();
    showAlert('Success', 'PIN changed successfully!');
}

// Initialize the app
function init() {
    // Check login status first
    checkLoginStatus();
    
    // Setup event listeners immediately
    setupEventListeners();
    setupPinKeyboardListeners(); // Add PIN keyboard listeners
    
    // Only render products if logged in
    if (isLoggedIn) {
        initializeAfterLogin();
    }
}

// Render products based on current category and search
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const searchTerm = document.getElementById('searchBar').value.toLowerCase();
    
    const filteredProducts = products.filter(product => {
        const matchesCategory = currentCategory === 'all' || product.category === currentCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });

    grid.innerHTML = filteredProducts.map(product => {
        const imageContent = product.image 
            ? `<img src="${product.image}" alt="${product.name}">`
            : `<div class="no-image">No Image</div>`;
        
        // Stock availability logic
        const stock = product.stock || 0;
        let stockClass = 'stock-available';
        let stockText = 'In Stock';
        let stockBadge = '';
        
        if (stock === 0) {
            stockClass = 'stock-out-inv';
            stockText = 'Out of Stock';
            stockBadge = '<div class="stock-badge stock-out-badge">Out of Stock</div>';
        } else if (stock <= 5) {
            stockClass = 'stock-low-inv';
            stockText = `Low Stock (${stock})`;
            stockBadge = `<div class="stock-badge stock-low-badge">${stock} left</div>`;
        } else if (stock <= 10) {
            stockClass = 'stock-medium-inv';
            stockText = `${stock} left`;
            stockBadge = `<div class="stock-badge stock-medium-badge">${stock} left</div>`;
        } else {
            stockBadge = `<div class="stock-badge stock-available-badge">${stock} available</div>`;
        }
        
        return `
            <div class="product-card ${stockClass}" onclick="addToCart(${product.id})" ${stock === 0 ? 'style="opacity: 0.6; cursor: not-allowed;"' : ''}>
                <div class="product-actions">
                    <button class="edit-btn" onclick="event.stopPropagation(); openEditProductModal(${product.id})" title="Edit">✏</button>
                    <button class="delete-btn" onclick="event.stopPropagation(); deleteProduct(${product.id})" title="Delete">×</button>
                </div>
                ${stockBadge}
                <div class="product-image ${product.image ? '' : 'no-image'}">${imageContent}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">₱${product.price.toFixed(2)}</div>
                <div class="stock-info ${stockClass}">${stockText}</div>
            </div>
        `;
    }).join('');
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    // Check if product is out of stock
    if (!product || (product.stock || 0) === 0) {
        showAlert('Out of Stock', `${product ? product.name : 'Product'} is currently out of stock.`);
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    const currentQuantityInCart = existingItem ? existingItem.quantity : 0;
    
    // Check if adding one more would exceed available stock
    if (currentQuantityInCart + 1 > (product.stock || 0)) {
        showAlert('Insufficient Stock', `Only ${product.stock} ${product.name} available. You already have ${currentQuantityInCart} in your cart.`);
        return;
    }

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    renderCart();
    updateSummary();
}

// Remove item from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
    updateSummary();
}

// Update item quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            renderCart();
            updateSummary();
        }
    }
}

// Render cart items
function renderCart() {
    const cartContainer = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                Cart is empty<br>
                Add items to get started
            </div>
        `;
        return;
    }

    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-header">
                <span class="cart-item-name">${item.name}</span>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">×</button>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <span class="item-total">₱${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

// Update cart summary
function updateSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal; // No tax calculation

    document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('total').textContent = `₱${total.toFixed(2)}`;

    const checkoutBtn = document.getElementById('checkoutBtn');
    checkoutBtn.disabled = cart.length === 0;
}

// Generate receipt
function generateReceipt() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-PH') + ' ' + now.toLocaleTimeString('en-PH', { 
        hour12: true,
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Set receipt date
    document.getElementById('receiptDate').textContent = dateStr;
    
    // Generate receipt items with better formatting
    const receiptItemsContainer = document.getElementById('receiptItems');
    receiptItemsContainer.innerHTML = cart.map(item => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        return `
            <div class="receipt-item">
                <div class="receipt-item-line1">
                    <span class="receipt-item-name">${item.name}</span>
                    <span class="receipt-item-price">₱${itemTotal}</span>
                </div>
                <div class="receipt-item-qty">   ${item.quantity} x ₱${item.price.toFixed(2)}</div>
            </div>
        `;
    }).join('');
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal;
    
    // Set receipt totals
    document.getElementById('receiptSubtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('receiptTotal').textContent = `₱${total.toFixed(2)}`;
}

// Print receipt
function printReceipt() {
    showPrintModal();
}

// Show print modal
function showPrintModal() {
    // Populate order summary in print modal
    const printOrderItems = document.getElementById('printOrderItems');
    printOrderItems.innerHTML = cart.map(item => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        return `
            <div class="print-order-item">
                <div class="print-item-details">
                    <div class="print-item-name">${item.name}</div>
                    <div class="print-item-qty">${item.quantity} x ₱${item.price.toFixed(2)}</div>
                </div>
                <div class="print-item-price">₱${itemTotal}</div>
            </div>
        `;
    }).join('');

    // Calculate and show totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('printSubtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('printTotal').textContent = `₱${subtotal.toFixed(2)}`;

    // Show modal
    const modal = document.getElementById('printModal');
    modal.classList.add('show');
}

// Close print modal
function closePrintModal() {
    const modal = document.getElementById('printModal');
    modal.classList.remove('show');
}

// Confirm print and execute
function confirmPrint() {
    const printCustomerCopy = document.getElementById('printCustomerCopy').checked;
    const printMerchantCopy = document.getElementById('printMerchantCopy').checked;
    const openCashDrawer = document.getElementById('openCashDrawer').checked;

    // Close the print modal first
    closePrintModal();

    // Generate receipt data
    generateReceipt();

    // Show printing status
    showAlert('Printing', 'Sending receipt to printer...');

    // Simulate printing process
    setTimeout(() => {
        if (printCustomerCopy) {
            // Print customer copy
            window.print();
        }

        if (printMerchantCopy) {
            // Simulate merchant copy print (you could modify receipt content here)
            setTimeout(() => {
                window.print();
            }, 1000);
        }

        if (openCashDrawer) {
            // Simulate cash drawer opening (would send command to actual cash drawer)
            console.log('Opening cash drawer...');
        }

        // Clear cart and show success message
        setTimeout(() => {
            cart = [];
            renderCart();
            updateSummary();
            renderProducts(); // Refresh product grid to show updated stock levels
            
            closeAlertModal();
            showAlert('Success', 'Receipt printed successfully!\nThank you for your purchase!');
        }, 500);

    }, 1000);
}

// Setup event listeners
function setupEventListeners() {
    // Category buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.dataset.category;
            renderProducts();
        });
    });

    // Search bar
    document.getElementById('searchBar').addEventListener('input', renderProducts);

    // Checkout button
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length > 0) {
            generateReceipt();
            showPrintModal();
        }
    });

    // Add product form
    document.getElementById('addProductForm').addEventListener('submit', addNewProduct);

    // Image preview functionality
    document.getElementById('productImage').addEventListener('change', function(e) {
        const file = e.target.files[0];
        const previewImg = document.getElementById('previewImg');
        
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                previewImg.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            previewImg.style.display = 'none';
        }
    });

    // Edit product form
    document.getElementById('editProductForm').addEventListener('submit', updateProduct);

    // Edit image preview functionality
    document.getElementById('editProductImage').addEventListener('change', function(e) {
        const file = e.target.files[0];
        const previewImg = document.getElementById('editPreviewImg');
        
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                previewImg.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            previewImg.style.display = 'none';
        }
    });

    // PIN Change form
    document.getElementById('pinChangeForm').addEventListener('submit', changePinSubmit);
    
    // PIN input validation - only allow digits and limit to 4 characters
    ['currentPin', 'newPin', 'confirmPin'].forEach(inputId => {
        document.getElementById(inputId).addEventListener('input', function(e) {
            validatePinInput(e.target);
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        const addModal = document.getElementById('addProductModal');
        const editModal = document.getElementById('editProductModal');
        const alertModal = document.getElementById('alertModal');
        const confirmModal = document.getElementById('confirmModal');
        const printModal = document.getElementById('printModal');
        const receiptsModal = document.getElementById('receiptsHistoryModal');
        const dailySalesModal = document.getElementById('dailySalesModal');
        const weeklySalesModal = document.getElementById('weeklySalesModal');
        const inventoryModal = document.getElementById('inventoryManagementModal');
        const inventoryProductModal = document.getElementById('inventoryProductModal');
        const receiptDetailsModal = document.getElementById('receiptDetailsModal');
        const pinChangeModal = document.getElementById('pinChangeModal');
        
        if (e.target === addModal) {
            closeAddProductModal();
        }
        if (e.target === editModal) {
            closeEditProductModal();
        }
        if (e.target === alertModal) {
            closeAlertModal();
        }
        if (e.target === confirmModal) {
            closeConfirmModal(false);
        }
        if (e.target === printModal) {
            closePrintModal();
        }
        if (e.target === receiptsModal) {
            closeReceiptsHistoryModal();
        }
        if (e.target === dailySalesModal) {
            closeDailySalesModal();
        }
        if (e.target === weeklySalesModal) {
            closeWeeklySalesModal();
        }
        if (e.target === inventoryModal) {
            closeInventoryManagementModal();
        }
        if (e.target === inventoryProductModal) {
            closeInventoryProductModal();
        }
        if (e.target === receiptDetailsModal) {
            closeReceiptDetailsModal();
        }
        if (e.target === pinChangeModal) {
            closePinChangeModal();
        }
    });
}

// Open add product modal
function openAddProductModal() {
    const modal = document.getElementById('addProductModal');
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

// Close add product modal
function closeAddProductModal() {
    const modal = document.getElementById('addProductModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 150);
    document.getElementById('addProductForm').reset();
    document.getElementById('previewImg').style.display = 'none';
}

// Add new product
function addNewProduct(e) {
    e.preventDefault();
    
    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const category = document.getElementById('productCategory').value;
    const stock = parseInt(document.getElementById('productStock').value) || 0;
    const imageFile = document.getElementById('productImage').files[0];

    if (!name || !price || !category) {
        showAlert('Error', 'Please fill in all required fields');
        return;
    }

    // If image is selected, convert to base64, otherwise use null
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const newProduct = {
                id: nextProductId++,
                name: name,
                price: price,
                category: category,
                stock: stock,
                image: e.target.result
            };

            products.push(newProduct);
            saveProducts(); // Save to localStorage
            renderProducts();
            closeAddProductModal();
            
            // Show success message
            showAlert('Success', `Product "${name}" added successfully!`);
        };
        reader.readAsDataURL(imageFile);
    } else {
        // Create product without image
        const newProduct = {
            id: nextProductId++,
            name: name,
            price: price,
            category: category,
            stock: stock,
            image: null
        };

        products.push(newProduct);
        saveProducts(); // Save to localStorage
        renderProducts();
        closeAddProductModal();
        
        // Show success message
        showAlert('Success', `Product "${name}" added successfully!`);
    }
}

// Open edit product modal
function openEditProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductCategory').value = product.category;
    document.getElementById('editProductStock').value = product.stock || 0;
    
    // Show current image if exists
    const editPreviewImg = document.getElementById('editPreviewImg');
    const currentImageDiv = document.getElementById('currentImage');
    
    if (product.image) {
        editPreviewImg.src = product.image;
        editPreviewImg.style.display = 'block';
        currentImageDiv.textContent = 'Current image shown above';
    } else {
        editPreviewImg.style.display = 'none';
        currentImageDiv.textContent = 'No current image';
    }
    
    const modal = document.getElementById('editProductModal');
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

// Close edit product modal
function closeEditProductModal() {
    const modal = document.getElementById('editProductModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 150);
    document.getElementById('editProductForm').reset();
    document.getElementById('editPreviewImg').style.display = 'none';
    document.getElementById('currentImage').textContent = '';
}

// Update product
function updateProduct(e) {
    e.preventDefault();
    
    const productId = parseInt(document.getElementById('editProductId').value);
    const name = document.getElementById('editProductName').value.trim();
    const price = parseFloat(document.getElementById('editProductPrice').value);
    const category = document.getElementById('editProductCategory').value;
    const stock = parseInt(document.getElementById('editProductStock').value) || 0;
    const imageFile = document.getElementById('editProductImage').files[0];

    if (!name || !price || !category) {
        showAlert('Error', 'Please fill in all required fields');
        return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Update product properties
    product.name = name;
    product.price = price;
    product.category = category;
    product.stock = stock;

    // Update image if new one is selected
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            product.image = e.target.result;
            saveProducts(); // Save to localStorage
            renderProducts();
            updateCartItems(productId, name, price);
            closeEditProductModal();
            showAlert('Success', `Product "${name}" updated successfully!`);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveProducts(); // Save to localStorage
        renderProducts();
        updateCartItems(productId, name, price);
        closeEditProductModal();
        showAlert('Success', `Product "${name}" updated successfully!`);
    }
}

// Update cart items when product is edited
function updateCartItems(productId, newName, newPrice) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.name = newName;
        cartItem.price = newPrice;
        renderCart();
        updateSummary();
    }
}

// Delete product
function deleteProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    showConfirm('Delete Product', `Are you sure you want to delete "${product.name}"?`, (confirmed) => {
        if (confirmed) {
            // Remove from products array
            const productIndex = products.findIndex(p => p.id === productId);
            products.splice(productIndex, 1);
            
            saveProducts(); // Save to localStorage
            
            // Remove from cart if exists
            removeFromCart(productId);
            
            // Re-render products
            renderProducts();
            
            showAlert('Success', `Product "${product.name}" deleted successfully!`);
        }
    });
}

// Custom alert and confirm functions
let confirmCallback = null;

function showAlert(title, message) {
    document.getElementById('alertTitle').textContent = title;
    document.getElementById('alertMessage').textContent = message;
    const modal = document.getElementById('alertModal');
    modal.classList.add('show');
}

function closeAlertModal() {
    const modal = document.getElementById('alertModal');
    modal.classList.remove('show');
}

function showConfirm(title, message, callback) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    confirmCallback = callback;
    const modal = document.getElementById('confirmModal');
    modal.classList.add('show');
}

function closeConfirmModal(result) {
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('show');
    if (confirmCallback) {
        confirmCallback(result);
        confirmCallback = null;
    }
}

// Add keyboard event listener for PIN input
function setupPinKeyboardListeners() {
    document.addEventListener('keydown', (e) => {
        // Only handle keyboard input if PIN modal is visible and user is not logged in
        if (!isLoggedIn && document.getElementById('pinModal').style.display === 'flex') {
            e.preventDefault(); // Prevent default browser behavior
            
            // Handle number keys (0-9)
            if (e.key >= '0' && e.key <= '9') {
                enterPinDigit(e.key);
            }
            // Handle Backspace
            else if (e.key === 'Backspace') {
                deletePinDigit();
            }
            // Handle Delete or Escape to clear PIN
            else if (e.key === 'Delete' || e.key === 'Escape') {
                clearPin();
            }
            // Handle Enter to check PIN (if 4 digits entered)
            else if (e.key === 'Enter' && currentPin.length === 4) {
                checkPin();
            }
        }
    });
}

// Menu Functions
function showDailySales() {
    toggleSidebar();
    openDailySalesModal();
}

// Open daily sales modal
function openDailySalesModal() {
    const today = new Date();
    const todayStr = today.toDateString();
    
    // Load today's receipts
    const allReceipts = JSON.parse(localStorage.getItem('posReceiptsHistory') || '[]');
    const todayReceipts = allReceipts.filter(receipt => 
        new Date(receipt.date).toDateString() === todayStr
    );
    
    // Sort receipts by time (newest first)
    todayReceipts.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Set the date
    document.getElementById('dailySalesDate').textContent = 
        today.toLocaleDateString('en-PH', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    
    // Calculate summary statistics
    const totalSales = todayReceipts.reduce((sum, receipt) => sum + receipt.total, 0);
    const totalTransactions = todayReceipts.length;
    const totalItems = todayReceipts.reduce((sum, receipt) => 
        sum + receipt.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
    const avgTransactionValue = totalTransactions > 0 ? totalSales / totalTransactions : 0;
    
    // Update summary cards
    document.getElementById('dailySalesSummary').innerHTML = `
        <div class="sales-stat-card">
            <div class="sales-stat-value">₱${totalSales.toFixed(2)}</div>
            <div class="sales-stat-label">Total Sales</div>
        </div>
        <div class="sales-stat-card">
            <div class="sales-stat-value">${totalTransactions}</div>
            <div class="sales-stat-label">Transactions</div>
        </div>
        <div class="sales-stat-card">
            <div class="sales-stat-value">${totalItems}</div>
            <div class="sales-stat-label">Items Sold</div>
        </div>
        <div class="sales-stat-card">
            <div class="sales-stat-value">₱${avgTransactionValue.toFixed(2)}</div>
            <div class="sales-stat-label">Avg Transaction</div>
        </div>
    `;
    
    // Update transaction history
    const transactionHistory = document.getElementById('transactionHistory');
    if (todayReceipts.length === 0) {
        transactionHistory.innerHTML = `
            <div class="no-sales-data">
                No transactions recorded today.<br>
                Start selling to see transaction data here.
            </div>
        `;
    } else {
        transactionHistory.innerHTML = todayReceipts.map(receipt => {
            const receiptTime = new Date(receipt.date).toLocaleTimeString('en-PH', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
            const itemCount = receipt.items.reduce((sum, item) => sum + item.quantity, 0);
            
            return `
                <div class="transaction-item">
                    <div>
                        <div>Receipt #${receipt.id.toString().padStart(4, '0')}</div>
                        <div class="transaction-time">${receiptTime} • ${itemCount} item${itemCount !== 1 ? 's' : ''}</div>
                    </div>
                    <div class="transaction-amount">₱${receipt.total.toFixed(2)}</div>
                </div>
            `;
        }).join('');
    }
    
    // Calculate product sales breakdown
    const productSales = {};
    todayReceipts.forEach(receipt => {
        receipt.items.forEach(item => {
            if (!productSales[item.name]) {
                productSales[item.name] = {
                    quantity: 0,
                    revenue: 0
                };
            }
            productSales[item.name].quantity += item.quantity;
            productSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    // Convert to array and sort by revenue
    const productSalesArray = Object.entries(productSales)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.revenue - a.revenue);
    
    // Update product sales breakdown
    const productSalesBreakdown = document.getElementById('productSalesBreakdown');
    if (productSalesArray.length === 0) {
        productSalesBreakdown.innerHTML = `
            <div class="no-sales-data">
                No product sales data available.<br>
                Product breakdown will appear here after sales.
            </div>
        `;
    } else {
        productSalesBreakdown.innerHTML = productSalesArray.map(product => `
            <div class="product-sales-item">
                <div class="product-name">${product.name}</div>
                <div class="product-qty">${product.quantity} sold</div>
                <div class="product-revenue">₱${product.revenue.toFixed(2)}</div>
            </div>
        `).join('');
    }
    
    // Show the modal
    const modal = document.getElementById('dailySalesModal');
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

// Close daily sales modal
function closeDailySalesModal() {
    const modal = document.getElementById('dailySalesModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 150);
}

// Weekly Sales Functions
function showWeeklySales() {
    toggleSidebar();
    openWeeklySalesModal();
}

// Open weekly sales modal
function openWeeklySalesModal() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // End of week (Saturday)
    
    // Load week's receipts
    const allReceipts = JSON.parse(localStorage.getItem('posReceiptsHistory') || '[]');
    const weekReceipts = allReceipts.filter(receipt => {
        const receiptDateStr = new Date(receipt.date).toDateString();
        const startOfWeekStr = startOfWeek.toDateString();
        const endOfWeekStr = endOfWeek.toDateString();
        
        // Create date objects from date strings for proper comparison
        const receiptDate = new Date(receiptDateStr);
        const weekStart = new Date(startOfWeekStr);
        const weekEnd = new Date(endOfWeekStr);
        
        return receiptDate >= weekStart && receiptDate <= weekEnd;
    });
    
    console.log('Weekly Sales Debug Info:');
    console.log('Total receipts:', allReceipts.length);
    console.log('Week range:', startOfWeek.toDateString(), 'to', endOfWeek.toDateString());
    console.log('Filtered week receipts:', weekReceipts.length);
    console.log('Week receipts:', weekReceipts);
    
    // Set the date range
    document.getElementById('weeklySalesDateRange').textContent = 
        `${startOfWeek.toLocaleDateString('en-PH')} - ${endOfWeek.toLocaleDateString('en-PH')}`;
    
    // Calculate weekly summary statistics
    const totalSales = weekReceipts.reduce((sum, receipt) => sum + receipt.total, 0);
    const totalTransactions = weekReceipts.length;
    const totalItems = weekReceipts.reduce((sum, receipt) => 
        sum + receipt.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
    const avgDailySales = totalSales / 7;
    
    // Update summary cards
    document.getElementById('weeklySalesSummary').innerHTML = `
        <div class="sales-stat-card">
            <div class="sales-stat-value">₱${totalSales.toFixed(2)}</div>
            <div class="sales-stat-label">Total Sales</div>
        </div>
        <div class="sales-stat-card">
            <div class="sales-stat-value">${totalTransactions}</div>
            <div class="sales-stat-label">Transactions</div>
        </div>
        <div class="sales-stat-card">
            <div class="sales-stat-value">${totalItems}</div>
            <div class="sales-stat-label">Items Sold</div>
        </div>
        <div class="sales-stat-card">
            <div class="sales-stat-value">₱${avgDailySales.toFixed(2)}</div>
            <div class="sales-stat-label">Avg Daily Sales</div>
        </div>
    `;
    
    // Prepare daily breakdown and chart data
    const dailyData = [];
    const chartLabels = [];
    const chartData = [];
    
    for (let i = 0; i < 7; i++) {
        const currentDay = new Date(startOfWeek);
        currentDay.setDate(startOfWeek.getDate() + i);
        
        const dayReceipts = weekReceipts.filter(receipt => 
            new Date(receipt.date).toDateString() === currentDay.toDateString()
        );
        
        const dayTotal = dayReceipts.reduce((sum, receipt) => sum + receipt.total, 0);
        const dayTransactions = dayReceipts.length;
        
        const dayName = currentDay.toLocaleDateString('en-PH', { weekday: 'short' });
        const isToday = currentDay.toDateString() === today.toDateString();
        
        dailyData.push({
            day: dayName,
            date: currentDay.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }),
            sales: dayTotal,
            transactions: dayTransactions,
            isToday: isToday
        });
        
        chartLabels.push(dayName);
        chartData.push(dayTotal);
    }
    
    // Update daily breakdown
    const dailyBreakdown = document.getElementById('dailyBreakdown');
    dailyBreakdown.innerHTML = dailyData.map(day => `
        <div class="daily-card ${day.isToday ? 'today' : ''}">
            <div class="daily-card-day">${day.day}</div>
            <div class="daily-card-date">${day.date}</div>
            <div class="daily-card-sales">₱${day.sales.toFixed(2)}</div>
            <div class="daily-card-transactions">${day.transactions} transactions</div>
        </div>
    `).join('');
    
    // Calculate top products
    const productSales = {};
    weekReceipts.forEach(receipt => {
        receipt.items.forEach(item => {
            if (productSales[item.name]) {
                productSales[item.name].quantity += item.quantity;
                productSales[item.name].revenue += item.price * item.quantity;
            } else {
                productSales[item.name] = {
                    quantity: item.quantity,
                    revenue: item.price * item.quantity
                };
            }
        });
    });
    
    const topProductsArray = Object.entries(productSales)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
    
    // Update top products
    const weeklyTopProducts = document.getElementById('weeklyTopProducts');
    if (topProductsArray.length === 0) {
        weeklyTopProducts.innerHTML = '<div class="no-weekly-data">No sales data available for this week.</div>';
    } else {
        weeklyTopProducts.innerHTML = topProductsArray.map((product, index) => `
            <div class="product-sales-item">
                <span class="product-name">${index + 1}. ${product.name}</span>
                <span class="product-qty">${product.quantity} sold</span>
                <span class="product-revenue">₱${product.revenue.toFixed(2)}</span>
            </div>
        `).join('');
    }
    
    // Create chart
    createWeeklySalesChart(chartLabels, chartData);
    
    // Show the modal
    const modal = document.getElementById('weeklySalesModal');
    modal.style.display = 'flex';
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

// Create weekly sales chart
let weeklySalesChart = null;
function createWeeklySalesChart(labels, data) {
    const ctx = document.getElementById('weeklySalesChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (weeklySalesChart) {
        weeklySalesChart.destroy();
    }
    
    weeklySalesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Sales (₱)',
                data: data,
                borderColor: '#ff8c00',
                backgroundColor: 'rgba(255, 140, 0, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#ff8c00',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff',
                        font: {
                            size: 14
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#cccccc',
                        font: {
                            size: 12
                        },
                        callback: function(value) {
                            return '₱' + value.toFixed(0);
                        }
                    },
                    grid: {
                        color: '#4a4a4a'
                    }
                },
                x: {
                    ticks: {
                        color: '#cccccc',
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        color: '#4a4a4a'
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Close weekly sales modal
function closeWeeklySalesModal() {
    const modal = document.getElementById('weeklySalesModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
        // Destroy chart when modal is closed
        if (weeklySalesChart) {
            weeklySalesChart.destroy();
            weeklySalesChart = null;
        }
    }, 150);
}

function showReceiptsHistory() {
    toggleSidebar();
    openReceiptsHistoryModal();
}

// Open receipts history modal
function openReceiptsHistoryModal() {
    loadReceiptsHistory();
    const modal = document.getElementById('receiptsHistoryModal');
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

// Close receipts history modal
function closeReceiptsHistoryModal() {
    const modal = document.getElementById('receiptsHistoryModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 150);
}

// Load and display receipts history
function loadReceiptsHistory(filterDate = null) {
    const receipts = JSON.parse(localStorage.getItem('posReceiptsHistory') || '[]');
    const receiptsList = document.getElementById('receiptsList');
    const receiptsSummary = document.getElementById('receiptsSummary');
    
    // Filter receipts by date if specified
    let filteredReceipts = receipts;
    if (filterDate) {
        const filterDateObj = new Date(filterDate);
        filteredReceipts = receipts.filter(receipt => {
            const receiptDate = new Date(receipt.date);
            return receiptDate.toDateString() === filterDateObj.toDateString();
        });
    }
    
    // Sort receipts by date (newest first)
    filteredReceipts.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (filteredReceipts.length === 0) {
        receiptsList.innerHTML = `
            <div class="no-receipts">
                ${filterDate ? 'No receipts found for the selected date.' : 'No receipts found.<br>Start selling to build your transaction history.'}
            </div>
        `;
    } else {
        receiptsList.innerHTML = filteredReceipts.map(receipt => `
            <div class="receipt-entry">
                <div class="receipt-header-info">
                    <div>
                        <div class="receipt-id">Receipt #${receipt.id.toString().padStart(4, '0')}</div>
                        <div class="receipt-date">${new Date(receipt.date).toLocaleString('en-PH')}</div>
                    </div>
                    <div class="receipt-total">₱${receipt.total.toFixed(2)}</div>
                </div>
                
                <div class="receipt-items-preview">
                    ${receipt.items.slice(0, 3).map(item => `
                        <div class="receipt-item-preview">
                            <span>${item.name} x${item.quantity}</span>
                            <span>₱${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                    ${receipt.items.length > 3 ? `<div class="receipt-item-preview"><span>... and ${receipt.items.length - 3} more items</span></div>` : ''}
                </div>
                
                <div class="receipt-actions">
                    <button class="action-btn btn-view" onclick="viewReceiptDetails(${receipt.id})">View Details</button>
                </div>
            </div>
        `).join('');
    }
    
    // Update summary
    const totalSales = filteredReceipts.reduce((sum, receipt) => sum + receipt.total, 0);
    const totalItems = filteredReceipts.reduce((sum, receipt) => sum + receipt.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
    const avgSale = filteredReceipts.length > 0 ? totalSales / filteredReceipts.length : 0;
    
    receiptsSummary.innerHTML = `
        <div class="summary-stats">
            <div class="stat-item">
                <div class="stat-value">${filteredReceipts.length}</div>
                <div class="stat-label">Total Receipts</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">₱${totalSales.toFixed(2)}</div>
                <div class="stat-label">Total Sales</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${totalItems}</div>
                <div class="stat-label">Total Items Sold</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">₱${avgSale.toFixed(2)}</div>
                <div class="stat-label">Average Sale</div>
            </div>
        </div>
    `;
}

// Filter receipts by date
function filterReceiptsByDate() {
    const filterDate = document.getElementById('filterDate').value;
    if (filterDate) {
        loadReceiptsHistory(filterDate);
    } else {
        showAlert('Error', 'Please select a date to filter by.');
    }
}

// Clear date filter
function clearFilter() {
    document.getElementById('filterDate').value = '';
    loadReceiptsHistory();
}

// View receipt details
function viewReceiptDetails(receiptId) {
    const receipts = JSON.parse(localStorage.getItem('posReceiptsHistory') || '[]');
    const receipt = receipts.find(r => r.id === receiptId);
    
    if (!receipt) {
        showAlert('Error', 'Receipt not found.');
        return;
    }
    
    // Populate receipt details modal
    document.getElementById('receiptDetailsId').textContent = `Receipt #${receipt.id.toString().padStart(4, '0')}`;
    
    // Populate receipt info
    const receiptDate = new Date(receipt.date);
    const infoHTML = `
        <div class="receipt-info-row">
            <span class="receipt-info-label">Date & Time:</span>
            <span class="receipt-info-value">${receiptDate.toLocaleDateString('en-PH')} ${receiptDate.toLocaleTimeString('en-PH')}</span>
        </div>
        <div class="receipt-info-row">
            <span class="receipt-info-label">Receipt ID:</span>
            <span class="receipt-info-value">#${receipt.id.toString().padStart(4, '0')}</span>
        </div>
        <div class="receipt-info-row">
            <span class="receipt-info-label">Items Count:</span>
            <span class="receipt-info-value">${receipt.items.length} items</span>
        </div>
    `;
    document.getElementById('receiptDetailsInfo').innerHTML = infoHTML;
    
    // Populate items
    const itemsHTML = receipt.items.map(item => `
        <div class="receipt-item-detail">
            <div class="receipt-item-header">
                <span class="receipt-item-name">${item.name}</span>
                <span class="receipt-item-total">₱${(item.price * item.quantity).toFixed(2)}</span>
            </div>
            <div class="receipt-item-info">
                <span class="receipt-item-qty">Quantity: ${item.quantity}</span>
                <span class="receipt-item-price">Unit Price: ₱${item.price.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
    document.getElementById('receiptDetailsItems').innerHTML = itemsHTML;
    
    // Populate totals
    const totalsHTML = `
        <div class="receipt-total-row">
            <span class="receipt-total-label">Subtotal:</span>
            <span class="receipt-total-value">₱${receipt.subtotal.toFixed(2)}</span>
        </div>
        <div class="receipt-total-row">
            <span class="receipt-total-label">Grand Total:</span>
            <span class="receipt-total-value">₱${receipt.total.toFixed(2)}</span>
        </div>
    `;
    document.getElementById('receiptDetailsTotals').innerHTML = totalsHTML;
    
    // Populate payment info
    const paymentHTML = `
        <div class="receipt-info-row">
            <span class="receipt-info-label">Payment Method:</span>
            <span class="receipt-info-value">Cash</span>
        </div>
        <div class="receipt-info-row">
            <span class="receipt-info-label">Status:</span>
            <span class="receipt-status">Completed</span>
        </div>
    `;
    document.getElementById('receiptDetailsPayment').innerHTML = paymentHTML;
    
    // Show modal
    const modal = document.getElementById('receiptDetailsModal');
    modal.classList.add('show');
}

// Close receipt details modal
function closeReceiptDetailsModal() {
    const modal = document.getElementById('receiptDetailsModal');
    modal.classList.remove('show');
}

// Modified confirmPrint function to save receipts
function confirmPrint() {
    const printCustomerCopy = document.getElementById('printCustomerCopy').checked;
    const printMerchantCopy = document.getElementById('printMerchantCopy').checked;
    const openCashDrawer = document.getElementById('openCashDrawer').checked;

    // Close the print modal first
    closePrintModal();

    // Generate receipt data
    generateReceipt();

    // Save receipt to history
    saveReceiptToHistory();

    // Show printing status
    showAlert('Printing', 'Sending receipt to printer...');

    // Simulate printing process
    setTimeout(() => {
        if (printCustomerCopy) {
            // Print customer copy
            window.print();
        }

        if (printMerchantCopy) {
            // Simulate merchant copy print (you could modify receipt content here)
            setTimeout(() => {
                window.print();
            }, 1000);
        }
        renderProducts(); // Refresh product grid to show updated stock levels

        if (openCashDrawer) {
            // Simulate cash drawer opening (would send command to actual cash drawer)
            console.log('Opening cash drawer...');
        }

        // Clear cart and show success message
        setTimeout(() => {
            cart = [];
            renderCart();
            updateSummary();
            
            closeAlertModal();
            showAlert('Success', 'Receipt printed successfully!\nThank you for your purchase!');
        }, 500);

    }, 1000);
}

// Save receipt to history
function saveReceiptToHistory() {
    if (cart.length === 0) return;
    
    // Update product stock first
    cart.forEach(cartItem => {
        const productIndex = products.findIndex(p => p.id === cartItem.id);
        if (productIndex !== -1) {
            const currentStock = products[productIndex].stock || 0;
            products[productIndex].stock = Math.max(0, currentStock - cartItem.quantity);
        }
    });
    saveProducts(); // Save updated stock to localStorage
    
    const receipts = JSON.parse(localStorage.getItem('posReceiptsHistory') || '[]');
    const newReceiptId = receipts.length > 0 ? Math.max(...receipts.map(r => r.id)) + 1 : 1;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal;
    
    const receipt = {
        id: newReceiptId,
        date: new Date().toISOString(),
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        subtotal: subtotal,
        total: total,
        paymentMethod: 'Cash'
    };
    
    receipts.push(receipt);
    localStorage.setItem('posReceiptsHistory', JSON.stringify(receipts));
}

function showStoreSettings() {
    toggleSidebar();
    showAlert('Store Settings', 
        `Store Name: INTONG's\nLocation: Brgy. Talisay, Sorsogon City\nCurrency: Philippine Peso (₱)\n\nThese settings are currently fixed.\nContact your developer for customization options.`);
}

// Inventory Management Functions
function showInventoryManagement() {
    toggleSidebar();
    const modal = document.getElementById('inventoryManagementModal');
    loadInventoryData();
    updateInventoryStats();
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

function closeInventoryManagementModal() {
    const modal = document.getElementById('inventoryManagementModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 150);
}

function loadInventoryData() {
    const tableBody = document.getElementById('inventoryTableBody');
    const searchTerm = document.getElementById('inventorySearch').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    if (products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="no-inventory-data">No products found. Click "Add Product" to get started.</td></tr>';
        return;
    }

    let filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                            (product.category && product.category.toLowerCase().includes(searchTerm));
        const matchesCategory = !categoryFilter || product.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    if (filteredProducts.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="no-inventory-data">No products match your search criteria.</td></tr>';
        return;
    }

    tableBody.innerHTML = filteredProducts.map((product) => {
        const stock = product.stock || 0;
        let stockClass = 'stock-high';
        let stockText = 'In Stock';
        
        if (stock === 0) {
            stockClass = 'stock-out';
            stockText = 'Out of Stock';
        } else if (stock <= 5) {
            stockClass = 'stock-low';
            stockText = 'Low Stock';
        } else if (stock <= 10) {
            stockClass = 'stock-medium';
            stockText = 'Medium';
        }
        
        return `
            <tr>
                <td class="product-image-cell">
                    ${product.image ? 
                        `<img src="${product.image}" class="product-image-small" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                            <div class="product-image-small" style="display:none;">No Img</div>` :
                        `<div class="product-image-small">No Img</div>`
                    }
                </td>
                <td class="product-name-cell">${product.name}</td>
                <td class="product-price-cell">₱${parseFloat(product.price).toFixed(2)}</td>
                <td class="product-category-cell">${product.category || 'others'}</td>
                <td class="product-stock-cell">
                    <span class="stock-indicator ${stockClass}">${stock}</span>
                    <br><small>${stockText}</small>
                </td>
                <td class="product-actions-cell">
                    <button class="inventory-action-btn btn-edit-inventory" onclick="editInventoryProduct(${product.id})">
                        Edit
                    </button>
                    <button class="inventory-action-btn btn-delete-inventory" onclick="deleteInventoryProduct(${product.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function updateInventoryStats() {
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, product) => sum + (product.price * (product.stock || 0)), 0);
    const lowStockItems = products.filter(product => (product.stock || 0) <= 10 && (product.stock || 0) > 0).length;
    const outOfStockItems = products.filter(product => (product.stock || 0) === 0).length;

    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalInventoryValue').textContent = `₱${totalValue.toFixed(2)}`;
    document.getElementById('lowStockItems').textContent = lowStockItems;
    document.getElementById('outOfStockItems').textContent = outOfStockItems;
}

function filterInventory() {
    loadInventoryData();
}

function openInventoryAddModal() {
    document.getElementById('inventoryProductModalTitle').textContent = 'Add New Product';
    document.getElementById('saveInventoryProductBtn').textContent = 'Add Product';
    document.getElementById('inventoryProductForm').reset();
    document.getElementById('editingInventoryProductId').value = '';
    const modal = document.getElementById('inventoryProductModal');
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

function closeInventoryProductModal() {
    const modal = document.getElementById('inventoryProductModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 150);
}

function saveInventoryProduct(event) {
    event.preventDefault();
    
    const form = event.target;
    const editingId = document.getElementById('editingInventoryProductId').value;
    
    const productData = {
        name: form.productName.value.trim(),
        price: parseFloat(form.productPrice.value),
        category: form.productCategory.value,
        stock: parseInt(form.productStock.value) || 0,
        image: null // Can be extended to handle images
    };

    // Validate required fields
    if (!productData.name || !productData.price) {
        showAlert('Error', 'Please fill in all required fields.');
        return;
    }

    if (editingId === '') {
        // Adding new product
        // Check if product name already exists
        if (products.some(product => product.name.toLowerCase() === productData.name.toLowerCase())) {
            showAlert('Error', 'A product with this name already exists.');
            return;
        }
        
        productData.id = nextProductId++;
        products.push(productData);
        showAlert('Success', `Product "${productData.name}" has been added successfully!`);
    } else {
        // Editing existing product
        const productIndex = products.findIndex(p => p.id == editingId);
        if (productIndex !== -1) {
            // Check if name conflicts with other products (excluding current one)
            if (products.some((product, i) => i !== productIndex && product.name.toLowerCase() === productData.name.toLowerCase())) {
                showAlert('Error', 'A product with this name already exists.');
                return;
            }
            
            // Keep the existing ID and image
            productData.id = products[productIndex].id;
            productData.image = products[productIndex].image;
            products[productIndex] = productData;
            showAlert('Success', `Product "${productData.name}" has been updated successfully!`);
        }
    }

    saveProducts();
    loadInventoryData();
    updateInventoryStats();
    closeInventoryProductModal();
    renderProducts(); // Refresh product grid in main POS
}

function editInventoryProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('inventoryProductModalTitle').textContent = 'Edit Product';
    document.getElementById('saveInventoryProductBtn').textContent = 'Update Product';
    
    document.getElementById('inventoryProductName').value = product.name;
    document.getElementById('inventoryProductPrice').value = product.price;
    document.getElementById('inventoryProductCategory').value = product.category || 'others';
    document.getElementById('inventoryProductStock').value = product.stock || 0;
    document.getElementById('editingInventoryProductId').value = product.id;
    
    const modal = document.getElementById('inventoryProductModal');
    modal.style.display = 'flex';
    // Use requestAnimationFrame to ensure proper rendering
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

function deleteInventoryProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    showConfirm('Delete Product', 
        `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
        (confirmed) => {
            if (confirmed) {
                const productIndex = products.findIndex(p => p.id === productId);
                products.splice(productIndex, 1);
                saveProducts();
                loadInventoryData();
                updateInventoryStats();
                renderProducts(); // Refresh product grid in main POS
                removeFromCart(productId); // Remove from cart if present
                showAlert('Success', `Product "${product.name}" has been deleted successfully!`);
            }
        }
    );
}

function clearAllData() {
    toggleSidebar();
    showConfirm('Clear All Data', 
        'Are you sure you want to clear ALL data?\n\nThis will remove:\n• All products\n• All receipts history\n• All transaction data\n\nThis action cannot be undone!', 
        (confirmed) => {
            if (confirmed) {
                showConfirm('Final Warning', 
                    'This is your FINAL WARNING!\n\nYou are about to permanently delete ALL your POS data.\n\nAre you absolutely sure?', 
                    (finalConfirmed) => {
                        if (finalConfirmed) {
                            // Clear all data
                            products = [];
                            cart = [];
                            nextProductId = 1;
                            localStorage.removeItem('posProducts');
                            localStorage.removeItem('posReceiptsHistory');
                            
                            // Re-render everything
                            renderProducts();
                            renderCart();
                            updateSummary();
                            
                            showAlert('Data Cleared', 'All data has been permanently deleted.\n\nYour POS system has been reset to initial state.');
                        }
                    });
            }
        });
}

// Initialize the app when page loads
document.addEventListener('DOMContentLoaded', init);