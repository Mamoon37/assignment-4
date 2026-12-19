const MENU = [
  { category: "Burger",   icon: "🍔", options: [["Zinger", 450], ["Beef", 550], ["Chicken", 350], ["None", 0]] },
  { category: "Pizza",    icon: "🍕", options: [["Small", 600], ["Medium", 950], ["Large", 1400], ["None", 0]] },
  { category: "Fries",    icon: "🍟", options: [["Regular", 150], ["Loaded", 350], ["Cheese", 300], ["None", 0]] },
  { category: "Beverage", icon: "🥤", options: [["Pepsi", 100], ["Juice", 200], ["Shake", 300], ["None", 0]] },
  { category: "Dessert",  icon: "🍨", options: [["Ice Cream", 250], ["Brownie", 300], ["Cake", 350], ["None", 0]] },
  { category: "Sauce",    icon: "🥫", options: [["Garlic", 50], ["Mayo", 40], ["BBQ", 60], ["None", 0]] }
];
const DELIVERY = 200;
const $ = id => document.getElementById(id);
const fmt = n => Number(n).toLocaleString("en-US");
let customer = null;

function setErr(id, msg) { $("e-" + id).textContent = msg; $(id).classList.toggle("invalid", !!msg); }
function setStep(n) { document.querySelectorAll(".steps span").forEach((s, i) => s.classList.toggle("on", i === n)); }

// Part A
function startOrder() {
  const name = $("name").value.trim(), phone = $("phone").value.trim(), type = $("type").value;
  let ok = true;
  if (!/^[A-Za-z][A-Za-z .'-]{2,}$/.test(name)) { setErr("name", "Enter a valid name (letters, min 3 characters)."); ok = false; } else setErr("name", "");
  if (!/^03\d{2}-?\d{7}$/.test(phone)) { setErr("phone", "Format: 0300-1234567"); ok = false; } else setErr("phone", "");
  if (!type) { setErr("type", "Choose an order type."); ok = false; } else setErr("type", "");
  if (!ok) return;
  customer = { name, phone, type };
  $("who").textContent = name + " \u2022 " + type;
  $("heroView").classList.add("hidden"); $("shopView").classList.remove("hidden");
  setStep(1); window.scrollTo(0, 0); refresh();
}

// Part B
function buildMenu() {
  MENU.forEach((cat, ci) => {
    const box = document.createElement("div"); box.className = "cat";
    box.innerHTML = "<h3><i>" + cat.icon + "</i>" + cat.category + "</h3>";
    cat.options.forEach(([label, price], oi) => {
      const l = document.createElement("label"); l.className = "pill";
      const r = document.createElement("input");
      r.type = "radio"; r.name = "c" + ci; r.value = oi; r.checked = label === "None";
      r.addEventListener("change", refresh);
      const t = document.createElement("span"); t.textContent = label;
      const p = document.createElement("small"); p.textContent = "Rs " + fmt(price);
      l.append(r, t, p); box.appendChild(l);
    });
    $("cats").appendChild(box);
  });
}
function qty() { const q = Number($("qty").value); return Number.isInteger(q) && q >= 1 && q <= 10 ? q : null; }
function selections() {
  return MENU.map((cat, ci) => {
    const v = Number(document.querySelector('input[name="c' + ci + '"]:checked').value);
    return { category: cat.category, item: cat.options[v][0], price: cat.options[v][1] };
  });
}
function subtotal() {
  const q = qty(); if (q === null) return null;
  let s = 0; for (const x of selections()) s += x.price;
  return s * q;
}
function refresh() {
  const q = qty(), st = subtotal();
  $("e-qty").textContent = q === null ? "Meals must be a whole number from 1 to 10." : "";
  $("qty").classList.toggle("invalid", q === null);
  $("live").textContent = st === null ? "-" : "Rs. " + fmt(st);
  const ul = $("chosen"); ul.innerHTML = "";
  const picked = selections().filter(x => x.price > 0);
  if (!picked.length) { const li = document.createElement("li"); li.className = "empty"; li.textContent = "Nothing selected yet"; ul.appendChild(li); }
  picked.forEach(x => { const li = document.createElement("li"); const a = document.createElement("span"), b = document.createElement("span"); a.textContent = x.category + ": " + x.item; b.textContent = fmt(x.price); li.append(a, b); ul.appendChild(li); });
}
function step(d) { const q = qty() ?? 1; $("qty").value = Math.min(10, Math.max(1, q + d)); refresh(); }

// Part C
function rateFor(s) { if (s >= 4000) return 0.15; if (s >= 2000) return 0.10; return 0; }
function bill() {
  const s = subtotal(), rate = rateFor(s), disc = Math.round(s * rate);
  const del = customer.type === "Home Delivery" ? DELIVERY : 0;
  return { s, rate, disc, del, total: s - disc + del };
}
function alertMsg(m) { $("alert").textContent = m; $("alert").classList.toggle("hidden", !m); }
function placeOrder() {
  alertMsg("");
  if (qty() === null) { alertMsg("Enter a valid number of meals (1 to 10)."); return; }
  const picked = selections().filter(x => x.price > 0);
  if (!picked.length) { alertMsg("Select at least one item - every category is on None."); return; }
  openModal(picked, bill());
}
function resetAll() {
  MENU.forEach((c, ci) => { document.querySelector('input[name="c' + ci + '"][value="' + c.options.findIndex(o => o[0] === "None") + '"]').checked = true; });
  $("qty").value = 1; alertMsg(""); refresh();
}

// Part D
function openModal(picked, b) {
  const q = qty();
  $("rName").textContent = customer.name; $("rPhone").textContent = customer.phone;
  $("rType").textContent = customer.type; $("rMeals").textContent = q;
  const tb = $("rows"); tb.innerHTML = "";
  picked.forEach((x, i) => {
    const tr = document.createElement("tr");
    [i + 1, x.category, x.item, fmt(x.price), fmt(x.price * q)].forEach((v, k) => { const td = document.createElement("td"); td.textContent = v; if (k > 2) td.className = "r"; tr.appendChild(td); });
    tb.appendChild(tr);
  });
  $("rSub").textContent = fmt(b.s);
  $("rDL").textContent = "Discount (" + Math.round(b.rate * 100) + "%)";
  $("rDisc").textContent = (b.disc ? "\u2212" : "") + fmt(b.disc);
  $("rDel").textContent = fmt(b.del);
  $("rTotal").textContent = "Rs. " + fmt(b.total);
  $("done").classList.add("hidden"); $("confirmBtn").classList.remove("hidden");
  $("modifyBtn").textContent = "MODIFY ORDER"; $("modifyBtn").onclick = closeModal;
  $("ov").classList.remove("hidden"); setStep(2); $("modifyBtn").focus();
}
function closeModal() { $("ov").classList.add("hidden"); setStep(1); }
function confirmOrder() {
  $("done").textContent = "Order confirmed! Thank you, " + customer.name + ". Please pay Rs. " + fmt(bill().total) + ".";
  $("done").classList.remove("hidden"); $("confirmBtn").classList.add("hidden");
  $("modifyBtn").textContent = "NEW ORDER"; $("modifyBtn").onclick = newOrder;
}
function newOrder() {
  closeModal(); resetAll(); customer = null;
  ["name", "phone"].forEach(i => $(i).value = ""); $("type").value = "";
  $("shopView").classList.add("hidden"); $("heroView").classList.remove("hidden"); setStep(0);
}

document.addEventListener("DOMContentLoaded", () => {
  buildMenu(); refresh();
  $("startBtn").addEventListener("click", startOrder);
  $("qty").addEventListener("input", refresh);
  $("minus").addEventListener("click", () => step(-1)); $("plus").addEventListener("click", () => step(1));
  $("placeBtn").addEventListener("click", placeOrder); $("resetBtn").addEventListener("click", resetAll);
  $("closeBtn").addEventListener("click", closeModal); $("confirmBtn").addEventListener("click", confirmOrder);
  $("ov").addEventListener("click", e => { if (e.target === $("ov")) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
});
