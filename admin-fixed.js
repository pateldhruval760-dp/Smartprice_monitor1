// Admin Dashboard JavaScript - FIXED VERSION

let currentAdmin = null;

document.addEventListener('DOMContentLoaded', function () {
    console.log('Admin dashboard loading...');

    // Check admin authentication
    checkAdminAuth();

    if (currentAdmin) {
        console.log('Admin authenticated, initializing dashboard...');
        initializeAdminDashboard();
        setupAdminEventListeners();
        loadDashboardData();
    } else {
        console.log('Admin not authenticated, redirecting...');
    }
});

function checkAdminAuth() {
    const savedAdmin = localStorage.getItem('currentAdmin');
    if (!savedAdmin) {
        console.log('No admin session found');
        window.location.href = 'admin-login.html';
        return;
    }

    currentAdmin = JSON.parse(savedAdmin);
    console.log('Admin authenticated:', currentAdmin);
}

function initializeAdminDashboard() {
    console.log('Initializing admin dashboard...');
    // Show dashboard section by default
    showSection('dashboard');
}

function setupAdminEventListeners() {
    console.log('Setting up admin event listeners...');

    // Sidebar navigation
    const menuItems = document.querySelectorAll('.menu-item');
    console.log('Found', menuItems.length, 'menu items');

    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            console.log('Navigating to section:', section);
            showSection(section);

            // Update active menu item
            document.querySelectorAll('.menu-item').forEach(mi => mi.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Admin logout
    const logoutBtn = document.getElementById('adminLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('currentAdmin');
                window.location.href = 'admin-login.html';
            }
        });
    }

    // Add product button
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', openAddProductModal);
    }

    // Modal close buttons
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Add product form
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }

    // Stat cards navigation
    const totalProductsEl = document.getElementById('totalProducts');
    if (totalProductsEl) {
        const card = totalProductsEl.closest('.stat-card');
        if (card) {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                const productsLink = document.querySelector('.menu-item[data-section="products"]');
                if (productsLink) productsLink.click();
            });
        }
    }

    const totalCategoriesEl = document.getElementById('totalCategories');
    if (totalCategoriesEl) {
        const card = totalCategoriesEl.closest('.stat-card');
        if (card) {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                const categoriesLink = document.querySelector('.menu-item[data-section="categories"]');
                if (categoriesLink) categoriesLink.click();
            });
        }
    }

    const totalUsersEl = document.getElementById('totalUsers');
    if (totalUsersEl) {
        const card = totalUsersEl.closest('.stat-card');
        if (card) {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                showNotification('User management coming soon!', 'info');
            });
        }
    }

    const totalOrdersEl = document.getElementById('totalOrders');
    if (totalOrdersEl) {
        const card = totalOrdersEl.closest('.stat-card');
        if (card) {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                showNotification('Order management coming soon!', 'info');
            });
        }
    }

    console.log('Admin event listeners setup complete');
}

function showSection(sectionName) {
    console.log('Showing section:', sectionName);

    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
        console.log('Section activated:', sectionName);
    } else {
        console.error('Section not found:', `${sectionName}-section`);
    }

    // Load section-specific data
    switch (sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'products':
            loadProductsData();
            break;
        case 'categories':
            loadCategoriesData();
            break;
        case 'platforms':
            loadPlatformsData();
            break;
        case 'feedback':
            loadFeedbackData();
            break;
    }
}

function loadDashboardData() {
    console.log('Loading dashboard data...');

    // Check if data is available
    if (typeof products === 'undefined' || typeof users === 'undefined' || typeof categories === 'undefined') {
        console.error('Required data not loaded');
        return;
    }

    // Update stats
    const totalProductsEl = document.getElementById('totalProducts');
    const totalUsersEl = document.getElementById('totalUsers');
    const totalCategoriesEl = document.getElementById('totalCategories');
    const totalOrdersEl = document.getElementById('totalOrders');

    if (totalProductsEl) totalProductsEl.textContent = products.length;
    if (totalUsersEl) totalUsersEl.textContent = users.length;
    if (totalCategoriesEl) totalCategoriesEl.textContent = categories.length;

    // Calculate total orders
    const totalOrders = users.reduce((sum, user) => sum + (user.orders ? user.orders.length : 0), 0);
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;

    console.log('Dashboard stats updated:', {
        products: products.length,
        users: users.length,
        categories: categories.length,
        orders: totalOrders
    });

    // Load trending products
    loadTrendingProductsList();

    // Load most searched items
    loadMostSearchedList();
}

function loadTrendingProductsList() {
    console.log('Loading trending products list...');

    const trendingList = document.getElementById('trendingProductsList');
    if (!trendingList) {
        console.error('Trending products list element not found');
        return;
    }

    const trendingProducts = products.filter(p => p.trending).slice(0, 5);
    console.log('Found', trendingProducts.length, 'trending products');

    trendingList.innerHTML = '';

    if (trendingProducts.length === 0) {
        trendingList.innerHTML = '<div class="no-data">No trending products found</div>';
        return;
    }

    trendingProducts.forEach(product => {
        const item = document.createElement('div');
        item.className = 'trending-item';

        const categoryName = categories.find(c => c.id === product.category)?.name || product.category;

        item.innerHTML = `
            <div class="trending-item-icon">${getProductImageHTML(product.image)}</div>
            <div class="trending-item-info">
                <div class="trending-item-name">${product.name}</div>
                <div class="trending-item-category">${categoryName}</div>
            </div>
        `;

        trendingList.appendChild(item);
    });
}

function loadMostSearchedList() {
    console.log('Loading most searched list...');

    const searchList = document.getElementById('mostSearchedList');
    if (!searchList) {
        console.error('Most searched list element not found');
        return;
    }

    // Mock most searched data
    const mostSearched = [
        { name: 'iPhone', count: 1250 },
        { name: 'Samsung Galaxy', count: 980 },
        { name: 'MacBook', count: 750 },
        { name: 'Nike shoes', count: 650 },
        { name: 'Headphones', count: 520 }
    ];

    searchList.innerHTML = '';

    mostSearched.forEach(item => {
        const searchItem = document.createElement('div');
        searchItem.className = 'search-item';

        searchItem.innerHTML = `
            <div class="search-item-icon">🔍</div>
            <div class="search-item-info">
                <div class="search-item-name">${item.name}</div>
                <div class="search-item-count">${item.count} searches</div>
            </div>
        `;

        searchList.appendChild(searchItem);
    });
}

function loadProductsData() {
    console.log('Loading products data...');

    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) {
        console.error('Products table body not found');
        return;
    }

    tableBody.innerHTML = '';

    if (!products || products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="no-data">No products found</td></tr>';
        return;
    }

    console.log('Displaying', products.length, 'products');

    products.forEach((product, index) => {
        const row = document.createElement('tr');

        const categoryName = categories.find(c => c.id === product.category)?.name || product.category;

        // Generate platform badges
        let platformBadges = '';
        Object.keys(product.platforms).forEach(platformId => {
            const platform = product.platforms[platformId];
            if (platform.available) {
                platformBadges += `<span class="platform-badge ${platformId}">${platformId}</span>`;
            }
        });

        row.innerHTML = `
            <td>
                <div class="product-info">
                    <div class="product-icon">${getProductImageHTML(product.image)}</div>
                    <div class="product-details">
                        <h4>${product.name}</h4>
                        <div class="product-category">${categoryName}</div>
                    </div>
                </div>
            </td>
            <td>${categoryName}</td>
            <td>
                <div class="platform-badges">${platformBadges}</div>
            </td>
            <td>
                <label class="trending-toggle">
                    <input type="checkbox" ${product.trending ? 'checked' : ''} 
                           onchange="toggleTrending(${index})">
                    <span class="toggle-slider"></span>
                </label>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-edit" onclick="editProduct(${index})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="deleteProduct(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

function loadCategoriesData() {
    console.log('Loading categories data...');

    const categoriesGrid = document.getElementById('categoriesGrid');
    if (!categoriesGrid) {
        console.error('Categories grid not found');
        return;
    }

    categoriesGrid.innerHTML = '';

    if (!categories || categories.length === 0) {
        categoriesGrid.innerHTML = '<div class="no-data">No categories found</div>';
        return;
    }

    categories.forEach((category, index) => {
        const categoryCard = document.createElement('div');
        categoryCard.className = 'category-admin-card';

        const productCount = products.filter(p => p.category === category.id).length;

        categoryCard.innerHTML = `
            <div class="category-admin-header">
                <div class="category-admin-info">
                    <div class="category-admin-icon">
                        <i class="fas fa-tag"></i>
                    </div>
                    <div class="category-admin-details">
                        <h3>${category.name}</h3>
                        <div class="category-admin-count">${productCount} products</div>
                    </div>
                </div>
                <span class="category-status active">Active</span>
            </div>
            
            <div class="category-actions">
                <button class="btn btn-sm btn-edit" onclick="editCategory(${index})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-sm btn-delete" onclick="deleteCategory(${index})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;

        categoriesGrid.appendChild(categoryCard);
    });
}

function loadPlatformsData() {
    console.log('Loading platforms data...');

    const platformsGrid = document.getElementById('platformsGrid');
    if (!platformsGrid) {
        console.error('Platforms grid not found');
        return;
    }

    platformsGrid.innerHTML = '';

    if (!platforms || platforms.length === 0) {
        platformsGrid.innerHTML = '<div class="no-data">No platforms found</div>';
        return;
    }

    platforms.forEach((platform, index) => {
        const platformCard = document.createElement('div');
        platformCard.className = 'platform-admin-card';

        // Calculate platform statistics
        let totalProducts = 0;
        let avgPrice = 0;
        let totalPrice = 0;

        products.forEach(product => {
            if (product.platforms[platform.id] && product.platforms[platform.id].available) {
                totalProducts++;
                totalPrice += product.platforms[platform.id].price;
            }
        });

        avgPrice = totalProducts > 0 ? Math.round(totalPrice / totalProducts) : 0;

        platformCard.innerHTML = `
            <div class="platform-admin-header">
                <div class="platform-admin-logo">${platform.logo}</div>
                <div class="platform-admin-info">
                    <h3>${platform.name}</h3>
                </div>
            </div>
            
            <div class="platform-admin-stats">
                <div class="platform-stat">
                    <div class="platform-stat-value">${totalProducts}</div>
                    <div class="platform-stat-label">Products</div>
                </div>
                <div class="platform-stat">
                    <div class="platform-stat-value">₹${avgPrice.toLocaleString()}</div>
                    <div class="platform-stat-label">Avg Price</div>
                </div>
            </div>
            
            <div class="platform-actions">
                <button class="btn btn-sm btn-primary" onclick="updatePlatformPrices('${platform.id}')">
                    <i class="fas fa-sync"></i> Update Prices
                </button>
                <button class="btn btn-sm btn-secondary" onclick="managePlatform('${platform.id}')">
                    <i class="fas fa-cog"></i> Manage
                </button>
            </div>
        `;

        platformsGrid.appendChild(platformCard);
    });
}

function loadFeedbackData() {
    console.log('Loading feedback data...');

    const feedbackList = document.getElementById('feedbackList');
    if (!feedbackList) {
        console.error('Feedback list not found');
        return;
    }

    feedbackList.innerHTML = '';

    if (!feedbacks || feedbacks.length === 0) {
        feedbackList.innerHTML = '<div class="no-data">No feedback found</div>';
        return;
    }

    feedbacks.forEach((feedback, index) => {
        const feedbackItem = document.createElement('div');
        feedbackItem.className = 'feedback-item';

        // Generate star rating
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<span class="star ${i <= feedback.rating ? '' : 'empty'}">★</span>`;
        }

        feedbackItem.innerHTML = `
            <div class="feedback-header">
                <div class="feedback-user">
                    <div class="feedback-avatar">${feedback.user.charAt(0)}</div>
                    <div class="feedback-user-info">
                        <h4>${feedback.user}</h4>
                        <div class="feedback-date">${new Date(feedback.date).toLocaleDateString()}</div>
                    </div>
                </div>
                <div class="feedback-rating">${stars}</div>
            </div>
            
            <div class="feedback-comment">${feedback.comment}</div>
            
            <div class="feedback-actions">
                <button class="btn btn-sm btn-primary">
                    <i class="fas fa-reply"></i> Reply
                </button>
                <button class="btn btn-sm btn-secondary">
                    <i class="fas fa-flag"></i> Flag
                </button>
                <button class="btn btn-sm btn-delete" onclick="deleteFeedback(${index})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;

        feedbackList.appendChild(feedbackItem);
    });
}

// Action Functions
function toggleTrending(productIndex) {
    console.log('Toggling trending for product:', productIndex);
    products[productIndex].trending = !products[productIndex].trending;
    showNotification(`Product trending status updated!`, 'success');
}

function editProduct(productIndex) {
    console.log('Edit product:', productIndex);
    showNotification('Edit product functionality would be implemented here', 'info');
}

function deleteProduct(productIndex) {
    if (confirm('Are you sure you want to delete this product?')) {
        const productName = products[productIndex].name;
        products.splice(productIndex, 1);
        loadProductsData();
        loadDashboardData();
        showNotification(`${productName} deleted successfully!`, 'success');
    }
}

function editCategory(categoryIndex) {
    console.log('Edit category:', categoryIndex);
    showNotification('Edit category functionality would be implemented here', 'info');
}

function deleteCategory(categoryIndex) {
    if (confirm('Are you sure you want to delete this category?')) {
        const categoryName = categories[categoryIndex].name;
        categories.splice(categoryIndex, 1);
        loadCategoriesData();
        loadDashboardData();
        showNotification(`${categoryName} category deleted successfully!`, 'success');
    }
}

function updatePlatformPrices(platformId) {
    console.log('Updating prices for platform:', platformId);
    showNotification(`Updating prices for ${platformId}...`, 'info');

    // Show loading state
    const button = event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
    button.disabled = true;

    // Simulate price update
    setTimeout(() => {
        products.forEach(product => {
            if (product.platforms[platformId]) {
                // Random price adjustment (-5% to +5%)
                const adjustment = (Math.random() - 0.5) * 0.1;
                product.platforms[platformId].price = Math.round(
                    product.platforms[platformId].price * (1 + adjustment)
                );
            }
        });

        // Restore button state
        button.innerHTML = originalText;
        button.disabled = false;

        loadPlatformsData();
        showNotification(`Prices updated for ${platformId}!`, 'success');
    }, 2000);
}

function managePlatform(platformId) {
    console.log('Managing platform:', platformId);

    const platformInfo = platforms.find(p => p.id === platformId);
    if (!platformInfo) {
        showNotification('Platform not found!', 'error');
        return;
    }

    // Calculate platform statistics
    let totalProducts = 0;
    let totalPrice = 0;
    let availableProducts = 0;

    products.forEach(product => {
        if (product.platforms[platformId]) {
            totalProducts++;
            if (product.platforms[platformId].available) {
                availableProducts++;
                totalPrice += product.platforms[platformId].price;
            }
        }
    });

    const avgPrice = availableProducts > 0 ? Math.round(totalPrice / availableProducts) : 0;

    // Show platform management modal
    showPlatformManagementModal(platformId, {
        name: platformInfo.name,
        logo: platformInfo.logo,
        totalProducts,
        availableProducts,
        avgPrice
    });
}

function showPlatformManagementModal(platformId, stats) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('platformManagementModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'platformManagementModal';
        modal.className = 'modal';
        modal.style.display = 'none';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="closePlatformModal()">&times;</span>
            <div class="modal-header">
                <h2><i class="fas fa-cog"></i> Manage ${stats.name} Platform</h2>
            </div>
            <div class="platform-management-content">
                <div class="platform-stats-detailed">
                    <div class="platform-stat-card">
                        <div class="platform-stat-icon">${stats.logo}</div>
                        <div class="platform-stat-info">
                            <h3>${stats.name}</h3>
                            <p>Platform Management</p>
                        </div>
                    </div>
                    
                    <div class="stats-row">
                        <div class="stat-item">
                            <div class="stat-value">${stats.totalProducts}</div>
                            <div class="stat-label">Total Products</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${stats.availableProducts}</div>
                            <div class="stat-label">Available Products</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">₹${stats.avgPrice.toLocaleString()}</div>
                            <div class="stat-label">Average Price</div>
                        </div>
                    </div>
                </div>
                
                <div class="platform-actions-detailed">
                    <h3>Platform Actions</h3>
                    <div class="action-buttons-grid">
                        <button class="btn btn-primary" onclick="bulkUpdatePrices('${platformId}')">
                            <i class="fas fa-sync-alt"></i> Bulk Update Prices
                        </button>
                        <button class="btn btn-secondary" onclick="togglePlatformAvailability('${platformId}')">
                            <i class="fas fa-toggle-on"></i> Toggle Availability
                        </button>
                        <button class="btn btn-info" onclick="exportPlatformData('${platformId}')">
                            <i class="fas fa-download"></i> Export Data
                        </button>
                        <button class="btn btn-warning" onclick="resetPlatformPrices('${platformId}')">
                            <i class="fas fa-undo"></i> Reset Prices
                        </button>
                    </div>
                </div>
                
                <div class="platform-products-list">
                    <h3>Products on ${stats.name}</h3>
                    <div id="platformProductsList">
                        <!-- Products will be loaded here -->
                    </div>
                </div>
            </div>
        </div>
    `;

    // Load platform products
    loadPlatformProducts(platformId);

    modal.style.display = 'block';
}

function loadPlatformProducts(platformId) {
    const productsList = document.getElementById('platformProductsList');
    if (!productsList) return;

    const platformProducts = products.filter(product =>
        product.platforms[platformId] && product.platforms[platformId].available
    );

    if (platformProducts.length === 0) {
        productsList.innerHTML = '<div class="no-data">No products available on this platform</div>';
        return;
    }

    productsList.innerHTML = '';

    platformProducts.forEach(product => {
        const platform = product.platforms[platformId];
        const productItem = document.createElement('div');
        productItem.className = 'platform-product-item';

        productItem.innerHTML = `
            <div class="product-basic-info">
                <div class="product-icon">${getProductImageHTML(product.image)}</div>
                <div class="product-details">
                    <h4>${product.name}</h4>
                    <div class="product-category">${product.category}</div>
                </div>
            </div>
            <div class="product-platform-details">
                <div class="price">₹${platform.price.toLocaleString()}</div>
                <div class="rating">⭐ ${platform.rating}</div>
                <div class="delivery">🚚 ${platform.delivery}</div>
                ${platform.discount > 0 ? `<div class="discount">${platform.discount}% off</div>` : ''}
            </div>
            <div class="product-actions">
                <button class="btn btn-sm btn-primary" onclick="editProductPrice(${product.id}, '${platformId}')">
                    <i class="fas fa-edit"></i> Edit Price
                </button>
            </div>
        `;

        productsList.appendChild(productItem);
    });
}

function closePlatformModal() {
    const modal = document.getElementById('platformManagementModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function bulkUpdatePrices(platformId) {
    showNotification(`Bulk updating prices for ${platformId}...`, 'info');

    setTimeout(() => {
        products.forEach(product => {
            if (product.platforms[platformId] && product.platforms[platformId].available) {
                // Random price adjustment (-10% to +10%)
                const adjustment = (Math.random() - 0.5) * 0.2;
                product.platforms[platformId].price = Math.round(
                    product.platforms[platformId].price * (1 + adjustment)
                );
            }
        });

        loadPlatformProducts(platformId);
        loadPlatformsData();
        showNotification(`Bulk price update completed for ${platformId}!`, 'success');
    }, 1500);
}

function togglePlatformAvailability(platformId) {
    const availableCount = products.filter(p =>
        p.platforms[platformId] && p.platforms[platformId].available
    ).length;

    const action = availableCount > 0 ? 'disable' : 'enable';

    if (confirm(`Are you sure you want to ${action} all products on ${platformId}?`)) {
        products.forEach(product => {
            if (product.platforms[platformId]) {
                product.platforms[platformId].available = action === 'enable';
            }
        });

        loadPlatformProducts(platformId);
        loadPlatformsData();
        showNotification(`All products ${action}d on ${platformId}!`, 'success');
    }
}

function exportPlatformData(platformId) {
    const platformProducts = products.filter(product =>
        product.platforms[platformId] && product.platforms[platformId].available
    );

    const exportData = platformProducts.map(product => ({
        name: product.name,
        category: product.category,
        price: product.platforms[platformId].price,
        rating: product.platforms[platformId].rating,
        delivery: product.platforms[platformId].delivery,
        discount: product.platforms[platformId].discount
    }));

    // Create downloadable JSON file
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${platformId}_products_export.json`;
    link.click();

    URL.revokeObjectURL(url);
    showNotification(`Data exported for ${platformId}!`, 'success');
}

function resetPlatformPrices(platformId) {
    if (confirm(`Are you sure you want to reset all prices on ${platformId}? This will set random baseline prices.`)) {
        products.forEach(product => {
            if (product.platforms[platformId] && product.platforms[platformId].available) {
                // Set random baseline prices based on category
                const basePrices = {
                    electronics: Math.floor(Math.random() * 50000) + 10000,
                    fashion: Math.floor(Math.random() * 5000) + 500,
                    home: Math.floor(Math.random() * 20000) + 2000,
                    sports: Math.floor(Math.random() * 10000) + 1000,
                    books: Math.floor(Math.random() * 1000) + 200,
                    beauty: Math.floor(Math.random() * 3000) + 300
                };

                product.platforms[platformId].price = basePrices[product.category] || 1000;
            }
        });

        loadPlatformProducts(platformId);
        loadPlatformsData();
        showNotification(`Prices reset for ${platformId}!`, 'success');
    }
}

function editProductPrice(productId, platformId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.platforms[platformId]) return;

    const currentPrice = product.platforms[platformId].price;
    const newPrice = prompt(`Enter new price for ${product.name} on ${platformId}:`, currentPrice);

    if (newPrice && !isNaN(newPrice) && parseFloat(newPrice) > 0) {
        product.platforms[platformId].price = parseFloat(newPrice);
        loadPlatformProducts(platformId);
        loadPlatformsData();
        showNotification(`Price updated for ${product.name}!`, 'success');
    }
}

function deleteFeedback(feedbackIndex) {
    if (confirm('Are you sure you want to delete this feedback?')) {
        feedbacks.splice(feedbackIndex, 1);
        localStorage.setItem('feedbacks', JSON.stringify(feedbacks));
        loadFeedbackData();
        showNotification('Feedback deleted successfully!', 'success');
    }
}

function openAddProductModal() {
    console.log('Opening add product modal...');

    const modal = document.getElementById('addProductModal');
    if (!modal) {
        console.error('Add product modal not found');
        return;
    }

    // Populate category dropdown
    const categorySelect = document.getElementById('productCategory');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">Select Category</option>';

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });
    }

    // Generate platform pricing inputs
    generatePlatformPricingInputs();

    modal.style.display = 'block';
}

function generatePlatformPricingInputs() {
    const platformPricing = document.getElementById('platformPricing');
    if (!platformPricing) {
        console.error('Platform pricing container not found');
        return;
    }

    platformPricing.innerHTML = '';

    platforms.forEach(platform => {
        const platformGroup = document.createElement('div');
        platformGroup.className = 'platform-price-group';

        platformGroup.innerHTML = `
            <h4>${platform.logo} ${platform.name}</h4>
            <div class="form-group">
                <label>Price (₹)</label>
                <input type="number" id="${platform.id}_price" required min="0" step="0.01">
            </div>
            <div class="form-group">
                <label>Rating (1-5)</label>
                <input type="number" id="${platform.id}_rating" required min="1" max="5" step="0.1" value="4.0">
            </div>
            <div class="form-group">
                <label>Discount (%)</label>
                <input type="number" id="${platform.id}_discount" min="0" max="100" value="0">
            </div>
            <div class="form-group">
                <label>Delivery (days)</label>
                <input type="number" id="${platform.id}_delivery" required min="1" value="2">
            </div>
            <div class="form-group">
                <label>
                    <input type="checkbox" id="${platform.id}_available" checked>
                    Available
                </label>
            </div>
        `;

        platformPricing.appendChild(platformGroup);
    });
}

function handleAddProduct(e) {
    e.preventDefault();
    console.log('Adding new product...');

    // Get basic product info
    const productName = document.getElementById('productName').value;
    const productCategory = document.getElementById('productCategory').value;
    const productDescription = document.getElementById('productDescription').value;
    const productIcon = document.getElementById('productIcon').value || '📦';

    // Get platform data
    const platformsData = {};

    platforms.forEach(platform => {
        const price = parseFloat(document.getElementById(`${platform.id}_price`).value);
        const rating = parseFloat(document.getElementById(`${platform.id}_rating`).value);
        const discount = parseInt(document.getElementById(`${platform.id}_discount`).value) || 0;
        const delivery = `${document.getElementById(`${platform.id}_delivery`).value} day${document.getElementById(`${platform.id}_delivery`).value > 1 ? 's' : ''}`;
        const available = document.getElementById(`${platform.id}_available`).checked;

        platformsData[platform.id] = {
            price,
            rating,
            discount,
            delivery,
            available
        };
    });

    // Create new product
    const newProduct = {
        id: products.length + 1,
        name: productName,
        category: productCategory,
        description: productDescription,
        image: productIcon,
        platforms: platformsData,
        trending: false
    };

    // Add to products array
    products.push(newProduct);

    console.log('Product added:', newProduct);

    // Close modal and refresh data
    closeModal('addProductModal');
    loadProductsData();
    loadDashboardData();

    showNotification(`${productName} added successfully!`, 'success');

    // Reset form
    e.target.reset();
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

function showNotification(message, type = 'info') {
    console.log('Admin notification:', message, type);

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Make functions available globally for HTML onclick events
window.toggleTrending = toggleTrending;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.editCategory = editCategory;
window.deleteCategory = deleteCategory;
window.updatePlatformPrices = updatePlatformPrices;
window.managePlatform = managePlatform;
window.deleteFeedback = deleteFeedback;
window.closeModal = closeModal;
window.closePlatformModal = closePlatformModal;
window.bulkUpdatePrices = bulkUpdatePrices;
window.togglePlatformAvailability = togglePlatformAvailability;
window.exportPlatformData = exportPlatformData;
window.resetPlatformPrices = resetPlatformPrices;
window.editProductPrice = editProductPrice;

console.log('Admin dashboard JavaScript loaded successfully');