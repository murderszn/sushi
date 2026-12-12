(() => {
  const products = window.products;
  const storageKey = 'sushi.tray.v1';
  const count = document.getElementById('cartCount');
  const money = value => '$' + value.toFixed(2);

  // Persist only quantities. Names, images and prices always come from the menu.
  const cart = new Map();
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const [id, qty] of Object.entries(stored)) {
      if (Object.hasOwn(products, id) && Number.isSafeInteger(qty) && qty > 0) {
        cart.set(id, qty);
      }
    }
  } catch { /* Storage may be unavailable in a private browser. */ }

  function totals() {
    let pieces = 0, subtotal = 0;
    for (const [id, qty] of cart) {
      pieces += qty;
      subtotal += products[id].price * qty;
    }
    count.textContent = pieces;
    return money(subtotal);
  }

  function setQty(id, qty) {
    if (qty > 0) cart.set(id, qty);
    else cart.delete(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
    } catch { /* Keep the cart in memory. */ }
  }

  const cross = '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17"/></svg>';
  const arrow = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>';

  function makeDialog(name, content) {
    const dialog = document.createElement('dialog');
    dialog.className = 'takeout ' + name;
    dialog.setAttribute('aria-labelledby', name + '-title');
    dialog.innerHTML = '<button class="tray-close" aria-label="Close" autofocus>' + cross + '</button>' + content;
    dialog.querySelector('.tray-close').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    document.body.append(dialog);
    return dialog;
  }

  const quick = makeDialog('tray-quick', `
    <img alt="">
    <div class="tray-detail">
      <h2 id="tray-quick-title"></h2>
      <b class="tray-price"></b>
      <p class="tray-desc"></p>
      <div class="tray-flavor"><span>Flavor profile</span><p></p></div>
      <button class="tray-cta">Add to tray <span aria-hidden="true">+</span></button>
    </div>`);

  window.openQuickView = id => {
    const product = products[id];
    quick.querySelector('img').src = product.img;
    quick.querySelector('h2').textContent = product.title;
    quick.querySelector('.tray-price').textContent = money(product.price);
    quick.querySelector('.tray-desc').textContent = product.desc;
    quick.querySelector('.tray-flavor p').textContent = product.flavor;
    quick.querySelector('.tray-cta').onclick = () => window.addToCart(id);
    quick.showModal();
    quick.scrollTop = 0;
    window.playSound?.(540);
  };

  const drawer = makeDialog('tray-drawer', `
    <h2 id="tray-drawer-title">Takeout tray</h2>
    <div class="tray-body"></div>
    <div class="tray-summary">
      <div class="tray-total">Subtotal <b aria-live="polite"></b></div>
      <button class="tray-cta">Demo checkout ${arrow}</button>
    </div>`);
  const body = drawer.querySelector('.tray-body');
  const summary = drawer.querySelector('.tray-summary');
  const subtotal = summary.querySelector('b');

  function showMessage(title, message) {
    summary.hidden = true;
    body.innerHTML = `
      <div class="tray-message">
        <h3>${title}</h3>
        <p>${message}</p>
        <a class="tray-cta" href="#goods">Shop the goods ${arrow}</a>
      </div>`;
    body.querySelector('a').onclick = () => drawer.close();
  }

  function renderTray() {
    subtotal.textContent = totals();
    if (!cart.size) {
      showMessage('Nothing yet.', 'Pick a piece or go all in on a box.');
      return;
    }
    summary.hidden = false;
    body.innerHTML = Array.from(cart, ([id, qty]) => {
      const { img, title, price } = products[id];
      return `
        <div class="tray-row" data-id="${id}">
          <img src="${img}" alt="">
          <h3>${title}</h3>
          <b>${money(price * qty)}</b>
          <div class="tray-stepper">
            <button data-action="less" aria-label="Decrease quantity of ${title}">−</button>
            <span>${qty}</span>
            <button data-action="more" aria-label="Increase quantity of ${title}">+</button>
          </div>
          <button data-action="remove" aria-label="Remove ${title}">Remove</button>
        </div>`;
    }).join('');
  }

  body.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.tray-row');
    const id = row.dataset.id;
    const action = button.dataset.action;
    const qty = action === 'remove' ? 0 : cart.get(id) + (action === 'more' ? 1 : -1);
    setQty(id, qty);
    window.playSound?.(440);
    if (!qty) {
      const nextRow = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      if (nextRow) nextRow.querySelector('button').focus();
      else {
        renderTray();
        body.querySelector('a').focus();
        return;
      }
    } else {
      row.querySelector('span').textContent = qty;
      row.querySelector('b').textContent = money(products[id].price * qty);
    }
    subtotal.textContent = totals();
  });

  summary.querySelector('button').onclick = () => {
    showMessage("That's a wrap.", `Demo complete for ${totals()}. No payment was taken and no order was placed.`);
    const heading = body.querySelector('h3');
    heading.tabIndex = -1;
    heading.focus();
    cart.clear();
    try { localStorage.removeItem(storageKey); } catch { /* In-memory cart. */ }
    totals();
    window.playSound?.(880);
  };

  window.openCart = () => {
    renderTray();
    drawer.showModal();
    body.scrollTop = 0;
  };

  window.addToCart = id => {
    if (quick.open) quick.close();
    setQty(id, (cart.get(id) || 0) + 1);
    window.playSound?.(660);
    window.openCart();
    body.querySelector(`[data-id="${id}"]`).scrollIntoView({ block: 'nearest' });
  };

  document.getElementById('openCartBtn').addEventListener('click', window.openCart);
  totals();
})();
