const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// "Baza de date" simulată
let products = [
  { id: 1, name: "Laptop", price: 1000 },
  { id: 2, name: "Mouse", price: 25 },
  { id: 3, name: "Keyboard", price: 50 },
  { id: 4, name: "Monitor", price: 300 },
  { id: 5, name: "Phone", price: 800 }
];

let users = [
  { id: 1, name: "Ion", email: "ion@example.com", role: "user" },
  { id: 2, name: "Maria", email: "maria@example.com", role: "user" },
  { id: 3, name: "Andrei", email: "andrei@example.com", role: "admin" },
  { id: 4, name: "Elena", email: "elena@example.com", role: "user" },
  { id: 5, name: "Dumitru", email: "dumitru@example.com", role: "admin" }
];

// Pipe: transformă numele în majuscule
function uppercasePipe(entity) {
  return { ...entity, name: entity.name.toUpperCase() };
}

// Middleware pentru roluri
function checkRole(requiredRole) {
  return (req, res, next) => {
    const role = req.headers['role'];
    if (!role) {
      return res.status(403).json({ error: "Role header required" });
    }
    if (role !== requiredRole) {
      return res.status(403).json({ error: "Forbidden: insufficient rights" });
    }
    next();
  };
}

// Nivel 5: Endpoint GET /list → listă statică (produse)
app.get('/list', (req, res) => {
  res.json(products.map(uppercasePipe));
});

// Nivel 6: Endpoint GET /details/:id
app.get('/details/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(uppercasePipe(product));
});

// Nivel 7: Modularizare (products, users)

// Products
app.get('/products', (req, res) => {
  res.json(products.map(uppercasePipe));
});

// Users
app.get('/users', (req, res) => {
  res.json(users.map(uppercasePipe));
});

// Nivel 8: Search cu query params
app.get('/search', (req, res) => {
  const { name, minPrice, maxPrice } = req.query;
  let result = products;

  if (name) {
    result = result.filter(p =>
      p.name.toLowerCase().includes(name.toLowerCase())
    );
  }
  if (minPrice) {
    result = result.filter(p => p.price >= parseFloat(minPrice));
  }
  if (maxPrice) {
    result = result.filter(p => p.price <= parseFloat(maxPrice));
  }

  if (!result.length) {
    return res.status(404).json({ error: "No products found" });
  }

  res.json(result.map(uppercasePipe));
});

// Nivel 9: Separare Admin/Public
app.get('/public/list', (req, res) => {
  res.json(products.map(uppercasePipe));
});

app.put('/admin/edit/:id', checkRole("admin"), (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price } = req.body;
  const product = products.find(p => p.id === id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  if (name) product.name = name;
  if (price) product.price = price;

  res.json(uppercasePipe(product));
});

// Nivel 10: Middleware pentru roluri
app.get('/admin/reports', checkRole("admin"), (req, res) => {
  res.json({
    report: "Raport secret de vânzări",
    totalProducts: products.length,
    totalUsers: users.length
  });
});

app.get('/user/dashboard', checkRole("user"), (req, res) => {
  res.json({
    message: "Bun venit în dashboard-ul userului!"
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error handler:", err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
