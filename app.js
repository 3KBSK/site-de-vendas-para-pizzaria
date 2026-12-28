(function(){
  "use strict";
  var GEN = "assets/item-ilustracao.webp";
  var WA = "https://wa.me/551129114070";
  var KEY = "brothers-a-v1";
  var MAX = 20; // por item; acima disso é encomenda, melhor falar com a loja

  var CATIMG = { pizzas: "assets/cat-pizzas.webp", esfihas: "assets/cat-esfihas.webp", bebidas: "assets/cat-bebidas.webp", calzones: "assets/cat-calzones.webp" };
  var CATS = [
    {id:"pizzas",  label:"Pizzas Grande Salgadas", note:"Tamanho grande, preços normais. A promoção é confirmada no WhatsApp. Algumas fotos são ilustrativas."},
    {id:"esfihas", label:"Esfihas Salgadas",       note:"Preço normal por unidade. A promoção é confirmada no WhatsApp. Algumas fotos são ilustrativas."},
    {id:"bebidas", label:"Bebidas",                note:""},
    {id:"calzones",label:"Calzones",               note:""}
  ];
  var ITEMS = {
    pizzas: [
      {name:"Alho e Óleo", desc:"Mussarela, alhos dourados em azeite.", price:68, img:GEN},
      {name:"Aliche I", desc:"Filé de aliche, molho de tomate.", price:65, img:GEN},
      {name:"Aliche II", desc:"Filé de aliche, mussarela, parmesão.", price:72, img:GEN},
      {name:"Atum I", desc:"Cebola, atum sólido.", price:72, img:"assets/item-atum.webp"},
      {name:"Atum II com mussarela", desc:"Atum sólido, cebola, mussarela.", price:80, img:GEN},
      {name:"Bacalhau com mussarela", desc:"Bacalhau temperado, cebola, mussarela.", price:90, img:GEN},
      {name:"Bacon com mussarela", desc:"Bacon, mussarela.", price:70, img:GEN}
    ],
    esfihas: [
      {name:"Alho e Óleo", desc:"Alho frito, mussarela.", price:19, img:"assets/item-alho.webp"},
      {name:"Aliche com mussarela", desc:"Mussarela, aliche.", price:19, img:"assets/item-aliche.webp"},
      {name:"Aliche com catupiry", desc:"Catupiry, aliche.", price:19, img:GEN},
      {name:"Atum sólido", desc:"Atum sólido, tomate picado, cebola.", price:21, img:GEN},
      {name:"Atum sólido II com mussarela", desc:"Atum sólido, tomate picado, cebola, mussarela.", price:22, img:"assets/esfiha.webp"},
      {name:"Atum sólido II com catupiry", desc:"Atum sólido, tomate picado, cebola, catupiry.", price:22, img:"assets/item-atum-catupiry.webp"}
    ],
    bebidas: [], calzones: []
  };

  var $ = function(s){ return document.querySelector(s); };
  var fmt = function(v){ return "R$ " + v.toFixed(2).replace(".", ","); };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var st = { cat:"pizzas", cart: load() };

  function lookup(id){ var p = /^([a-z]+):(\d+)$/.exec(id), l = p && ITEMS[p[1]]; return (Array.isArray(l) && l[p[2]]) ? {cat:p[1], item:l[p[2]]} : null; }
  // Só aceita do navegador item que existe e quantidade inteira de 1 a MAX
  function load(){
    try { var raw = JSON.parse(localStorage.getItem(KEY) || "{}"), c = {};
      Object.keys(raw).forEach(function(k){ var n = Math.min(MAX, Math.floor(Number(raw[k]))); if (lookup(k) && n > 0) c[k] = n; }); return c;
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
      return '<button class="chip elastic" type="button" aria-pressed="' + (c.id === st.cat) + '" data-cat="' + c.id + '"><img src="' + CATIMG[c.id] + '" width="304" height="190" loading="lazy" alt=""><span>' + esc(c.label) + '</span></button>';
    }).join("");
  }
  function stepper(id, name, n){
    return '<div class="step" role="group" aria-label="Quantidade de ' + name + '"><button type="button" data-dec="' + id + '" aria-label="Tirar um ' + name + '">−</button><output class="num">' + n + '</output><button type="button" data-add="' + id + '" aria-label="Mais um ' + name + '">+</button></div>';
  }
  function card(id, it){
    var gen = it.img === GEN, nm = esc(it.name);
    return '<article class="card' + (gen ? ' gen' : '') + '" data-id="' + id + '"><div class="ph"><img src="' + it.img + '" width="88" height="88" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="body"><h4>' + nm + '</h4><p class="desc">' + esc(it.desc) + '</p><div class="foot">' +
      '<div class="ctl"><button class="add" type="button" data-add="' + id + '" aria-label="Adicionar ' + nm + ' ao carrinho">Adicionar</button>' + stepper(id, nm, 1) + '</div>' +
      '<span class="price num"><small></small><b></b></span></div></div></article>';
  }
  // Atualiza só o cartão tocado, sem redesenhar a lista
  function syncCard(el){
    var id = el.getAttribute("data-id"), n = st.cart[id] || 0, p = lookup(id).item.price;
    el.querySelector(".ctl").classList.toggle("on", n > 0);
    if (n) el.querySelector("output").textContent = n;
    el.querySelector(".step [data-add]").disabled = n >= MAX;
    el.querySelector(".price small").textContent = n ? n + " no carrinho" : "A partir de";
    el.querySelector(".price b").textContent = fmt(p * (n || 1));
  }
  function renderList(){
    var m = metaOf(st.cat), items = ITEMS[st.cat], list = $("#list");
    $("#secT").textContent = m.label;
    $("#secN").textContent = m.note;
    list.innerHTML = items.length ? items.map(function(it, i){ return card(st.cat + ":" + i, it); }).join("")
      : '<div class="empty glass"><p>Ainda não colocamos ' + esc(m.label.toLowerCase()) + ' aqui no site. Pergunte as opções e os preços para a gente.</p><a class="btn-cream elastic" href="' + WA + '" target="_blank" rel="noopener">Perguntar no WhatsApp</a><a class="btn-cream elastic" href="tel:+551129114070">Ligar (11) 2911-4070</a></div>';
    list.querySelectorAll(".card").forEach(syncCard);
  }
  var shown = "", bagSeen = false;
  function renderBag(){
    var t = totals(), qty = t.qty + (t.qty === 1 ? " item" : " itens"), keys = t.lines.map(function(l){ return l.id; }).join();
    $("#navCount").textContent = t.qty; $("#navCount").hidden = !t.qty;
    $("#bbQty").textContent = qty; $("#sumQty").textContent = t.qty;
    $("#bbTotal").textContent = $("#sumTotal").textContent = fmt(t.sum);
    $("#bagForm").hidden = $("#bagList").hidden = !t.qty; $("#bagNone").hidden = t.qty > 0;
    $("#ticket").classList.toggle("full", t.qty > 0);
    $("#bar").classList.toggle("away", !t.qty || bagSeen);
    if (keys !== shown) {
      shown = keys;
      $("#bagList").innerHTML = t.lines.map(function(l){
        var nm = esc(l.f.item.name);
        return '<li data-id="' + l.id + '"><img src="' + l.f.item.img + '" width="56" height="56" alt=""><p>' + nm + '<small>' + esc(metaOf(l.f.cat).label) + '</small></p><b class="num"></b>' + stepper(l.id, nm, l.n) + '</li>';
      }).join("");
    }
    t.lines.forEach(function(l){
      var li = $('#bagList [data-id="' + l.id + '"]');
      li.querySelector("b").textContent = fmt(l.f.item.price * l.n); li.querySelector("output").textContent = l.n; li.querySelector("[data-add]").disabled = l.n >= MAX;
    });
  }

  var calmQ = matchMedia("(prefers-reduced-motion: reduce)");
  function bump(el){ if (el && el.animate && !calmQ.matches) el.animate([{transform:"scale(1.45)"}, {transform:"none"}], {duration:260, easing:"cubic-bezier(.22,1,.36,1)"}); }
  function change(id, d, from){
    var was = st.cart[id] || 0, n = Math.min(MAX, was + d), el = $('#list [data-id="' + id + '"]');
    if (n <= 0) delete st.cart[id]; else st.cart[id] = n;
    save(); renderBag();
    if (el) syncCard(el);
    if (from === "list" && el) {
      // o foco acompanha a troca entre "Adicionar" e o contador
      if (!was) el.querySelector(".step [data-add]").focus({preventScroll:true});
      else if (n <= 0) el.querySelector(".add").focus({preventScroll:true});
      bump(el.querySelector("output"));
    } else if (from === "bag") {
      if (n <= 0) $("#bagT").focus({preventScroll:true}); else bump($('#bagList [data-id="' + id + '"] output'));
    }
    bump($("#navCount"));
    if (n <= 0) toast(lookup(id).item.name + " saiu do carrinho", function(){ st.cart[id] = was; save(); renderBag(); syncAll(); });
    else if (n === MAX) toast("Máximo de " + MAX + " por item. Para mais, fale com a gente.");
  }
  function syncAll(){ document.querySelectorAll("#list .card").forEach(syncCard); }
  // Aviso rápido, com chance de desfazer
  var toastT = 0, undo = null;
  function toast(text, onUndo){
    clearTimeout(toastT); undo = onUndo || null;
    $("#toastText").textContent = text; $("#undo").hidden = !undo; $("#toast").classList.add("show");
    toastT = setTimeout(hideToast, 7000);
  }
  function hideToast(){ $("#toast").classList.remove("show"); undo = null; }
  $("#undo").addEventListener("click", function(){ if (undo) undo(); hideToast(); });
  // Outra aba mexeu no carrinho: acompanha
  addEventListener("storage", function(e){ if (e.key === KEY || e.key === null) { st.cart = load(); renderBag(); syncAll(); } });
  function onStep(from){ return function(e){
    var p = e.target.closest("[data-add]"), m = e.target.closest("[data-dec]");
    if (p) change(p.getAttribute("data-add"), 1, from); else if (m) change(m.getAttribute("data-dec"), -1, from);
  }; }
  $("#list").addEventListener("click", onStep("list"));
  $("#bagList").addEventListener("click", onStep("bag"));

  function pick(cat){
    st.cat = cat;
    document.querySelectorAll("#cats .chip").forEach(function(c){ c.setAttribute("aria-pressed", c.getAttribute("data-cat") === cat); });
    renderList();
  }
  $("#cats").addEventListener("click", function(e){ var b = e.target.closest("[data-cat]"); if (b) pick(b.getAttribute("data-cat")); });
  document.querySelectorAll("[data-go]").forEach(function(b){ b.addEventListener("click", function(){ pick(b.getAttribute("data-go")); $("#cardapio").scrollIntoView(); }); });

  // Setores: o navegador avisa qual seção está no meio da tela, sem cálculo a cada rolagem
  var links = [].slice.call(document.querySelectorAll("#nav a"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (!e.isIntersecting) return;
      links.forEach(function(a, i){
        if (a.getAttribute("href") === "#" + e.target.id) { a.setAttribute("aria-current", "true"); $("#nav").style.setProperty("--i", i); } else a.removeAttribute("aria-current");
      });
    }); }, {rootMargin:"-40% 0px -59% 0px"});
    links.forEach(function(a){ spy.observe($(a.getAttribute("href"))); });
    new IntersectionObserver(function(es){ bagSeen = es[es.length - 1].isIntersecting; $("#bar").classList.toggle("away", bagSeen || !totals().qty); }, {rootMargin:"0px 0px -30% 0px"}).observe($("#ticket"));
  }

  // Pedido: abre o WhatsApp com o resumo; quem envia é o cliente
  var fim = $("#fim"), url = "";
  // O botão voltar do celular fecha a janela, sem sair do site
  var lastTap = 0;
  function openFim(){ if (fim.open) return; lastTap = Date.now(); fim.showModal(); history.pushState({fim:1}, ""); }
  addEventListener("popstate", function(){ if (fim.open) fim.close(); });
  fim.addEventListener("close", function(){ if (history.state && history.state.fim) history.back(); if (!totals().qty) $("#carrinho").scrollIntoView(); });
  function openWa(){ window.open(url, "_blank", "noopener"); }
  function finish(title, text){
    $("#ask").hidden = true; $("#done").hidden = false;
    $("#doneT").textContent = title; $("#doneP").textContent = text;
    fim.setAttribute("aria-labelledby", "doneT");
    $("#drawBox").replaceChildren($("#drawT").content.cloneNode(true)); // recomeça o desenho
    openFim();
    $("#doneT").focus();
    st.cart = {}; save(); renderBag(); syncAll(); hideToast();
  }
  function check(input){
    var ok = input.value.trim().length >= (input.id === "addr" ? 6 : 2);
    input.setAttribute("aria-invalid", !ok); $("#" + input.id + "Err").hidden = ok; return ok;
  }
  ["name", "addr"].forEach(function(id){ $("#" + id).addEventListener("input", function(){ if (this.getAttribute("aria-invalid") === "true") check(this); }); });
  $("#bagForm").addEventListener("submit", function(e){
    e.preventDefault();
    var t = totals(); if (!t.qty || fim.open) return;
    var okN = check($("#name")), okA = check($("#addr"));
    if (!okN || !okA) { $(okN ? "#addr" : "#name").focus(); return; }
    var body = t.lines.map(function(l){ return l.n + "x " + l.f.item.name + " (" + metaOf(l.f.cat).label + ") - " + fmt(l.f.item.price * l.n); }).join("\n");
    url = WA + "?text=" + encodeURIComponent("Olá! Quero pedir:\n" + body + "\nTotal: " + fmt(t.sum) + "\n\nNome: " + $("#name").value.trim() + "\nEndereço de entrega: " + $("#addr").value.trim());
    openWa();
    $("#ask").hidden = false; $("#done").hidden = true; fim.setAttribute("aria-labelledby", "askT");
    openFim();
  });
  // Quem toca várias vezes seguidas não confirma sem querer: a janela só aceita toque após 0,7 s de pausa
  $("#ask").addEventListener("click", function(e){
    var now = Date.now(), fast = now - lastTap < 700; lastTap = now;
    if (fast) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  $("#again").addEventListener("click", openWa);
  $("#sent").addEventListener("click", function(){ finish("Pedido enviado", "A Brothers confirma o valor, a entrega e o pagamento pelo WhatsApp."); });
  fim.addEventListener("click", function(e){ if (e.target.closest("[data-close]")) fim.close(); });
  // Quando houver pagamento online, basta disparar: document.dispatchEvent(new Event("brothers:pago"))
  document.addEventListener("brothers:pago", function(){ finish("Pedido pago", "Recebemos seu pagamento. Seu pedido já vai para o forno."); });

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

  renderCats(); renderList(); renderBag();
})();
