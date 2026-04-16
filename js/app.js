let globaProducts = [];
let currentFilterCategory = 'All';
let currentSearchTerm = '';
let currentSort = 'none'; // 'none', 'asc', 'desc'
let cartItems = [];

document.addEventListener('DOMContentLoaded', () => {
  renderMetrics(); // Render empty metrics initially
  initializeNavigation();
  initializeFilters();
  initializeTableInteractions();
  initializeAddProduct();
  
  // Dismiss error listener
  document.getElementById('dismissErrorBtn').addEventListener('click', () => {
    document.getElementById('errorContainer').classList.add('d-none');
  });
  
  // Load data immediately
  loadData();
});

async function loadData() {
  const tbody = document.getElementById('productsTableBody');
  // Show loader while fetching data
  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <div class="mt-2 text-muted">Fetching products...</div>
      </td>
    </tr>
  `;

  // Handle API failure using try-catch
  try {
    globaProducts = await fetchProductsMock();
    updateTable();
  } catch (err) {
    // Fallback UI message
    showError(err.message);
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger fw-bold">Failed to load products. Service is currently unavailable.</td></tr>`;
  }
}

async function fetchProductsMock() {
  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      try {
        const { products } = await import('./data.js');
        // Simulation of a successful fetch based on existing data.
        // We could Randomly reject here to show error handling perfectly:
        // if (Math.random() < 0.1) throw new Error("Network Timeout");
        resolve(products);
      } catch (err) {
        reject(new Error("Failed to load products from server."));
      }
    }, 800);
  });
}

function showError(msg) {
  const container = document.getElementById('errorContainer');
  const msgEl = document.getElementById('errorMessage');
  msgEl.textContent = msg;
  container.classList.remove('d-none');
}

function initializeNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.dashboard-container');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      if (item.getAttribute('href') === '#') {
        e.preventDefault();
      }
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      const targetId = item.getAttribute('data-section');
      if (targetId) {
        sections.forEach(sec => {
          if (sec.id === targetId) {
            sec.classList.remove('d-none');
          } else {
            sec.classList.add('d-none');
          }
        });
      }
      
      // Auto-collapse mobile offcanvas on click
      const offcanvasElement = document.getElementById('sidebarMenu');
      if (offcanvasElement) {
        const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvasElement);
        if (bsOffcanvas) bsOffcanvas.hide();
      }
    });
  });
}

function initializeFilters() {
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');

  searchInput.addEventListener('input', (e) => {
    currentSearchTerm = e.target.value.toLowerCase();
    updateTable();
  });

  categoryFilter.addEventListener('change', (e) => {
    currentFilterCategory = e.target.value;
    updateTable();
  });
}

function initializeTableInteractions() {
  const priceHeader = document.getElementById('priceHeader');
  const sortSelect = document.getElementById('sortSelect');

  priceHeader.addEventListener('click', () => {
    if (currentSort === 'none' || currentSort === 'desc') {
      currentSort = 'asc';
    } else {
      currentSort = 'desc';
    }
    if (sortSelect) sortSelect.value = currentSort;
    updateSortIcon();
    updateTable();
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      updateSortIcon();
      updateTable();
    });
  }
}

function updateSortIcon() {
  const icon = document.getElementById('sortPriceIcon');
  icon.className = 'ms-1 bi';
  if (currentSort === 'asc') icon.classList.add('bi-sort-numeric-down');
  else if (currentSort === 'desc') icon.classList.add('bi-sort-numeric-up-alt', 'text-primary');
  else icon.classList.add('bi-arrow-down-up', 'text-muted');
  
  if(currentSort !== 'none') icon.classList.add('text-primary');
}

// Reusable pipeline functions for manipulating product datasets
function filterByCategory(items, category) {
  if (category === 'All') return items;
  return items.filter(p => p.category === category);
}

function searchProducts(items, term) {
  if (!term) return items;
  const lowerTerm = term.toLowerCase();
  return items.filter(p => 
    p.name.toLowerCase().includes(lowerTerm) || 
    p.category.toLowerCase().includes(lowerTerm) ||
    p.id.toLowerCase().includes(lowerTerm)
  );
}

function sortProducts(items, sortType) {
  if (sortType === 'none') return items;
  const sorted = [...items]; // Avoid mutating original array
  if (sortType === 'asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortType === 'desc') {
    sorted.sort((a, b) => b.price - a.price);
  }
  return sorted;
}

function updateTable() {
  // Apply the separated reusable functions to process the current data state
  let processed = searchProducts(globaProducts, currentSearchTerm);
  processed = filterByCategory(processed, currentFilterCategory);
  processed = sortProducts(processed, currentSort);

  renderProducts(processed);
}

function renderMetrics() {
  const totalVal = globaProducts.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);
  const activeItems = globaProducts.filter(p => p.status === 'Active').length;
  const outOfStock = globaProducts.filter(p => p.status === 'Out of Stock').length;

  document.getElementById('totalProducts').textContent = globaProducts.length;
  document.getElementById('totalValue').textContent = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalVal);
  document.getElementById('activeItems').textContent = activeItems;
  document.getElementById('outOfStock').textContent = outOfStock;
}

function renderProducts(productsData) {
  const tbody = document.getElementById('productsTableBody');
  tbody.innerHTML = '';

  if (productsData.length === 0) {
    if (globaProducts.length !== 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No products match your filters.</td></tr>`;
    }
    return;
  }

  productsData.forEach(product => {
    const tr = document.createElement('tr');
    tr.style.cursor = 'pointer'; 
    
    tr.addEventListener('click', (e) => {
      // Ignore clicks on buttons/icons
      if (!e.target.closest('button')) {
        viewProductDetails(product);
      }
    });

    const statusClass = product.status === 'Active' ? 'status-active' : 'status-out';
    
    tr.innerHTML = `
      <td>
        <div class="product-cell">
          <img src="${product.image}" alt="${product.name}" class="product-img">
          <div class="product-info text-start">
            <span class="product-name">${product.name}</span>
            <span class="product-category">${product.category}</span>
          </div>
        </div>
      </td>
      <td class="d-none d-md-table-cell"><span class="text-muted">${product.id}</span></td>
      <td>${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)}</td>
      <td>${product.stock}</td>
      <td class="d-none d-sm-table-cell"><span class="status-badge ${statusClass}">${product.status}</span></td>
      <td>
        <button class="btn btn-sm btn-outline-primary mb-1 shadow-sm me-1 add-to-cart-btn" title="Add to Cart">
          <i class="bi bi-cart-plus"></i><span class="d-none d-lg-inline ms-1">Add</span>
        </button>
      </td>
    `;
    tbody.appendChild(tr);

    // Bind explicit click directly bypassing global scoped IDs
    const btn = tr.querySelector('.add-to-cart-btn');
    if (btn) {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        window.addToCart(product);
      });
    }
  });
  
  renderMetrics();
}

function viewProductDetails(product) {
  const modalBody = document.getElementById('productModalBody');
  const statusClass = product.status === 'Active' ? 'text-success' : 'text-danger';
  
  modalBody.innerHTML = `
    <img src="${product.image}" alt="${product.name}" class="img-fluid rounded mb-3 shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;">
    <h4 class="mb-1 fw-bold">${product.name}</h4>
    <p class="text-muted mb-3">${product.category} &bull; ID: ${product.id}</p>
    <div class="d-flex justify-content-around mb-3 bg-light p-3 rounded text-dark">
      <div>
        <div class="text-muted" style="font-size: 0.8rem;">Price</div>
        <div class="fs-4 fw-bold">${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)}</div>
      </div>
      <div>
        <div class="text-muted" style="font-size: 0.8rem;">Stock</div>
        <div class="fs-4 fw-bold ${statusClass}">${product.stock} units</div>
      </div>
    </div>
    <button class="btn btn-primary w-100 py-2" id="modalAddToCartBtn"><i class="bi bi-cart-plus"></i> Add to Cart</button>
  `;
  
  const modalElement = document.getElementById('productModal');
  const modal = new bootstrap.Modal(modalElement);
  
  document.getElementById('modalAddToCartBtn').addEventListener('click', () => {
    window.addToCart(product);
  });

  modal.show();
}

// Global cart function
window.addToCart = function(product) {
  if (!product) return;

  const existing = cartItems.find(i => i.id === product.id);
  if (existing) {
    existing.quantity++;
  } else {
    cartItems.push({ ...product, quantity: 1 });
  }

  updateCartUI();
};

function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  const totalCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);
  badge.textContent = totalCount;
  
  badge.style.transition = 'transform 0.2s ease-out';
  badge.style.transform = 'scale(1.5)';
  setTimeout(() => badge.style.transform = 'scale(1)', 200);

  // Update Dropdown HTML
  const list = document.getElementById('cartItemsList');
  if (!list) return;

  if (cartItems.length === 0) {
    list.innerHTML = `<li class="dropdown-item text-muted text-center py-3">Cart is empty</li>`;
  } else {
    list.innerHTML = '';
    let totalVal = 0;
    cartItems.forEach(item => {
      totalVal += item.price * item.quantity;
      list.innerHTML += `
        <li class="dropdown-item d-flex justify-content-between align-items-center py-2 border-bottom border-secondary">
          <div class="d-flex flex-column text-truncate text-white" style="max-width: 170px;">
            <span class="fs-6 fw-semibold text-truncate">${item.name}</span>
            <small class="text-info">${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price)}</small>
          </div>
          <span class="badge bg-primary rounded-pill px-3 py-2">x${item.quantity}</span>
        </li>
      `;
    });
    
    document.getElementById('cartTotalValue').textContent = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalVal);
  }
}

function initializeAddProduct() {
  const form = document.getElementById('addProductForm');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('addName').value;
    const category = document.getElementById('addCategory').value;
    const price = parseFloat(document.getElementById('addPrice').value);
    const stock = parseInt(document.getElementById('addStock').value, 10);
    
    const newProduct = {
      id: "PRD-" + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
      name: name,
      category: category,
      price: price,
      stock: stock,
      status: stock > 0 ? "Active" : "Out of Stock",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=100&q=80" 
    };
    
    globaProducts.unshift(newProduct);
    updateTable();
    
    // Close modal
    const modalEl = document.getElementById('addProductModal');
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) {
      modalInstance.hide();
    }
    form.reset();
  });
}
