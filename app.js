(function(){
  "use strict";
  var BASE = "https://static.expressodelivery.com.br/";
  var GEN = BASE + "imagens/produtos/361204/180/Expresso-Delivery_60bf7290d536e6c4fda6562d73d16b01.png";
  var WA = "https://wa.me/551129114070";
  var KEY = "brothers-a-v1";

  var CATIMG = {
    pizzas: BASE + "uploads/images/65245/Expresso-Delivery_d48cf0f6065cd1edc8e3c7f321e7eee7.webp",
    esfihas: BASE + "uploads/images/65245/Expresso-Delivery_1f64e47d4672bfd4501431b565a5d923.webp",
    bebidas: BASE + "imagens/backgrounds/103706/Expresso-Delivery_723ab18ccf35a50232e7b914b72d6f4d.png",
    calzones: BASE + "imagens/backgrounds/467652/Expresso-Delivery_403d512abd6c25c00b8470feadcca78f.jpg"
  };
  var CATS = [
    {id:"pizzas",  label:"Pizzas Grande Salgadas", note:"Tamanho grande. Preço \"a partir de\", lido do cardápio da loja.", size:"Tamanho: grande"},
    {id:"esfihas", label:"Esfihas Salgadas",       note:"Preço por unidade, \"a partir de\", lido do cardápio. Promoção de segunda a quarta: R$ 14,99.", size:"Unidade"},
    {id:"bebidas", label:"Bebidas",                note:"Itens desta categoria ainda não foram carregados.", size:""},
    {id:"calzones",label:"Calzones",               note:"Itens desta categoria ainda não foram carregados.", size:""}
  ];
  var ITEMS = {
    pizzas: [
      {name:"Alho e Óleo", desc:"Mussarela, alhos dourados em azeite.", price:68, img:GEN},
      {name:"Aliche I", desc:"Filé de aliche, molho de tomate.", price:65, img:GEN},
      {name:"Aliche II", desc:"Filé de aliche, mussarela, parmesão.", price:72, img:GEN},
      {name:"Atum I", desc:"Cebola, atum sólido.", price:72, img:BASE+"imagens/produtos/590038/180/Expresso-Delivery_6ee2ed766ee768d3e04a6e1d980cb17a.webp"},
      {name:"Atum II com mussarela", desc:"Atum sólido, cebola, mussarela.", price:80, img:GEN},
      {name:"Bacalhau com mussarela", desc:"Bacalhau temperado, cebola, mussarela.", price:90, img:GEN},
      {name:"Bacon com mussarela", desc:"Bacon, mussarela.", price:70, img:GEN}
    ],
    esfihas: [
      {name:"Alho e Óleo", desc:"Alho frito, mussarela.", price:19, img:BASE+"imagens/produtos/560882/180/Expresso-Delivery_d38cc0113315f7a601ed2e2a93af976b.png"},
      {name:"Aliche com mussarela", desc:"Mussarela, aliche.", price:19, img:BASE+"imagens/produtos/470074/180/Expresso-Delivery_377649fd844cf807d283e215191212af.png"},
      {name:"Aliche com catupiry", desc:"Catupiry, aliche.", price:19, img:GEN},
      {name:"Atum sólido", desc:"Atum sólido, tomate picado, cebola.", price:21, img:GEN},
      {name:"Atum sólido II com mussarela", desc:"Atum sólido, tomate picado, cebola, mussarela.", price:22, img:BASE+"uploads/images/65245/Expresso-Delivery_893b6c21a70e61d8201b1e842df2800e.webp"},
      {name:"Atum sólido II com catupiry", desc:"Atum sólido, tomate picado, cebola, catupiry.", price:22, img:BASE+"imagens/produtos/560883/180/Expresso-Delivery_319c612b9f33f82d54497c0bc0be3881.png"}
    ],
    bebidas: [], calzones: []
  };

  var $ = function(s){ return document.querySelector(s); };
  var fmt = function(v){ return "R$ " + v.toFixed(2).replace(".", ","); };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var st = { cat:"pizzas", q:"", cart: load() };

  function lookup(id){ var p = id.split(":"); var l = ITEMS[p[0]]; return (l && l[p[1]]) ? {cat:p[0], item:l[p[1]]} : null; }
  function load(){
    try { var raw = JSON.parse(localStorage.getItem(KEY) || "{}"), c = {};
      Object.keys(raw).forEach(function(k){ if (lookup(k) && raw[k] > 0) c[k] = raw[k]; }); return c;
    } catch(e){ return {}; }
  }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(st.cart)); } catch(e){} }
  function totals(){
    var qty = 0, sum = 0, lines = [];
    Object.keys(st.cart).forEach(function(k){ var f = lookup(k); qty += st.cart[k]; sum += st.cart[k] * f.item.price; lines.push({id:k, n:st.cart[k], f:f}); });
    return {qty:qty, sum:sum, lines:lines};
  }
  function metaOf(cat){ return CATS.filter(function(c){ return c.id === cat; })[0]; }

  function renderCats(){
    $("#cats").innerHTML = CATS.map(function(c){
      return '<button class="chip" type="button" aria-pressed="' + (c.id === st.cat) + '" data-cat="' + c.id + '"><img src="' + CATIMG[c.id] + '" alt=""><span>' + esc(c.label) + '</span></button>';
    }).join("");
  }
  function card(id, it, cat){
    var m = metaOf(cat), gen = it.img === GEN, qty = st.cart[id] || 0;
    return '<article class="card' + (gen ? ' gen' : '') + '"><div class="ph"><img src="' + it.img + '" alt="' + esc(it.name) + '" loading="lazy">' +
      '</div>' +
      '<div class="body"><h3>' + esc(it.name) + '</h3><p class="desc">' + esc(it.desc) + '</p>' +
      (m.size ? '<p class="size">' + esc(m.size) + (gen ? '. Foto ilustrativa' : '') + '</p>' : '') +
      '<div class="foot"><span class="price num"><small>A partir de</small>' + fmt(it.price) + '</span>' +
      '<button class="add' + (qty ? ' on' : '') + '" type="button" data-add="' + id + '" aria-label="Adicionar ' + esc(it.name) + ' à sacola">Adicionar' + (qty ? ' (' + qty + ')' : '') + '</button></div></div></article>';
  }
  function renderList(){
    var list = $("#list"), q = st.q.trim().toLowerCase();
    if (q) {
      var hits = [];
      Object.keys(ITEMS).forEach(function(c){ ITEMS[c].forEach(function(it, i){
        if ((it.name + " " + it.desc).toLowerCase().indexOf(q) !== -1) hits.push(card(c + ":" + i, it, c));
      }); });
      $("#secT").textContent = "Resultado da busca";
      $("#secN").textContent = hits.length + " item(ns) encontrado(s).";
      list.innerHTML = hits.length ? hits.join("") : '<p class="empty">Nenhum item para "' + esc(st.q) + '".</p>';
      return;
    }
    var m = metaOf(st.cat), items = ITEMS[st.cat];
    $("#secT").textContent = m.label;
    $("#secN").textContent = m.note;
    list.innerHTML = items.length ? items.map(function(it, i){ return card(st.cat + ":" + i, it, st.cat); }).join("")
      : '<p class="empty">Itens desta categoria ainda não foram carregados. [a carregar do cardápio]</p>';
  }
  function renderBar(){
    var t = totals(), label = t.qty + (t.qty === 1 ? " item na sacola" : " itens na sacola");
    $("#cartCount").textContent = t.qty;
    $("#cartLink").setAttribute("aria-label", "Ver sacola, " + label);
    $("#bbQty").textContent = label;
    $("#bbTotal").textContent = fmt(t.sum);
    document.querySelector(".bar").hidden = t.qty === 0;
    $("#bagNone").hidden = t.qty > 0;
    $("#bagList").innerHTML = t.lines.map(function(l){
      var nm = esc(l.f.item.name);
      return '<li><span>' + nm + '</span><b class="num">' + fmt(l.f.item.price * l.n) + '</b><div class="q"><button type="button" data-dec="' + l.id + '" aria-label="Diminuir ' + nm + '">−</button><span>' + l.n + '</span><button type="button" data-add="' + l.id + '" aria-label="Aumentar ' + nm + '">+</button></div></li>';
    }).join("");
  }
  function renderAll(){ renderCats(); renderList(); renderBar(); }

  function change(id, d){
    var n = (st.cart[id] || 0) + d;
    if (n <= 0) delete st.cart[id]; else st.cart[id] = n;
    save(); renderList(); renderBar();
  }

  $("#cats").addEventListener("click", function(e){
    var b = e.target.closest("[data-cat]"); if (!b) return;
    st.cat = b.getAttribute("data-cat"); st.q = ""; $("#q").value = "";
    renderCats(); renderList();
  });
  $("#list").addEventListener("click", function(e){
    var b = e.target.closest("[data-add]"); if (b) change(b.getAttribute("data-add"), 1);
  });
  $("#bagList").addEventListener("click", function(e){
    var p = e.target.closest("[data-add]"), m = e.target.closest("[data-dec]");
    if (p) change(p.getAttribute("data-add"), 1); else if (m) change(m.getAttribute("data-dec"), -1);
  });
  $("#q").addEventListener("input", function(e){ st.q = e.target.value; renderList(); });
  var orderBtns = document.querySelectorAll("[data-order]");
  for (var i = 0; i < orderBtns.length; i++) orderBtns[i].addEventListener("click", function(){
    var t = totals(); if (!t.qty) { document.querySelector("#cardapio").scrollIntoView(); return; }
    var body = t.lines.map(function(l){ return l.n + "x " + l.f.item.name + " (" + (metaOf(l.f.cat).size || metaOf(l.f.cat).label) + ") - " + fmt(l.f.item.price * l.n); }).join("\n");
    // Abre o WhatsApp com o resumo; quem envia é o cliente. [fluxo a confirmar com o dono]
    window.open(WA + "?text=" + encodeURIComponent("Olá! Quero pedir:\n" + body + "\nTotal: " + fmt(t.sum) + "\n[endereço de entrega]"), "_blank", "noopener");
  });

  var ck = $("#cookies");
  try { if (localStorage.getItem("brothers-cookies-v1")) ck.hidden = true; } catch(e){}
  $("#cookieOk").addEventListener("click", function(){ ck.hidden = true; try { localStorage.setItem("brothers-cookies-v1", "1"); } catch(e){} });

  // Pizza que gira: arraste, toque, rolagem da página ou Enter
  (function(){
    var el = $("#spin"), disc = el.firstElementChild, ang = 0, vel = 0, raf = 0, drag = null, moved = 0;
    var calm = matchMedia("(prefers-reduced-motion: reduce)");
    function draw(){ disc.style.transform = "rotate(" + ang.toFixed(2) + "deg)"; }
    function tick(){ raf = 0; if (drag) return; ang += vel; vel *= .965; draw(); if (Math.abs(vel) > .03) raf = requestAnimationFrame(tick); }
    function push(v){ if (calm.matches) { ang += v * 6; draw(); return; } vel = v; if (!raf) raf = requestAnimationFrame(tick); }
    function at(e){ var r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
    el.addEventListener("pointerdown", function(e){ drag = {a: at(e), t: e.timeStamp}; vel = 0; moved = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", function(e){
      if (!drag) return;
      var a = at(e), d = ((a - drag.a + 540) % 360) - 180, dt = Math.max(1, e.timeStamp - drag.t);
      ang += d; moved += Math.abs(d); vel = Math.max(-14, Math.min(14, d / dt * 16)); drag = {a: a, t: e.timeStamp}; draw();
    });
    function end(e){ if (!drag) return; var still = e.timeStamp - drag.t > 90; drag = null; if (moved > 2) push(still ? 0 : vel); }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("click", function(){ if (moved <= 2) push(7); moved = 0; });
    var y0 = scrollY;
    addEventListener("scroll", function(){ var d = scrollY - y0; y0 = scrollY; if (!drag && !calm.matches && scrollY < 700) { ang += d * .35; draw(); } }, {passive: true});
    if (!calm.matches) push(3); // um giro curto na entrada mostra que ela se mexe
  })();

  renderAll();
})();
