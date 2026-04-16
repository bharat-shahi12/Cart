const products = [
  {
    id: "PRD-001",
    name: "Sony WH-1000XM5",
    category: "Electronics",
    price: 348.00,
    stock: 45,
    status: "Active",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-002",
    name: "Keychron Q1 Pro",
    category: "Accessories",
    price: 199.00,
    stock: 12,
    status: "Active",
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-003",
    name: "Apple MacBook Air M2",
    category: "Computers",
    price: 1199.00,
    stock: 0,
    status: "Out of Stock",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-004",
    name: "Logitech MX Master 3S",
    category: "Accessories",
    price: 99.99,
    stock: 89,
    status: "Active",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-005",
    name: "Samsung 49\" Odyssey G9",
    category: "Electronics",
    price: 1299.99,
    stock: 5,
    status: "Active",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-006",
    name: "Handmade Ceramic Mug",
    category: "Handmade",
    price: 24.50,
    stock: 15,
    status: "Active",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-007",
    name: "Minimalist Table Lamp",
    category: "House",
    price: 75.00,
    stock: 22,
    status: "Active",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-008",
    name: "Woven Wall Hanging",
    category: "Handmade",
    price: 110.00,
    stock: 3,
    status: "Active",
    image: "https://images.unsplash.com/photo-1522758971460-1d8975a5e39d?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-009",
    name: "Smart Thermostat",
    category: "Electronics",
    price: 249.99,
    stock: 34,
    status: "Active",
    image: "https://images.unsplash.com/photo-1596464716127-ec1396a84d08?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-010",
    name: "Oak Coffee Table",
    category: "House",
    price: 399.00,
    stock: 0,
    status: "Out of Stock",
    image: "https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-011",
    name: "Ergonomic Office Chair",
    category: "House",
    price: 289.00,
    stock: 18,
    status: "Active",
    image: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=100&q=80"
  },
  {
    id: "PRD-012",
    name: "Hand-poured Soy Candle",
    category: "Handmade",
    price: 18.00,
    stock: 50,
    status: "Active",
    image: "https://images.unsplash.com/photo-1603006905393-2ce16dcdc04c?auto=format&fit=crop&w=100&q=80"
  }
];

// Calculate basic metrics from data
const dashboardMetrics = {
  totalProducts: products.length,
  totalValue: products.reduce((acc, curr) => acc + (curr.price * curr.stock), 0),
  activeItems: products.filter(p => p.status === 'Active').length,
  outOfStock: products.filter(p => p.status === 'Out of Stock').length
};

export { products, dashboardMetrics };
