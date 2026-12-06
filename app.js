const $=s=>document.querySelector(s);
const defaultProducts=[
{id:1,name:{ky:"Сүт 1 л",ru:"Молоко 1 л",uz:"Сут 1 л"},price:75,category:"dairy",emoji:"🥛"},
{id:2,name:{ky:"Нан",ru:"Хлеб",uz:"Нон"},price:30,category:"food",emoji:"🍞"},
{id:3,name:{ky:"Жумуртка (10 даана)",ru:"Яйца (10 шт.)",uz:"Тухум (10 дона)"},price:110,category:"food",emoji:"🥚"},
{id:4,name:{ky:"Алма 1 кг",ru:"Яблоки 1 кг",uz:"Олма 1 кг"},price:90,category:"food",emoji:"🍎"},
{id:5,name:{ky:"Суу 1.5 л",ru:"Вода 1.5 л",uz:"Сув 1.5 л"},price:35,category:"drinks",emoji:"💧"},
{id:6,name:{ky:"Чай",ru:"Чай",uz:"Чой"},price:120,category:"drinks",emoji:"🍵"},
{id:7,name:{ky:"Май 1 л",ru:"Масло 1 л",uz:"Ёғ 1 л"},price:160,category:"food",emoji:"🫒"},
{id:8,name:{ky:"Самын",ru:"Мыло",uz:"Совун"},price:45,category:"household",emoji:"🧼"}
];
const dict={
ky:{admin:"Админ",fresh:"КҮНДӨЛҮК ЖАҢЫ ЖАНА САПАТТУУ",heroTitle:"Керектүү азыктын баары — бир жерде!",heroText:"Сүйүктүү товарларыңызды тандаңыз. Биз сизге жеткирип беребиз.",shopNow:"Азыр сатып алуу",deliveryBenefit:"Ыңгайлуу жеткирүү",deliverySub:"Эшигиңизге чейин",quality:"Сапаттуу товарлар",qualitySub:"Күн сайын тандалган",easyOrder:"Оңой заказ",easySub:"Бир нече кадамда",catalogLabel:"БИЗДИН ТОВАРЛАР",catalog:"Каталог",search:"Товар издөө...",footer:"Жакшы азык — жакшы күн!",yourCart:"Сиздин себетиңиз",total:"Жалпы сумма",checkout:"Заказ берүү",checkoutTitle:"Заказды тариздөө",fullName:"Атыңыз",phone:"Телефон",address:"Жеткирүү дареги",comment:"Кошумча маалымат",confirmOrder:"Заказды ырастоо",demoNote:"Буюртма серверда сақланади ва администраторга юборилади.",adminPanel:"Администратор панели",productsTab:"Товарлар",settingsTab:"Жөндөөлөр",ordersTab:"Заказдар",productName:"Товардын аты",price:"Баасы (сом)",category:"Категория",image:"Сүрөт URL (кааласаңыз)",saveProduct:"Товарды сактоо",freeFrom:"Канча сомдон баштап доставка бекер?",deliveryFee:"Доставка акысы (сом)",saveSettings:"Жөндөөнү сактоо",settingsNote:"Баштапкы чектер мисал катары коюлган. Өзүңүздүн бааңызды киргизиңиз.",all:"Баары",food:"Азык-түлүк",drinks:"Суусундуктар",dairy:"Сүт азыктары",household:"Үй-тиричилик",add:"Кошуу",empty:"Товар табылган жок",emptyCart:"Себет бош",freeDelivery:"Сизге доставка бекер!",needMore:"Дагы {n} сом кошсоңуз, доставка бекер болот.",deliveryCost:"Доставка: {n} сом",saved:"Сакталды",added:"Себетке кошулду",orderSuccess:"Заказыңыз серверде сакталды!",noOrders:"Азырынча заказ жок",edit:"Өзгөртүү",delete:"Өчүрүү"},
ru:{admin:"Админ",fresh:"СВЕЖИЕ И КАЧЕСТВЕННЫЕ ПРОДУКТЫ",heroTitle:"Всё необходимое — в одном месте!",heroText:"Выбирайте любимые товары. Мы доставим их вам.",shopNow:"Перейти к покупкам",deliveryBenefit:"Удобная доставка",deliverySub:"До вашей двери",quality:"Качественные товары",qualitySub:"Отбор каждый день",easyOrder:"Простой заказ",easySub:"Всего несколько шагов",catalogLabel:"НАШИ ТОВАРЫ",catalog:"Каталог",search:"Поиск товара...",footer:"Хорошие продукты — хороший день!",yourCart:"Ваша корзина",total:"Итого",checkout:"Оформить заказ",checkoutTitle:"Оформление заказа",fullName:"Ваше имя",phone:"Телефон",address:"Адрес доставки",comment:"Комментарий",confirmOrder:"Подтвердить заказ",demoNote:"Заказ сохраняется на сервере и отправляется администратору.",adminPanel:"Панель администратора",productsTab:"Товары",settingsTab:"Настройки",ordersTab:"Заказы",productName:"Название товара",price:"Цена (сом)",category:"Категория",image:"URL изображения (необязательно)",saveProduct:"Сохранить товар",freeFrom:"Бесплатная доставка от какой суммы?",deliveryFee:"Стоимость доставки (сом)",saveSettings:"Сохранить настройки",settingsNote:"Начальные значения указаны для примера. Установите свои суммы.",all:"Все",food:"Продукты",drinks:"Напитки",dairy:"Молочные продукты",household:"Для дома",add:"Добавить",empty:"Товары не найдены",emptyCart:"Корзина пуста",freeDelivery:"Для вас доставка бесплатна!",needMore:"Добавьте ещё {n} сом — доставка будет бесплатной.",deliveryCost:"Доставка: {n} сом",saved:"Сохранено",added:"Добавлено в корзину",orderSuccess:"Заказ сохранён на сервере!",noOrders:"Пока нет заказов",edit:"Изменить",delete:"Удалить"},
uz:{admin:"Админ",fresh:"HAR KUNI YANGI VA SIFATLI",heroTitle:"Kerakli mahsulotlarning barchasi — bir joyda!",heroText:"Sevimli mahsulotlaringizni tanlang. Biz yetkazib beramiz.",shopNow:"Xarid qilish",deliveryBenefit:"Qulay yetkazib berish",deliverySub:"Eshigingizgacha",quality:"Sifatli mahsulotlar",qualitySub:"Har kuni saralangan",easyOrder:"Oson buyurtma",easySub:"Bir necha qadamda",catalogLabel:"BIZNING MAHSULOTLAR",catalog:"Katalog",search:"Mahsulot qidirish...",footer:"Yaxshi mahsulot — yaxshi kun!",yourCart:"Savatingiz",total:"Jami",checkout:"Buyurtma berish",checkoutTitle:"Buyurtmani rasmiylashtirish",fullName:"Ismingiz",phone:"Telefon",address:"Yetkazib berish manzili",comment:"Qo‘shimcha izoh",confirmOrder:"Buyurtmani tasdiqlash",demoNote:"Buyurtma serverda saqlanadi va administratorga yuboriladi.",adminPanel:"Administrator paneli",productsTab:"Mahsulotlar",settingsTab:"Sozlamalar",ordersTab:"Buyurtmalar",productName:"Mahsulot nomi",price:"Narxi (som)",category:"Kategoriya",image:"Rasm URL (ixtiyoriy)",saveProduct:"Mahsulotni saqlash",freeFrom:"Qancha so‘mdan boshlab yetkazish bepul?",deliveryFee:"Yetkazib berish narxi (som)",saveSettings:"Sozlamalarni saqlash",settingsNote:"Boshlang‘ich qiymatlar namuna uchun. O‘zingizga mos summalarni kiriting.",all:"Barchasi",food:"Oziq-ovqat",drinks:"Ichimliklar",dairy:"Sut mahsulotlari",household:"Uy-ro‘zg‘or",add:"Qo‘shish",empty:"Mahsulot topilmadi",emptyCart:"Savat bo‘sh",freeDelivery:"Siz uchun yetkazib berish bepul!",needMore:"Yana {n} som qo‘shsangiz, yetkazib berish bepul bo‘ladi.",deliveryCost:"Yetkazib berish: {n} som",saved:"Saqlandi",added:"Savatga qo‘shildi",orderSuccess:"Buyurtma serverda saqlandi!",noOrders:"Hozircha buyurtma yo‘q",edit:"O‘zgartirish",delete:"O‘chirish"}
};
let adminAuthenticated=false;
let lang=localStorage.lang||"ky", products=JSON.parse(localStorage.products||"null")||defaultProducts, cart=JSON.parse(localStorage.cart||"{}"), orders=JSON.parse(localStorage.orders||"[]"), settings=JSON.parse(localStorage.settings||"null")||{freeFrom:3000,fee:150}, activeCat="all";
const t=k=>dict[lang][k]||k, money=n=>Math.round(n).toLocaleString("ru-RU")+" сом", pname=p=>typeof p.name==="object"?(p.name[lang]||p.name.ky):p.name;
function save(){localStorage.products=JSON.stringify(products);localStorage.cart=JSON.stringify(cart);localStorage.orders=JSON.stringify(orders);localStorage.settings=JSON.stringify(settings)}
async function saveProductsToServer(){const r=await fetch("/api/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({products})});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||`HTTP ${r.status}`);}
async function loadSharedProducts(){try{const r=await fetch("/api/products");const d=await r.json();if(!r.ok||!d.ok)throw new Error("Маҳсулотлар сервердан олинмади.");if(Array.isArray(d.products)&&d.products.length){products=d.products;localStorage.products=JSON.stringify(products);}const sr=await fetch("/api/settings");const sd=await sr.json();if(sr.ok&&sd.ok&&sd.settings){settings=sd.settings;localStorage.settings=JSON.stringify(settings);}renderProducts();renderCart();renderAdmin();}catch(e){console.error("Shared products:",e);}}

function applyLang(){document.documentElement.lang=lang;$("#language").value=lang;document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));renderCategories();renderProducts();renderCart();renderAdmin()}
function renderCategories(){let cats=["all","food","drinks","dairy","household"];$("#categories").innerHTML=cats.map(c=>`<button class="category ${activeCat===c?"active":""}" data-cat="${c}">${t(c)}</button>`).join("");$("#categories").querySelectorAll("button").forEach(b=>b.onclick=()=>{activeCat=b.dataset.cat;renderCategories();renderProducts()})}
function renderProducts(){let q=$("#search").value.toLowerCase();let list=products.filter(p=>(activeCat==="all"||p.category===activeCat)&&pname(p).toLowerCase().includes(q));$("#products").innerHTML=list.length?list.map(p=>`<article class="product"><div class="product-img">${p.image?`<img src="${escapeHtml(p.image)}" alt="">`:p.emoji||"🛍️"}</div><h3>${escapeHtml(pname(p))}</h3><div class="product-meta"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}">+ ${t("add")}</button></div></article>`).join(""):`<div class="empty">${t("empty")}</div>`;$("#products").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{cart[b.dataset.add]=(cart[b.dataset.add]||0)+1;save();renderCart();toast(t("added"))})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function subtotal(){return Object.entries(cart).reduce((s,[id,n])=>s+(products.find(p=>p.id==id)?.price||0)*n,0)}
function delivery(){return subtotal()===0?0:(subtotal()>=settings.freeFrom?0:settings.fee)}
function renderCart(){let entries=Object.entries(cart).filter(([id,n])=>n>0&&products.some(p=>p.id==id));$("#cartCount").textContent=entries.reduce((s,[,n])=>s+n,0);$("#cartItems").innerHTML=entries.length?entries.map(([id,n])=>{let p=products.find(x=>x.id==id);return `<div class="cart-row"><div><strong>${escapeHtml(pname(p))}</strong><small>${money(p.price)} × ${n}</small></div><div class="qty"><button data-dec="${id}">−</button><b>${n}</b><button data-inc="${id}">+</button></div></div>`}).join(""):`<p class="empty">${t("emptyCart")}</p>`;$("#cartItems").querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>changeQty(b.dataset.inc,1));$("#cartItems").querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>changeQty(b.dataset.dec,-1));$("#cartTotal").textContent=money(subtotal()+delivery());$("#checkoutTotal").textContent=money(subtotal()+delivery());let msg=subtotal()>=settings.freeFrom?t("freeDelivery"):t("needMore").replace("{n}",money(settings.freeFrom-subtotal()));if(subtotal()>0&&delivery()>0)msg+=" "+t("deliveryCost").replace("{n}",settings.fee);$("#deliveryMessage").textContent=subtotal()?msg:"";$("#checkoutOpen").disabled=!entries.length}
function changeQty(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];save();renderCart()}
function showOverlay(id){$( "#"+id).classList.add("open")}function close(id){$("#"+id).classList.remove("open")}
function toast(s){let el=$("#toast");el.textContent=s;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}

function showImagePreview(src){const box=$("#imagePreview");if(!box)return;box.innerHTML=src?`<img src="${escapeHtml(src)}" alt="Товар расми" style="max-width:150px;max-height:110px;object-fit:contain;border-radius:10px;border:1px solid #dce8df;padding:4px">`:"Расм танланмаган";}
$("#productForm").elements.imageFile.onchange=e=>{const file=e.target.files[0];if(!file){showImagePreview($("#productForm").elements.image.value);return;}if(!["image/png","image/jpeg","image/webp"].includes(file.type)){toast("PNG, JPG ёки WEBP расм танланг.");e.target.value="";return;}if(file.size>5*1024*1024){toast("Расм 5 MB дан кичик бўлиши керак.");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>showImagePreview(reader.result);reader.readAsDataURL(file);};

$("#language").onchange=e=>{lang=e.target.value;localStorage.lang=lang;applyLang()};$("#search").oninput=renderProducts;$("#cartOpen").onclick=()=>showOverlay("cartOverlay");async function openAdmin(){
  try{
    const check=await fetch("/api/admin/session");
    const state=await check.json();
    adminAuthenticated=!!state.ok;
  }catch(_e){adminAuthenticated=false;}
  if(!adminAuthenticated){
    const password=window.prompt("Администратор паролини киритинг:");
    if(password===null)return;
    try{
      const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
      const result=await response.json();
      if(!response.ok||!result.ok){toast(result.error||"Кириш амалга ошмади.");return;}
      adminAuthenticated=true;
    }catch(err){toast("Серверга уланишда хатолик: "+err.message);return;}
  }
  try {
    const pr=await fetch("/api/products");
    const pd=await pr.json();
    if(pr.ok && pd.ok && Array.isArray(pd.products) && pd.products.length===0) await saveProductsToServer();
  } catch(err) { console.error("Initial product sync:",err); }
  renderAdmin();showOverlay("adminOverlay");
}
$("#adminOpen").onclick=openAdmin;
$("#adminLogout").onclick=async()=>{
  try{await fetch("/api/admin/logout",{method:"POST"});}catch(_e){}
  adminAuthenticated=false;close("adminOverlay");toast("Админ панелидан чиқдингиз.");
};document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>close(b.dataset.close));document.querySelectorAll(".overlay").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)close(o.id)}));$("#checkoutOpen").onclick=()=>{if(subtotal()){close("cartOverlay");renderCart();showOverlay("checkoutOverlay")}};
$("#checkoutForm").onsubmit=async e=>{
  e.preventDefault();
  const submitButton=e.submitter || $("#checkoutForm").querySelector('button[type="submit"]');
  if(submitButton && submitButton.disabled) return;
  if(submitButton){submitButton.disabled=true;submitButton.textContent="Юборилмоқда...";}
  toast("Буюртма юборилмоқда...");
  if(!Object.keys(cart).length){toast(t("emptyCart"));if(submitButton){submitButton.disabled=false;submitButton.textContent=t("confirmOrder");}return;}
  const data=Object.fromEntries(new FormData(e.target));
  const order={date:new Date().toLocaleString(),...data,items:Object.entries(cart).map(([id,n])=>{const p=products.find(x=>x.id==id);return p?{name:pname(p),qty:n,price:p.price}:null;}).filter(Boolean),total:subtotal()+delivery(),delivery:delivery(),currency:"KGS"};
  if(!order.name||!order.phone||!order.address||!order.items.length){toast("Исм, телефон ва манзилни тўлдиринг.");if(submitButton){submitButton.disabled=false;submitButton.textContent=t("confirmOrder");}return;}
  const waWindow=window.open("about:blank","_blank");
  let result={};
  try{
    const controller = new AbortController();
    const requestTimer = setTimeout(() => controller.abort(), 20000);
    let r;
    try {
      r = await fetch("/api/order", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(order),
        signal: controller.signal
      });
    } finally {
      clearTimeout(requestTimer);
    }
    try{result=await r.json();}catch(_e){}
    if(!r.ok||result.ok===false)throw new Error(result.error||`HTTP ${r.status}`);
  }catch(err){
    if(waWindow)waWindow.close();
    console.error("Order submit error:",err);
    const message = err.name === "AbortError"
      ? "Сервер 20 сония ичида жавоб бермади. CMD натижасини текширинг."
      : (err.message || "серверга уланмади");
    toast("ХАТО: " + message);
    if(submitButton){submitButton.disabled=false;submitButton.textContent=t("confirmOrder");}
    return;
  }
  orders.unshift(order);cart={};save();renderCart();e.target.reset();close("checkoutOverlay");
  if(result.telegramSent===false){
    console.error("Telegram delivery failed:",result.warning||"Unknown Telegram error");
    toast("Буюртма сақланди, лекин Telegramга бормади: "+(result.warning||"хатолик"));
  }else{
    toast(t("orderSuccess") + (result.orderId ? " №" + result.orderId : ""));
  }
  const lines=order.items.map(i=>`${i.name} × ${i.qty} — ${i.price*i.qty} сом`).join("\\n");
  const msg=`ЭЛ АЗЫК заказ\\nАты: ${order.name}\\nТелефон: ${order.phone}\\nДарек: ${order.address}\\n${lines}\\nЖеткирүү: ${order.delivery} сом\\nЖалпы: ${order.total} сом`;
  if(waWindow)waWindow.location.href="https://wa.me/996220936251?text="+encodeURIComponent(msg);
  if(submitButton){submitButton.disabled=false;submitButton.textContent=t("confirmOrder");}
};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".tab-content").forEach(x=>x.classList.add("hidden"));$("#tab-"+b.dataset.tab).classList.remove("hidden");renderAdmin()});
async function loadServerOrders(){try{const r=await fetch("/api/orders");const d=await r.json();if(r.ok&&d.ok&&Array.isArray(d.orders)){orders=d.orders;localStorage.orders=JSON.stringify(orders);const box=$("#ordersList");if(box)box.innerHTML=orders.length?orders.map(o=>`<div class="order-card"><b>${escapeHtml(o.name)}</b> · ${escapeHtml(o.phone)}<br>${escapeHtml(o.address)}<br>${(o.items||[]).map(i=>escapeHtml(i.name)+" × "+i.qty).join(", ")}<br><b>${money(o.total)}</b> · ${o.date||o.createdAt||""}<br><small>${escapeHtml(o.id||"")}</small></div>`).join(""):`<p class="fine-print">${t("noOrders")}</p>`;}}catch(e){console.error("Orders load:",e)}}
function renderAdmin(){let list=$("#adminProductList");if(!list||!adminAuthenticated)return;loadServerOrders();list.innerHTML=products.map(p=>`<div class="admin-item"><span><b>${escapeHtml(pname(p))}</b><br>${money(p.price)}</span><span><button class="edit" data-edit="${p.id}">${t("edit")}</button><button class="delete" data-delete="${p.id}">${t("delete")}</button></span></div>`).join("");list.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{let p=products.find(x=>x.id==b.dataset.edit),f=$("#productForm");f.elements.id.value=p.id;f.elements.name.value=pname(p);f.elements.price.value=p.price;f.elements.category.value=p.category;f.elements.image.value=p.image||"";f.elements.imageFile.value="";showImagePreview(p.image||"");f.scrollIntoView({behavior:"smooth"})});list.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{products=products.filter(p=>p.id!=b.dataset.delete);delete cart[b.dataset.delete];save();saveProductsToServer().catch(err=>toast("Серверга сақланмади: "+err.message));renderProducts();renderCart();renderAdmin()});$("#freeDelivery").value=settings.freeFrom;$("#deliveryFee").value=settings.fee;$("#ordersList").innerHTML=orders.length?orders.map(o=>`<div class="order-card"><b>${escapeHtml(o.name)}</b> · ${escapeHtml(o.phone)}<br>${escapeHtml(o.address)}<br>${o.items.map(i=>escapeHtml(i.name)+" × "+i.qty).join(", ")}<br><b>${money(o.total)}</b> · ${o.date}</div>`).join(""):`<p class="fine-print">${t("noOrders")}</p>`}
$("#productForm").onsubmit=async e=>{
  e.preventDefault();const f=e.target,id=f.elements.id.value,old=products.find(x=>x.id==id);let imageUrl=f.elements.image.value.trim();const file=f.elements.imageFile.files[0];
  if(file){if(!["image/png","image/jpeg","image/webp"].includes(file.type)){toast("PNG, JPG ёки WEBP расм танланг.");return;}if(file.size>5*1024*1024){toast("Расм 5 MB дан кичик бўлиши керак.");return;}toast("Расм серверга юкланмоқда...");try{const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("Расмни ўқиб бўлмади."));reader.readAsDataURL(file);});const response=await fetch("/api/upload-image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({dataUrl})});const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||`HTTP ${response.status}`);imageUrl=result.imageUrl;}catch(err){toast("Расм юкланмади: "+err.message);return;}}
  let p={id:id?Number(id):Date.now(),name:old?old.name:{ky:f.elements.name.value,ru:f.elements.name.value,uz:f.elements.name.value},price:Number(f.elements.price.value),category:f.elements.category.value,image:imageUrl,emoji:old?.emoji||"🛍️"};
  if(old){if(typeof p.name==="object")p.name[lang]=f.elements.name.value;else p.name=f.elements.name.value;products=products.map(x=>x.id==p.id?p:x);}else{p.name={ky:f.elements.name.value,ru:f.elements.name.value,uz:f.elements.name.value};products.push(p);}
  save();try{await saveProductsToServer();}catch(err){toast("Маҳсулот шу браузерда сақланди, серверга сақланмади: "+err.message);return;}f.reset();f.elements.id.value="";showImagePreview("");renderProducts();renderAdmin();toast(t("saved"));
};
$("#saveSettings").onclick=async()=>{settings.freeFrom=Math.max(0,Number($("#freeDelivery").value)||0);settings.fee=Math.max(0,Number($("#deliveryFee").value)||0);save();try{const r=await fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({settings})});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||`HTTP ${r.status}`);renderCart();toast(t("saved"));}catch(err){toast("Созламалар серверга сақланмади: "+err.message);}};
applyLang();
loadSharedProducts();
