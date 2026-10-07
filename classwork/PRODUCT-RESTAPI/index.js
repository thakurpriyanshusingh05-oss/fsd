const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const productsFile = path.join(__dirname, "product.json");

const readProducts = () => JSON.parse(fs.readFileSync(productsFile, "utf-8"));
const writeProducts = (products) => {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
};

app.use(cors());
app.use(express.json());

app.get("/app.css", (req, res) => {
  res.sendFile(path.join(__dirname, "app.css"));
});

app.get("/", (req, res) => {
  const products = readProducts();
  const rows = products
    .map(
      (product) => `
        <tr>
          <td>${product.id}</td>
          <td>${product.name}</td>
          <td>₹${product.price}</td>
          <td>${product.category}</td>
          <td><button onclick="removeProduct(${product.id})">Remove</button></td>
        </tr>`
    )
    .join("");

  res.send(`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Product Management System</title>
        <link rel="stylesheet" href="/app.css">
      </head>
      <body><main class="page">
        <h1>Product Management System</h1>
        <p>API is running. Showing ${products.length} products.</p>
        <p><a href="/api/products">Open the JSON API output</a></p>
        <form id="product-form">
          <input name="name" placeholder="Product name" required>
          <input name="price" type="number" min="0" step="0.01" placeholder="Price" required>
          <input name="category" placeholder="Category" required>
          <button type="submit">Add Product</button>
        </form>
        <p id="status"></p>
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Category</th><th>Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <script>
          const status = document.getElementById("status");

          document.getElementById("product-form").addEventListener("submit", async (event) => {
            event.preventDefault();
            const form = new FormData(event.target);
            const response = await fetch("/api/products", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: form.get("name"),
                price: form.get("price"),
                category: form.get("category")
              })
            });

            if (!response.ok) {
              status.textContent = "Could not add product.";
              return;
            }

            window.location.reload();
          });

          async function removeProduct(id) {
            const response = await fetch("/api/products/" + id, { method: "DELETE" });
            if (!response.ok) {
              status.textContent = "Could not remove product.";
              return;
            }

            window.location.reload();
          }
        </script>
      </main></body>
    </html>`);
});

// GET products
app.get("/api/products", (req, res) => {
  res.json(readProducts());
});

// POST product
app.post("/api/products", (req, res) => {
  const { name, price, category } = req.body;

  if (!name || price === undefined || !category) {
    return res.status(400).json({
      message: "name, price, and category are required",
    });
  }

  const products = readProducts();

  const newProduct = {
    id: products.reduce((highestId, product) => Math.max(highestId, product.id), 0) + 1,
    name,
    price: Number(price),
    category,
  };

  products.push(newProduct);

  writeProducts(products);

  res.status(201).json(newProduct);
});

// DELETE product
app.delete("/api/products/:id", (req, res) => {
  const products = readProducts();

  const id = parseInt(req.params.id);
  const remainingProducts = products.filter((product) => product.id !== id);

  if (remainingProducts.length === products.length) {
    return res.status(404).json({ message: "Product not found" });
  }

  writeProducts(remainingProducts);

  res.json({
    message: "Product deleted successfully",
  });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
