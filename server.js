require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = (process.env.BOT_TOKEN || "").trim();
const ADMIN_CHAT_ID = (process.env.ADMIN_CHAT_ID || "5403046064").trim();
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || "").trim();
const SESSION_SECRET = (process.env.SESSION_SECRET || "").trim();

const DATA_DIR = path.join(__dirname, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const SESSION_COOKIE = "el_azyk_admin";
const SESSION_TTL = 8 * 60 * 60 * 1000;

app.disable("x-powered-by");
app.use(express.json({ limit: "8mb" }));

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function readOrders(){ return readJson(ORDERS_FILE, []); }
function readProducts(){ return readJson(PRODUCTS_FILE, []); }
function readSettings(){ return readJson(SETTINGS_FILE, {freeFrom:3000,fee:150}); }
function writeSettings(settings){ fs.mkdirSync(DATA_DIR,{recursive:true}); const tmp=SETTINGS_FILE+".tmp"; fs.writeFileSync(tmp,JSON.stringify(settings,null,2),"utf8"); fs.renameSync(tmp,SETTINGS_FILE); }
function writeProducts(products){
  fs.mkdirSync(DATA_DIR,{recursive:true});
  const tmp=PRODUCTS_FILE+".tmp";
  fs.writeFileSync(tmp,JSON.stringify(products,null,2),"utf8");
  fs.renameSync(tmp,PRODUCTS_FILE);
}
function saveOrder(order){
  fs.mkdirSync(DATA_DIR,{recursive:true});
  const all=readOrders(); all.unshift(order);
  const tmp=ORDERS_FILE+".tmp";
  fs.writeFileSync(tmp,JSON.stringify(all,null,2),"utf8");
  fs.renameSync(tmp,ORDERS_FILE);
}
async function telegram(method,payload={}){
  if(!BOT_TOKEN) throw new Error("BOT_TOKEN йўқ: .env файлини текширинг.");
  const response=await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`,{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)
  });
  const result=await response.json();
  if(!response.ok||!result.ok) throw new Error(`Telegram ${result.error_code||response.status}: ${result.description||"Unknown error"}`);
  return result.result;
}
function formatOrder(o){
  const lines=o.items.map((x,i)=>`${i+1}. ${x.name} × ${x.qty} = ${Number(x.price||0)*Number(x.qty||0)} сом`);
  return ["🛒 ЯҢЫ ЗАКАЗ — ЭЛ АЗЫК",`🆔 ${o.id}`,`👤 Аты: ${o.name}`,`📞 Телефон: ${o.phone}`,`📍 Дарек: ${o.address}`,"",...lines,"",`🚚 Жеткирүү: ${Number(o.delivery||0)} сом`,`💰 ЖАЛПЫ: ${Number(o.total||0)} сом`,`💱 Валюта: ${o.currency||"KGS"}`,o.comment?`📝 Кошумча: ${o.comment}`:""].filter(Boolean).join("\n");
}
function safeEqual(a,b){
  const aa=Buffer.from(String(a)); const bb=Buffer.from(String(b));
  return aa.length===bb.length && crypto.timingSafeEqual(aa,bb);
}
function sign(value){ return crypto.createHmac("sha256",SESSION_SECRET).update(value).digest("hex"); }
function makeSession(){
  const payload=Buffer.from(JSON.stringify({exp:Date.now()+SESSION_TTL,nonce:crypto.randomBytes(12).toString("hex")})).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
function validSession(token){
  if(!token||!ADMIN_PASSWORD||!SESSION_SECRET) return false;
  const parts=token.split(".");
  if(parts.length!==2||!safeEqual(sign(parts[0]),parts[1])) return false;
  try { const data=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8")); return data.exp>Date.now(); }
  catch { return false; }
}
function getCookie(req,name){
  const header=req.headers.cookie||"";
  for(const part of header.split(";")){
    const [key,...value]=part.trim().split("=");
    if(key===name) return decodeURIComponent(value.join("="));
  }
  return "";
}
function requireAdmin(req,res,next){
  if(validSession(getCookie(req,SESSION_COOKIE))) return next();
  return res.status(401).json({ok:false,error:"Администратор сифатида кириш керак."});
}
const loginAttempts=new Map();
app.post("/api/admin/login",(req,res)=>{
  const ip=req.ip||req.socket.remoteAddress||"unknown";
  const now=Date.now();
  const state=loginAttempts.get(ip)||{count:0,until:0};
  if(state.until>now) return res.status(429).json({ok:false,error:"Кўп уриниш бўлди. Бироздан кейин қайта урининг."});
  if(!ADMIN_PASSWORD||!SESSION_SECRET) return res.status(503).json({ok:false,error:"Серверда ADMIN_PASSWORD ва SESSION_SECRET созланмаган."});
  if(!safeEqual(req.body?.password||"",ADMIN_PASSWORD)){
    state.count++;
    if(state.count>=5){state.count=0;state.until=now+10*60*1000;}
    loginAttempts.set(ip,state);
    return res.status(401).json({ok:false,error:"Пароль нотўғри."});
  }
  loginAttempts.delete(ip);
  const secure=process.env.NODE_ENV==="production" ? "; Secure" : "";
  res.setHeader("Set-Cookie",`${SESSION_COOKIE}=${encodeURIComponent(makeSession())}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL/1000}${secure}`);
  res.json({ok:true});
});
app.get("/api/admin/session",(req,res)=>res.json({ok:validSession(getCookie(req,SESSION_COOKIE))}));
app.post("/api/admin/logout",(req,res)=>{
  res.setHeader("Set-Cookie",`${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${process.env.NODE_ENV==="production"?"; Secure":""}`);
  res.json({ok:true});
});

// Only explicitly public site files are served. Secrets, server code and JSON storage stay private.
app.get("/",(_req,res)=>res.sendFile(path.join(__dirname,"index.html")));
app.get("/index.html",(_req,res)=>res.sendFile(path.join(__dirname,"index.html")));
app.get("/style.css",(_req,res)=>res.sendFile(path.join(__dirname,"style.css")));
app.get("/app.js",(_req,res)=>res.sendFile(path.join(__dirname,"app.js")));
app.use("/uploads",express.static(UPLOAD_DIR,{dotfiles:"deny",index:false,fallthrough:false}));

app.get("/api/health",(_req,res)=>res.json({ok:true,service:"EL AZYK",storage:"local-file",telegramConfigured:Boolean(BOT_TOKEN)}));
app.get("/api/telegram-test",requireAdmin,async(_req,res)=>{
  try{
    const sent=await telegram("sendMessage",{chat_id:ADMIN_CHAT_ID,text:"✅ EL AZYK: Telegram алоқа тести муваффақиятли."});
    console.log("TELEGRAM_TEST_OK:",sent.message_id);
    res.json({ok:true,telegramSent:true,message:"Тест хабари Telegram'га юборилди."});
  }catch(e){
    console.error("TELEGRAM_TEST_FAILED:",e.message);
    res.status(502).json({ok:false,telegramSent:false,error:e.message});
  }
});
app.get("/api/products",(_req,res)=>res.json({ok:true,products:readProducts()}));
app.get("/api/settings",(_req,res)=>res.json({ok:true,settings:readSettings()}));
app.post("/api/settings",requireAdmin,(req,res)=>{ const s=req.body?.settings; if(!s||!Number.isFinite(Number(s.freeFrom))||!Number.isFinite(Number(s.fee))||Number(s.freeFrom)<0||Number(s.fee)<0) return res.status(400).json({ok:false,error:"Созламалар нотўғри."}); try{writeSettings({freeFrom:Number(s.freeFrom),fee:Number(s.fee)});res.json({ok:true});}catch(e){console.error("SETTINGS_SAVE_FAILED:",e.message);res.status(500).json({ok:false,error:"Созламалар сақланмади."});} });
app.post("/api/products",requireAdmin,(req,res)=>{
  const products=req.body&&req.body.products;
  if(!Array.isArray(products)) return res.status(400).json({ok:false,error:"Маҳсулотлар рўйхати нотўғри."});
  if(products.length>2000) return res.status(413).json({ok:false,error:"Товарлар сони жуда кўп."});
  try{writeProducts(products);console.log("PRODUCTS_SAVED:",products.length);return res.json({ok:true,count:products.length});}
  catch(e){console.error("PRODUCTS_SAVE_FAILED:",e.message);return res.status(500).json({ok:false,error:"Маҳсулотларни сақлаб бўлмади."});}
});
app.get("/api/orders",requireAdmin,(_req,res)=>res.json({ok:true,orders:readOrders()}));
app.post("/api/upload-image",requireAdmin,(req,res)=>{
  try{
    const body=req.body||{};
    const match=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.dataUrl||"");
    if(!match) return res.status(400).json({ok:false,error:"Фақат PNG, JPG ёки WEBP расм юкланг."});
    const mime=match[1],ext=mime==="image/png"?"png":mime==="image/webp"?"webp":"jpg";
    const buffer=Buffer.from(match[2],"base64");
    if(!buffer.length||buffer.length>5*1024*1024) return res.status(413).json({ok:false,error:"Расм ҳажми 5 MB дан ошмаслиги керак."});
    fs.mkdirSync(UPLOAD_DIR,{recursive:true});
    const filename=`${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR,filename),buffer);
    console.log("PRODUCT_IMAGE_UPLOADED:",filename,buffer.length);
    return res.status(201).json({ok:true,imageUrl:`/uploads/${filename}`});
  }catch(err){console.error("IMAGE_UPLOAD_FAILED:",err.message);return res.status(500).json({ok:false,error:"Расмни сақлашда хатолик юз берди."});}
});
app.post("/api/order",async(req,res)=>{
  console.log("ORDER_REQUEST_RECEIVED:",new Date().toISOString());
  const b=req.body||{};
  if(!b.name||!b.phone||!b.address||!Array.isArray(b.items)||!b.items.length)
    return res.status(400).json({ok:false,error:"Исм, телефон, манзил ва товарлар керак."});
  if(String(b.name).length>120||String(b.phone).length>40||String(b.address).length>500||String(b.comment||"").length>1000||b.items.length>100)
    return res.status(400).json({ok:false,error:"Буюртма маълумотлари меъёрдан ошди."});
  const order={...b,id:`EA-${Date.now()}`,createdAt:new Date().toISOString()};
  try{saveOrder(order);}catch(e){console.error("ORDER_SAVE_FAILED:",e);return res.status(500).json({ok:false,error:"Буюртма сақланмади."});}
  try{
    await telegram("sendMessage",{chat_id:ADMIN_CHAT_ID,text:formatOrder(order)});
    console.log(`ORDER ${order.id}: saved + sent to Telegram`);
    return res.status(201).json({ok:true,saved:true,telegramSent:true,orderId:order.id});
  }catch(e){
    console.error("TELEGRAM_SEND_FAILED:",e.message);
    return res.status(202).json({ok:true,saved:true,telegramSent:false,orderId:order.id,warning:e.message});
  }
});

app.listen(PORT,async()=>{
  console.log(`EL AZYK server listening on port ${PORT}`);
  if(!ADMIN_PASSWORD||!SESSION_SECRET) console.error("ADMIN_PASSWORD ёки SESSION_SECRET .env да йўқ — админ кириши ишламайди.");
  if(!BOT_TOKEN){console.error("TELEGRAM TOKEN ЙЎҚ: .env ичида BOT_TOKEN=... бўлиши керак.");return;}
  try{const me=await telegram("getMe");console.log(`TELEGRAM OK: @${me.username}`);}
  catch(e){console.error("TELEGRAM TOKEN CHECK FAILED:",e.message);console.error("Токенни чатга юборманг. Агар 404 бўлса, токен нотўғри ёки бекор қилинган.");}
});
