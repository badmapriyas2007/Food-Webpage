const MENU = [
    { id: 'burger',    name: 'Burger',    price: 120 },
    { id: 'pizza',     name: 'Pizza',     price: 250 },
    { id: 'sandwich',  name: 'Sandwich',  price: 90  },
    { id: 'fries',     name: 'Fries',     price: 80  },
    { id: 'juice',     name: 'Juice',     price: 60  },
  ];
 
  const menuGrid = document.getElementById('menuGrid');
 
  MENU.forEach(item => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.id = 'card-' + item.id;
    card.innerHTML = `
      <div class="item-top">
        <div>
          <div class="item-name">${item.name}</div>
          <div class="item-price">₹${item.price} / item</div>
        </div>
        <label class="chk">
          <input type="checkbox" id="chk-${item.id}" data-id="${item.id}">
          <span></span>
        </label>
      </div>
      <div class="qty-row">
        <span class="lbl">Quantity</span>
        <div class="qty-controls">
          <button type="button" data-action="dec" data-id="${item.id}">−</button>
          <input type="number" id="qty-${item.id}" value="1" min="1" max="20" data-id="${item.id}">
          <button type="button" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>
      <div class="item-subtotal" id="sub-${item.id}"></div>
    `;
    menuGrid.appendChild(card);
  });
 
  // checkbox toggling visuals + qty buttons
  menuGrid.addEventListener('change', (e) => {
    if (e.target.matches('input[type=checkbox]')) {
      const id = e.target.dataset.id;
      document.getElementById('card-' + id).classList.toggle('active', e.target.checked);
      updateItemSubtotal(id);
    }
    if (e.target.matches('input[type=number]')) {
      const id = e.target.dataset.id;
      let v = parseInt(e.target.value, 10);
      if (isNaN(v) || v < 1) v = 1;
      if (v > 20) v = 20;
      e.target.value = v;
      updateItemSubtotal(id);
    }
  });
 
  menuGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const qtyInput = document.getElementById('qty-' + id);
    let v = parseInt(qtyInput.value, 10) || 1;
    if (btn.dataset.action === 'inc') v = Math.min(20, v + 1);
    if (btn.dataset.action === 'dec') v = Math.max(1, v - 1);
    qtyInput.value = v;
    updateItemSubtotal(id);
  });
 
  function updateItemSubtotal(id) {
    const item = MENU.find(m => m.id === id);
    const checked = document.getElementById('chk-' + id).checked;
    const qty = parseInt(document.getElementById('qty-' + id).value, 10) || 0;
    const subEl = document.getElementById('sub-' + id);
    subEl.textContent = checked ? `Subtotal: ₹${item.price * qty}` : '';
  }
 
  // ----- validation -----
  function setFieldError(fieldId, invalid) {
    document.getElementById(fieldId).classList.toggle('invalid', invalid);
  }
 
  function validateName() {
    const val = document.getElementById('custName').value.trim();
    const ok = /^[A-Za-z ]{2,40}$/.test(val);
    setFieldError('fld-name', !ok);
    return ok;
  }
  function validateMobile() {
    const val = document.getElementById('custMobile').value.trim();
    const ok = /^[6-9]\d{9}$/.test(val);
    setFieldError('fld-mobile', !ok);
    return ok;
  }
  function validateAddress() {
    const val = document.getElementById('custAddress').value.trim();
    const ok = val.length >= 5;
    setFieldError('fld-address', !ok);
    return ok;
  }
 
  document.getElementById('placeOrderBtn').addEventListener('click', () => {
    const nameOk = validateName();
    const mobileOk = validateMobile();
    const addressOk = validateAddress();
 
    if (!nameOk || !mobileOk || !addressOk) {
      document.getElementById('thankYouMsg').classList.remove('show');
      return;
    }
 
    // gather selected items
    const selected = MENU.map(item => {
      const checked = document.getElementById('chk-' + item.id).checked;
      const qty = parseInt(document.getElementById('qty-' + item.id).value, 10) || 0;
      return { ...item, qty, checked };
    }).filter(i => i.checked && i.qty > 0);
 
    const receiptContent = document.getElementById('receiptContent');
    const thankYouMsg = document.getElementById('thankYouMsg');
 
    if (selected.length === 0) {
      receiptContent.innerHTML = `<p class="placeholder">Please select at least one item to place an order.</p>`;
      thankYouMsg.classList.remove('show');
      return;
    }
 
    const name = document.getElementById('custName').value.trim();
    let grandTotal = 0;
    let linesHTML = `<div class="receipt-line"><span>Customer</span><span>${name}</span></div>`;
 
    selected.forEach(item => {
      const lineTotal = item.price * item.qty;
      grandTotal += lineTotal;
      linesHTML += `<div class="receipt-line"><span>${item.name} x${item.qty}</span><span>₹${lineTotal}</span></div>`;
    });
 
    linesHTML += `<div class="receipt-total"><span>Grand Total</span><span>₹${grandTotal}</span></div>`;
    receiptContent.innerHTML = linesHTML;
 
    document.getElementById('thankName').textContent = name;
    thankYouMsg.classList.add('show');
  });
 