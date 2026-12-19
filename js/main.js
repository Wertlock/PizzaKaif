(() => {
  "use strict";

  const pizzas = [
    {id: 1, name: "Пепперони", category: "Острая", price: 590, size: "30 см", ingredients: "Пепперони, моцарелла, томатный соус", emoji: "🍕", popular: 10, badge: "Хит"},
    {id: 2, name: "Маргарита", category: "Вегетарианская", price: 450, size: "30 см", ingredients: "Моцарелла, томаты, базилик, томатный соус", emoji: "🍅", popular: 9},
    {id: 3, name: "Четыре сыра", category: "Классическая", price: 650, size: "30 см", ingredients: "Моцарелла, дорблю, пармезан, чеддер", emoji: "🧀", popular: 8},
    {id: 4, name: "Мясная", category: "Мясная", price: 720, size: "30 см", ingredients: "Ветчина, бекон, пепперони, моцарелла", emoji: "🥓", popular: 7},
    {id: 5, name: "Гавайская", category: "Классическая", price: 610, size: "30 см", ingredients: "Курица, ананас, моцарелла, сливочный соус", emoji: "🍍", popular: 6},
    {id: 6, name: "Острая мексиканская", category: "Острая", price: 690, size: "30 см", ingredients: "Пепперони, халапеньо, перец, сыр", emoji: "🌶️", popular: 5},
    {id: 7, name: "Овощная", category: "Вегетарианская", price: 520, size: "30 см", ingredients: "Томаты, сладкий перец, маслины, моцарелла", emoji: "🥬", popular: 4},
    {id: 8, name: "Барбекю", category: "Мясная", price: 740, size: "30 см", ingredients: "Курица, бекон, красный лук, соус барбекю", emoji: "🔥", popular: 3}
  ];

  const readCart = () => {
    try { return JSON.parse(localStorage.getItem("pizzaKaifCart")) || []; }
    catch (_) { return []; }
  };
  const saveCart = cart => localStorage.setItem("pizzaKaifCart", JSON.stringify(cart));
  const money = value => `${value.toLocaleString("ru-RU")} ₽`;
  const cartCount = () => readCart().reduce((sum, item) => sum + item.quantity, 0);

  function updateHeaderCount() {
    document.querySelectorAll("#cartCount").forEach(el => el.textContent = cartCount());
  }

  function addToCart(id) {
    const cart = readCart();
    const item = cart.find(row => row.id === id);
    if (item) item.quantity += 1;
    else cart.push({id, quantity: 1});
    saveCart(cart);
    updateHeaderCount();
    showToast("Пицца добавлена в корзину");
  }

  function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("toast--visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("toast--visible"), 2200);
  }

  function pizzaCard(pizza) {
    return `<article class="pizza-card">
      <div class="pizza-card__image"><span>${pizza.emoji}</span>${pizza.badge ? `<b class="pizza-card__badge">${pizza.badge}</b>` : ""}</div>
      <div class="pizza-card__body">
        <div class="pizza-card__meta"><span>${pizza.category}</span><span>${pizza.size}</span></div>
        <h3 class="pizza-card__title">${pizza.name}</h3>
        <p class="pizza-card__description">${pizza.ingredients}</p>
        <div class="pizza-card__bottom"><strong class="pizza-card__price">${money(pizza.price)}</strong>
          <button class="btn btn--primary pizza-add" type="button" data-add="${pizza.id}">В корзину</button>
        </div>
      </div>
    </article>`;
  }

  function renderPizzas(list, target) {
    if (!target) return;
    target.innerHTML = list.map(pizzaCard).join("");
    target.querySelectorAll("[data-add]").forEach(button =>
      button.addEventListener("click", () => addToCart(Number(button.dataset.add)))
    );
  }

  function initHome() {
    const target = document.getElementById("popularPizzas");
    if (target) renderPizzas([...pizzas].sort((a,b) => b.popular-a.popular).slice(0,3), target);
  }

  function initMenu() {
    const grid = document.getElementById("pizzaGrid");
    if (!grid) return;
    const apply = () => {
      const categories = [...document.querySelectorAll(".filter-category:checked")].map(el => el.value);
      const min = Number(document.getElementById("minPrice")?.value || 0);
      const maxValue = document.getElementById("maxPrice")?.value;
      const max = maxValue === "" ? Infinity : Number(maxValue);
      const sort = document.getElementById("sortSelect")?.value || "default";
      let result = pizzas.filter(p => (!categories.length || categories.includes(p.category)) && p.price >= min && p.price <= max);
      if (sort === "price-asc") result.sort((a,b) => a.price-b.price);
      if (sort === "price-desc") result.sort((a,b) => b.price-a.price);
      if (sort === "name") result.sort((a,b) => a.name.localeCompare(b.name, "ru"));
      if (sort === "default") result.sort((a,b) => b.popular-a.popular);
      renderPizzas(result, grid);
      const empty = document.getElementById("emptyMessage");
      if (empty) empty.style.display = result.length ? "none" : "block";
    };
    document.getElementById("applyFilters")?.addEventListener("click", apply);
    document.getElementById("resetFilters")?.addEventListener("click", () => {
      document.querySelectorAll(".filter-category").forEach(el => el.checked = false);
      const min = document.getElementById("minPrice"); if (min) min.value = 0;
      const max = document.getElementById("maxPrice"); if (max) max.value = 2000;
      const sort = document.getElementById("sortSelect"); if (sort) sort.value = "default";
      apply();
    });
    document.getElementById("sortSelect")?.addEventListener("change", apply);
    apply();
  }

  function renderCart() {
    const target = document.getElementById("cartItems");
    if (!target) return;
    const cart = readCart();
    const items = cart.map(row => ({...pizzas.find(p => p.id === row.id), quantity: row.quantity})).filter(p => p.id);
    const empty = document.getElementById("emptyCart");
    const summary = document.getElementById("cartSummary");
    if (!items.length) {
      target.innerHTML = "";
      if (empty) empty.style.display = "block";
      if (summary) summary.style.display = "none";
      return;
    }
    if (empty) empty.style.display = "none";
    if (summary) summary.style.display = "block";
    target.innerHTML = items.map(p => `<article class="cart-item">
      <div class="cart-item__icon">${p.emoji}</div>
      <div class="cart-item__info"><h3>${p.name}</h3><p>${p.ingredients}</p><strong>${money(p.price)}</strong></div>
      <div class="quantity"><button type="button" data-minus="${p.id}" aria-label="Уменьшить количество">−</button><span>${p.quantity}</span><button type="button" data-plus="${p.id}" aria-label="Увеличить количество">+</button></div>
      <strong class="cart-item__sum">${money(p.price*p.quantity)}</strong>
      <button class="cart-item__remove" type="button" data-remove="${p.id}">Удалить</button>
    </article>`).join("");
    const total = items.reduce((sum,p) => sum + p.price*p.quantity, 0);
    const totalEl = document.getElementById("cartTotal");
    if (totalEl) totalEl.textContent = money(total);
    target.querySelectorAll("[data-plus]").forEach(b => b.addEventListener("click", () => changeQuantity(Number(b.dataset.plus), 1)));
    target.querySelectorAll("[data-minus]").forEach(b => b.addEventListener("click", () => changeQuantity(Number(b.dataset.minus), -1)));
    target.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
      saveCart(readCart().filter(p => p.id !== Number(b.dataset.remove))); renderCart(); updateHeaderCount();
    }));
  }

  function changeQuantity(id, delta) {
    const cart = readCart();
    const item = cart.find(p => p.id === id);
    if (item) item.quantity += delta;
    saveCart(cart.filter(p => p.quantity > 0));
    renderCart(); updateHeaderCount();
  }

  function initCheckout() {
    const modal = document.getElementById("checkoutModal");
    const open = document.getElementById("checkoutBtn");
    const close = document.getElementById("closeModal");
    const form = document.getElementById("checkoutForm");
    open?.addEventListener("click", () => { if (readCart().length) modal?.classList.add("modal--open"); });
    close?.addEventListener("click", () => modal?.classList.remove("modal--open"));
    modal?.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("modal--open"); });
    form?.addEventListener("submit", e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const order = {
        number: Date.now(),
        customer: document.getElementById("orderName").value.trim(),
        phone: document.getElementById("orderPhone").value.trim(),
        address: document.getElementById("orderAddress").value.trim(),
        comment: document.getElementById("orderComment").value.trim(),
        items: readCart(),
        createdAt: new Date().toISOString()
      };
      const orders = JSON.parse(localStorage.getItem("pizzaKaifOrders") || "[]");
      orders.push(order);
      localStorage.setItem("pizzaKaifOrders", JSON.stringify(orders));
      saveCart([]); updateHeaderCount(); renderCart();
      form.style.display = "none";
      const success = document.getElementById("orderSuccess");
      if (success) success.style.display = "block";
      setTimeout(() => {
        modal?.classList.remove("modal--open");
        form.reset(); form.style.display = "block";
        if (success) success.style.display = "none";
      }, 2600);
    });
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    form?.addEventListener("submit", e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const success = document.getElementById("formSuccess");
      if (success) success.style.display = "block";
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateHeaderCount();
    initHome();
    initMenu();
    renderCart();
    initCheckout();
    initContactForm();
  });
})();