/* script.js - carrinho simples e envio para WhatsApp */
document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'nanda_cart_v1';
  const phone = '5521995258560'; // +55 21 99525-8560
  let cart = loadCart();

  // elements
  const openCartBtn = document.getElementById('open-cart');
  const closeCartBtn = document.getElementById('close-cart');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartItemsList = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout');
  const cartCount = document.getElementById('cart-count');

  // delegation for add-to-cart
  document.body.addEventListener('click', (e) => {
    if (e.target.matches('.add-to-cart')) {
      const btn = e.target;
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      addToCart({ name, price });
      openCart();
      renderCart();
    }
  });

  openCartBtn.addEventListener('click', () => {
    openCart();
  });
  closeCartBtn.addEventListener('click', () => {
    closeCart();
  });

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Seu carrinho está vazio.');
      return;
    }
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    let text = 'Olá! Gostaria de finalizar meu pedido:%0A%0A';
    cart.forEach(i => {
      text += `• ${i.name} x${i.qty} — R$ ${ (i.price * i.qty).toFixed(2) }%0A`;
    });
    text += `%0ATotal: R$ ${total.toFixed(2)}`;
    const url = `https://wa.me/${phone}?text=${text}`;
    window.open(url, '_blank');
  });

  function addToCart(item) {
    const existing = cart.find(i => i.name === item.name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name: item.name, price: item.price, qty: 1 });
    }
    saveCart();
    updateCount();
  }

  // render
  function renderCart() {
    cartItemsList.innerHTML = '';
    if (cart.length === 0) {
      cartItemsList.innerHTML = '<p style="color:#666">Seu carrinho está vazio.</p>';
      cartTotalEl.textContent = 'R$ 0,00';
      return;
    }

    cart.forEach((it, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div>
          <strong style="display:block">${it.name}</strong>
          <small style="color:#666">R$ ${it.price.toFixed(2)} x ${it.qty}</small>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="small" data-action="dec" data-index="${idx}">−</button>
          <button class="small" data-action="inc" data-index="${idx}">+</button>
          <button class="small remove" data-action="remove" data-index="${idx}">Remover</button>
        </div>
      `;
      cartItemsList.appendChild(li);
    });

    // attach listeners for inc/dec/remove (delegation)
    cartItemsList.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = btn.dataset.action;
        const i = Number(btn.dataset.index);
        if (action === 'inc') { cart[i].qty += 1; }
        if (action === 'dec') { cart[i].qty = Math.max(1, cart[i].qty - 1); }
        if (action === 'remove') { cart.splice(i, 1); }
        saveCart();
        renderCart();
        updateCount();
      });
    });

    const total = cart.reduce((s, it) => s + it.price * it.qty, 0);
    cartTotalEl.textContent = `R$ ${total.toFixed(2)}`;
  }

  function updateCount() {
    const count = cart.reduce((s, it) => s + it.qty, 0);
    cartCount.textContent = count;
  }

  function openCart() {
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    renderCart();
  }
  function closeCart() {
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) { /* ignore */ }
  }
  function loadCart() {
    try {
      const v = localStorage.getItem(CART_KEY);
      return v ? JSON.parse(v) : [];
    } catch (e) { return []; }
  }

  // initial render
  updateCount();
  renderCart();
});