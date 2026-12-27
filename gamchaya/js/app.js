$(() => {
  // ---------- helpers ----------
  const money = (n) => `Rs. ${n.toLocaleString('en-IN')}`;

  // Scraped text is untrusted, so escape it before putting it into HTML.
  const escapeHtml = (text = '') =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Accepts "Rs. 1,200" as well as 1200.
  const toPrice = (value) => Number(String(value).replace(/^[^\d]*/, '').replace(/,/g, '')) || 0;

  const safeImage = (url = '') => (/^(https?:\/\/|(?![a-z]+:))/i.test(url) ? url : '');

  const clean = (list) => list
    .filter(({ id, name }) => id && name)
    .map((p) => ({ ...p, id: String(p.id), price: toPrice(p.price), image: safeImage(p.image) }));

  const realProducts = clean(PRODUCTS);
  const sampleProducts = clean(SAMPLE_PRODUCTS);
  const visibleProducts = () =>
    realProducts.length ? realProducts : session.get('samples', false) ? sampleProducts : [];
  const findProduct = (id) => [...realProducts, ...sampleProducts].find((p) => p.id === id);

  const thumb = ({ image, name }) =>
    image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" loading="lazy">`
          : '<span class="no-image" aria-hidden="true"></span>';

  const openDialog = (selector) => {
    $('dialog[open]').each((_, d) => d.close());
    $(selector)[0].showModal();
  };

  // ---------- products ----------
  const skeletonCard = () => `
    <article class="card skeleton" aria-hidden="true">
      <div class="thumb"></div>
      <span class="bone"></span>
      <span class="bone short"></span>
    </article>`;

  const productCard = (p) => `
    <article class="card" data-id="${escapeHtml(p.id)}">
      <div class="thumb">
        ${thumb(p)}
        <button class="peek" type="button">Quick view</button>
      </div>
      <h3>${escapeHtml(p.name)}</h3>
      <div class="card-row">
        <span class="price">${money(p.price)}</span>
        <button class="add" type="button" aria-label="Add ${escapeHtml(p.name)} to cart">Add</button>
      </div>
    </article>`;

  const renderProducts = () => {
    const side = session.get('side', 'all');
    const all = visibleProducts();
    const shown = all.filter((p) => side === 'all' || p.side === side);

    $('.filters button').each((_, b) => $(b).attr('aria-pressed', $(b).data('side') === side));

    if (!all.length) {
      $('#grid').html(Array.from({ length: 8 }, skeletonCard).join(''));
      $('#shopNote').html('Items are on the way. <button class="link" id="sampleBtn" type="button">Preview with sample items</button>');
      return;
    }
    $('#grid').html(shown.map(productCard).join(''));
    const note = !shown.length ? `Nothing on the ${side} side yet. Choose All to see every item.`
      : !realProducts.length ? 'Showing sample items. <button class="link" id="sampleBtn" type="button">Show placeholders</button>'
      : '';
    $('#shopNote').html(note);
  };

  const setSide = (side) => {
    session.set('side', side);
    renderProducts();
  };

  // ---------- cart (localStorage) ----------
  const getCart = () => local.get('cart', []);
  const saveCart = (cart) => {
    local.set('cart', cart);
    renderCart();
  };

  const addToCart = (id) => {
    const product = findProduct(id);
    if (!product) return;
    const cart = getCart();
    const exists = cart.some((item) => item.id === id);
    const { name, price, image } = product;
    saveCart(exists
      ? cart.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item))
      : [...cart, { id, name, price, image, qty: 1 }]);
    $('#cartCount').removeClass('bump');
    requestAnimationFrame(() => $('#cartCount').addClass('bump'));
  };

  const changeQty = (id, step) =>
    saveCart(getCart()
      .map((item) => (item.id === id ? { ...item, qty: item.qty + step } : item))
      .filter((item) => item.qty > 0));

  const cartTotal = (cart) => cart.reduce((sum, { price, qty }) => sum + price * qty, 0);

  const renderCart = () => {
    const cart = getCart();
    $('#cartCount').text(cart.reduce((n, { qty }) => n + qty, 0));
    $('#cartTotal').text(money(cartTotal(cart)));
    $('#checkoutBtn').prop('disabled', !cart.length);
    $('#cartList').html(cart.length ? cart.map((item) => `
      <li data-id="${escapeHtml(item.id)}">
        <div class="thumb">${thumb(item)}</div>
        <div>
          <p>${escapeHtml(item.name)}</p>
          <p class="price">${money(item.price * item.qty)}</p>
          <div class="qty">
            <button type="button" data-step="-1" aria-label="Remove one">&minus;</button>
            <span>${item.qty}</span>
            <button type="button" data-step="1" aria-label="Add one">+</button>
          </div>
        </div>
      </li>`).join('') : '<li class="empty">Your cart is empty. Add something from the shelf.</li>');
  };

  // ---------- wallet: play money, saved with the account in localStorage ----------
  const balance = () => currentUser()?.wallet ?? 0;

  const renderWallet = () => {
    const user = currentUser();
    $('#walletBtn').text(user ? money(balance()) : 'Wallet').attr('aria-label', user ? `Wallet, ${money(balance())}` : 'Wallet');
    $('#walletBalance').text(money(balance()));
    $('#cartWallet').text(user ? `Wallet balance: ${money(balance())}` : '');
  };

  const openWallet = () => {
    if (!currentUser()) return openAccount('Log in to use your wallet.');
    renderWallet();
    $('#walletMsg').text('');
    openDialog('#wallet');
  };

  // ---------- accounts: users in localStorage, login in sessionStorage ----------
  let signingUp = false;
  const getUsers = () => local.get('users', {});
  const currentEmail = () => session.get('user');
  const currentUser = () => getUsers()[currentEmail()];
  const updateUser = (email, changes) => {
    const users = getUsers();
    local.set('users', { ...users, [email]: { ...users[email], ...changes } });
  };

  // Stores a hash instead of the password itself. Real sites must do this on a server.
  const hash = async (text) => {
    if (!window.crypto?.subtle) return btoa(encodeURIComponent(text)); // plain http on a LAN
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  const renderAccount = () => {
    const user = currentUser();
    $('#accountBtn').text(user ? user.name.split(' ')[0] : 'Log in');
    renderWallet();
    $('#authForm').prop('hidden', !!user);
    $('#profileForm').prop('hidden', !user);
    $('#accountTitle').text(user ? 'Your profile' : signingUp ? 'Create account' : 'Log in');
    $('.signup-only').toggle(signingUp);
    $('#authSubmit').text(signingUp ? 'Create account' : 'Log in');
    $('#authSwitch').text(signingUp ? 'Have an account? Log in' : 'New here? Create an account');
    if (!user) return;

    const form = $('#profileForm')[0];
    ['name', 'phone', 'address'].forEach((field) => { form.elements[field].value = user[field] || ''; });
    $('#profileEmail').text(currentEmail());
    $('#orderList').html((user.orders || []).map(({ date, total, items }) =>
      `<li><span>${escapeHtml(date)}, ${items} item(s)</span> <span>${money(total)}</span></li>`
    ).join('') || '<li>No orders yet.</li>');
  };

  const openAccount = (message = '') => {
    renderAccount();
    $('#accountMsg').text(message);
    openDialog('#account');
  };

  $('#authForm').on('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const say = (text) => $('#accountMsg').text(text);

    if (!/^\S+@\S+\.\S+$/.test(email)) return say('Enter an email like name@example.com.');
    if (password.length < 6) return say('Use a password of at least 6 characters.');
    if (signingUp && !name) return say('Enter your name.');

    const passwordHash = await hash(`${email}:${password}`);
    const users = getUsers();

    if (signingUp) {
      if (Object.hasOwn(users, email)) return say('That email already has an account. Log in instead.');
      local.set('users', { ...users, [email]: { name, passwordHash, orders: [] } });
    } else if (users[email]?.passwordHash !== passwordHash) {
      return say('Email or password is wrong.');
    }

    session.set('user', email);
    form.reset();
    signingUp = false;
    renderAccount();
    say('You are logged in.');
  });

  $('#profileForm').on('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    updateUser(currentEmail(), { ...data, name: data.name.trim() || currentUser().name });
    renderAccount();
    $('#accountMsg').text('Profile saved.');
  });

  $('#authSwitch').on('click', () => {
    signingUp = !signingUp;
    $('#accountMsg').text('');
    renderAccount();
  });

  $('#logoutBtn').on('click', () => {
    session.remove('user');
    renderAccount();
    $('#accountMsg').text('You are logged out.');
  });

  $('#checkoutBtn').on('click', () => {
    const user = currentUser();
    if (!user) return openAccount('Log in to place your order. Your cart is saved.');
    const cart = getCart();
    const short = cartTotal(cart) - balance();
    if (short > 0) {
      return $('#cartMsg').html(`You need ${money(short)} more. <button class="link" type="button" id="topUpBtn">Add money</button>`);
    }
    const order = {
      date: new Date().toLocaleDateString('en-GB'),
      total: cartTotal(cart),
      items: cart.reduce((n, { qty }) => n + qty, 0)
    };
    updateUser(currentEmail(), { wallet: balance() - order.total, orders: [order, ...(user.orders || [])] });
    saveCart([]);
    renderWallet();
    $('#cartMsg').text(`Demo order placed. ${money(order.total)} paid from your wallet.`);
  });

  // ---------- events ----------
  $('#walletBtn, #menuWallet').on('click', openWallet);
  $('#cartMsg').on('click', '#topUpBtn', openWallet);
  $('.load button').on('click', (e) => {
    const amount = Number($(e.currentTarget).data('amount'));
    updateUser(currentEmail(), { wallet: balance() + amount });
    renderWallet();
    $('#walletMsg').text(`${money(amount)} added.`);
  });
  $('#menuBtn').on('click', () => openDialog('#menu'));
  $('#cartBtn, #menuCart').on('click', () => {
    $('#cartMsg').text('');
    openDialog('#cart');
  });
  $('#accountBtn, #menuAccount').on('click', () => openAccount());

  // Close on the X button or on a click outside the panel.
  $('dialog')
    .on('click', (e) => {
      const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect();
      const outside = e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom;
      if (e.target === e.currentTarget && outside) e.currentTarget.close();
    })
    .find('[data-close]').on('click', (e) => $(e.currentTarget).closest('dialog')[0].close());

  $('.menu-links a').on('click', () => $('#menu')[0].close());
  $('[data-side]').on('click', (e) => setSide($(e.currentTarget).data('side')));

  // Delegated events: these elements are created later by jQuery.
  $('#shopNote').on('click', '#sampleBtn', () => {
    session.set('samples', !session.get('samples', false));
    renderProducts();
  });

  $('#grid')
    .on('click', '.add', (e) => addToCart(String($(e.currentTarget).closest('.card').attr('data-id'))))
    .on('click', '.peek', (e) => {
      const product = findProduct($(e.currentTarget).closest('.card').attr('data-id'));
      $('#qvThumb').html(thumb(product));
      $('#qvName').text(product.name);
      $('#qvPrice').text(money(product.price));
      $('#qvDesc').text(product.description || '');
      $('#qvAdd').data('id', product.id);
      $('#qvMsg').text('');
      openDialog('#quickView');
    });

  $('#qvAdd').on('click', (e) => {
    addToCart(String($(e.currentTarget).data('id')));
    $('#qvMsg').text('Added to your cart.');
  });

  $('#cartList').on('click', '[data-step]', (e) => {
    const button = $(e.currentTarget);
    changeQty(button.closest('li').attr('data-id'), Number(button.attr('data-step')));
  });

  // The slider and the intro drive the same value: --split positions the shadow's clip-path.
  const setShade = (value) => {
    $('#hero')[0].style.setProperty('--split', `${value}%`);
    $('#hero')[0].style.setProperty('--level', value / 100);
  };
  $('#shadeRange').on('input', (e) => setShade(e.target.value));
  if (window.matchMedia('(max-width: 640px)').matches) $('#shadeRange').val(72);
  setShade($('#shadeRange').val());

  const applyTheme = (theme) => {
    $('html').attr('data-theme', theme);
    $('#themeBtn').text(theme === 'shade' ? 'Sun mode' : 'Shade mode');
  };
  $('#themeBtn, #menuTheme').on('click', () => {
    const next = local.get('theme', 'sun') === 'sun' ? 'shade' : 'sun';
    local.set('theme', next);
    applyTheme(next);
  });

  // Keep two open tabs in step.
  $(window).on('storage', () => {
    renderCart();
    renderWallet();
  });

  applyTheme(local.get('theme', 'sun'));
  renderProducts();
  renderCart();
  renderAccount();
});
