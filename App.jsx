import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API = "http://localhost:3000/api";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");
  const [order, setOrder] = useState(null);

  // Mengambil data produk dari backend
  useEffect(() => {
    axios.get(`${API}/products`)
      .then((response) => {
        setProducts(response.data);
      })
      .catch((error) => {
        console.error("Gagal mengambil produk:", error);
      });
  }, []);

  // Menambahkan produk ke keranjang
  function addToCart(product) {
    const found = cart.find(
      (item) => item.id === product.id
    );

    if (product.stock <= 0) {
      alert("Stok produk habis!");
      return;
    }

    if (found) {
      if (found.quantity >= product.stock) {
        alert("Stok produk tidak mencukupi!");
        return;
      }

      setCart(cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  }

  // Mengubah jumlah barang
  function updateQuantity(id, amount) {
    setCart(cart.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: Math.min(
              item.stock,
              item.quantity + amount
            )
          }
        : item
    ).filter((item) => item.quantity > 0));
  }

  // Menghitung total belanja
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  // Checkout
  function checkout() {
    if (!customer.trim()) {
      alert("Nama pelanggan wajib diisi!");
      return;
    }

    if (cart.length === 0) {
      alert("Keranjang belanja kosong!");
      return;
    }

    const items = cart.map((item) => ({
      productId: item.id,
      quantity: item.quantity
    }));

    axios.post(`${API}/orders`, {
      customer: customer,
      items: items
    })
      .then((response) => {
        setOrder(response.data);
        setCart([]);
        setCustomer("");

        alert("Pesanan berhasil dibuat!");
      })
      .catch((error) => {
        console.error("Gagal membuat order:", error);
        alert("Gagal membuat pesanan!");
      });
  }

  return (
    <div className="container">

      {/* HEADER */}
      <header>
        <h1>yofiStore</h1>
        <p>Toko perlengkapan sekolah</p>
      </header>

      {/* DAFTAR PRODUK */}
      <h2>Daftar Produk</h2>

      <div className="products">
        {products.map((product) => (
          <div key={product.id} className="card">

            <h3>{product.name}</h3>

            <p>
              Rp {Number(product.price).toLocaleString("id-ID")}
            </p>

            <p>Stok: {product.stock}</p>

            <button
              onClick={() => addToCart(product)}
              disabled={product.stock <= 0}
            >
              + Keranjang
            </button>

          </div>
        ))}
      </div>

      {/* KERANJANG */}
      <h2>Keranjang Belanja</h2>

      {cart.length === 0 ? (
        <p>Keranjang masih kosong</p>
      ) : (
        <ul>
          {cart.map((item) => (
            <li key={item.id}>

              {item.name}

              <button
                onClick={() => updateQuantity(item.id, -1)}
              >
                -
              </button>

              {item.quantity}

              <button
                onClick={() => updateQuantity(item.id, 1)}
                disabled={item.quantity >= item.stock}
              >
                +
              </button>

              = Rp {
                (Number(item.price) * item.quantity)
                  .toLocaleString("id-ID")
              }

            </li>
          ))}
        </ul>
      )}

      {/* TOTAL */}
      <h3>
        Total: Rp {total.toLocaleString("id-ID")}
      </h3>

      {/* CHECKOUT */}
      <h2>Checkout</h2>

      <input
        type="text"
        placeholder="Nama pelanggan"
        value={customer}
        onChange={(e) => setCustomer(e.target.value)}
      />

      <br /><br />

      <button
        onClick={checkout}
        disabled={cart.length === 0}
      >
        Buat Pesanan
      </button>

      {/* INFORMASI ORDER */}
      {order && (
        <div className="order">

          <h2>Order Berhasil!</h2>

          <p>Nama: {order.customer}</p>

          <p>
            Total: Rp {
              Number(order.total).toLocaleString("id-ID")
            }
          </p>

          <p>ID Order: {order.id}</p>

        </div>
      )}

    </div>
  );
}

export default App;