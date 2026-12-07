require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { createClient } = require("@supabase/supabase-js");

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
const BUCKET = "product-images";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim();
const SUPABASE_SECRET_KEY = (process.env.SUPABASE_SECRET_KEY || "").trim();
const supabase = SUPABASE_URL && SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

app.disable("x-powered-by");
app.use(express.json({ limit: "8mb" }));

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function localOrders() { return readJson(ORDERS_FILE, []); }
function localProducts() { return readJson(PRODUCTS_FILE, []); }
function localSettings() { return readJson(SETTINGS_FILE, { freeFrom: 3000, fee: 150 }); }
function writeLocal(file, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), "utf8");
  fs.renameSync(tmp, file);
}
async function readOrders() {
  if (!supabase) return localOrders();
  const { data, error } = await supabase.from("orders").select("data").order("created_at", { ascending: false }).limit(5000);
  if (error) throw error;
  return (data || []).map(row => row.data);
}
async function readProducts() {
  if (!supabase) return localProducts();
  const { data, error } = await supabase.from("products").select("data").order("updated_at", { ascending: false }).limit(2000);
  if (error) throw error;
  return (data || []).map(row => row.data);
}
async function readSettings() {
  if (!supabase) return localSettings();
  const { data, error } = await supabase.from("settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw error;
  return data?.data || { freeFrom: 3000, fee: 150 };
}
async function writeProducts(products) {
  if (!supabase) return writeLocal(PRODUCTS_FILE, products);
  const { error: deleteError } = await supabase.from("products").delete().neq("id", "__none__");
  if (deleteError) throw deleteError;
  if (products.length) {
    const rows = products.map(p => ({ id: String(p.id), data: p, updated_at: new Date().toISOString() }));
    const { error } = await supabase.from("products").insert(rows);
    if (error) throw error;
  }
}
async function writeSettings(settings) {
  if (!supabase) return writeLocal(SETTINGS_FILE, settings);
  const { error } = await supabase.from("settings").upsert({ id: 1, data: settings, updated_at: new Date().toISOString() });
  if (error) throw error;
}
async function saveOrder(order) {
  if (!supabase) {
    const all = localOrders();
    all.unshift(order);
    return writeLocal(ORDERS_FILE, all);
  }
  const { error } = await supabase.from("orders").insert({ id: String(order.id), data: order });
  if (error) throw error;
}
async function migrateLocalData() {
  if (!supabase) return;
  const [p, o, s] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("settings").select("id").eq("id", 1).maybeSingle()
  ]);
  if (p.error) throw p.error;
  if (o.error) throw o.error;
  if (s.error) throw s.error;
  const products = localProducts();
  if ((p.count || 0) === 0 && products.length) {
    const { error } = await supabase.from("products").insert(products.map(x => ({ id: String(x.id), data: x })));
    if (error) throw error;
    console.log("SUPABASE_MIGRATED_PRODUCTS:", products.length);
  }
  const orders = localOrders();
  if ((o.count || 0) === 0 && orders.length) {
    const { error } = await supabase.from("orders").insert(orders.map(x => ({ id: String(x.id || `EA-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`), data: x })));
    if (error) throw error;
    console.log("SUPABASE_MIGRATED_ORDERS:", orders.length);
  }
  if (!s.data) {
    const { error } = await supabase.from("settings").insert({ id: 1, data: localSettings() });
    if (error) throw error;
  }
}
async function telegram(method, payload = {}) {
  if (!BOT_TOKEN) throw new Error("BOT_TOKEN йўқ.");
  const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(`Telegram ${result.error_code || response.status}: ${result.description || "Unknown error"}`);
  return result.result;
}
function formatOrder(o) {
  const lines = o.items.map((x, i) => `${i + 1}. ${x.name} × ${x.qty} = ${Number(x.price || 0) * Number(x.qty || 0)} сом`);
  return ["🛒 ЯҢЫ ЗАКАЗ — ЭЛ АЗЫК", `🆔 ${o.id}`, `👤 Аты: ${o.name}`, `📞 Телефон: ${o.phone}`, `📍 Дарек: ${o.address}`, "", ...lines, "", `🚚 Жеткирүү: ${Number(o.delivery || 0)} сом`, `💰 ЖАЛПЫ: ${Number(o.total || 0)} сом`, `💱 Валюта: ${o.currency || "KGS"}`, o.comment ? `📝 Кошумча: ${o.comment}` : ""].filter(Boolean).join("\n");
}
function safeEqual(a, b) {
  const aa = Buffer.from(String(a)), bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function sign(value) { return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("hex"); }
function makeSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_TTL, nonce: crypto.randomBytes(12).toString("hex") })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
function validSession(token) {
  if (!token || !ADMIN_PASSWORD || !SESSION_SECRET) return false;
  const parts = token.split(".");
  if (parts.length !== 2 || !safeEqual(sign(parts[0]), parts[1])) return false;
  try { return JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")).exp > Date.now(); }
  catch { return false; }
}
function getCookie(req, name) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return "";
}
function requireAdmin(req, res, next) {
  if (validSession(getCookie(req, SESSION_COOKIE))) return next();
  return res.status(401).json({ ok: false, error: "Администратор сифатида кириш керак." });
}
const loginAttempts = new Map();
app.post("/api/admin/login", (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown", now = Date.now();
  const state = loginAttempts.get(ip) || { count: 0, until: 0 };
  if (state.until > now) return res.status(429).json({ ok: false, error: "Кўп уриниш бўлди. Бироздан кейин қайта урининг." });
  if (!ADMIN_PASSWORD || !SESSION_SECRET) return res.status(503).json({ ok: false, error: "Серверда админ хавфсизлик созламалари йўқ." });
  if (!safeEqual(req.body?.password || "", ADMIN_PASSWORD)) {
    state.count++;
    if (state.count >= 5) { state.count = 0; state.until = now + 10 * 60 * 1000; }
    loginAttempts.set(ip, state);
    return res.status(401).json({ ok: false, error: "Пароль нотўғри." });
  }
  loginAttempts.delete(ip);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${encodeURIComponent(makeSession())}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL / 1000}${secure}`);
  res.json({ ok: true });
});
app.get("/api/admin/session", (req, res) => res.json({ ok: validSession(getCookie(req, SESSION_COOKIE)) }));
app.post("/api/admin/logout", (req, res) => {
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
  res.json({ ok: true });
});

app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/index.html", (_req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/style.css", (_req, res) => res.sendFile(path.join(__dirname, "style.css")));
app.get("/app.js", (_req, res) => res.sendFile(path.join(__dirname, "app.js")));
app.use("/uploads", express.static(UPLOAD_DIR, { dotfiles: "deny", index: false, fallthrough: false }));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "EL AZYK", storage: supabase ? "supabase" : "local-file", telegramConfigured: Boolean(BOT_TOKEN) }));
app.get("/api/telegram-test", requireAdmin, async (_req, res) => {
  try {
    const sent = await telegram("sendMessage", { chat_id: ADMIN_CHAT_ID, text: "✅ EL AZYK: Telegram алоқа тести муваффақиятли." });
    console.log("TELEGRAM_TEST_OK:", sent.message_id);
    res.json({ ok: true, telegramSent: true, message: "Тест хабари Telegram'га юборилди." });
  } catch (e) {
    console.error("TELEGRAM_TEST_FAILED:", e.message);
    res.status(502).json({ ok: false, telegramSent: false, error: e.message });
  }
});
app.get("/api/products", async (_req, res) => {
  try { res.json({ ok: true, products: await readProducts() }); }
  catch (e) { console.error("PRODUCTS_READ_FAILED:", e.message); res.status(500).json({ ok: false, error: "Маҳсулотларни ўқиб бўлмади." }); }
});
app.get("/api/settings", async (_req, res) => {
  try { res.json({ ok: true, settings: await readSettings() }); }
  catch (e) { console.error("SETTINGS_READ_FAILED:", e.message); res.status(500).json({ ok: false, error: "Созламаларни ўқиб бўлмади." }); }
});
app.post("/api/settings", requireAdmin, async (req, res) => {
  const s = req.body?.settings;
  if (!s || !Number.isFinite(Number(s.freeFrom)) || !Number.isFinite(Number(s.fee)) || Number(s.freeFrom) < 0 || Number(s.fee) < 0)
    return res.status(400).json({ ok: false, error: "Созламалар нотўғри." });
  try { await writeSettings({ freeFrom: Number(s.freeFrom), fee: Number(s.fee) }); res.json({ ok: true }); }
  catch (e) { console.error("SETTINGS_SAVE_FAILED:", e.message); res.status(500).json({ ok: false, error: "Созламалар сақланмади." }); }
});
app.post("/api/products", requireAdmin, async (req, res) => {
  const products = req.body?.products;
  if (!Array.isArray(products)) return res.status(400).json({ ok: false, error: "Маҳсулотлар рўйхати нотўғри." });
  if (products.length > 2000) return res.status(413).json({ ok: false, error: "Товарлар сони жуда кўп." });
  try { await writeProducts(products); res.json({ ok: true, count: products.length }); }
  catch (e) { console.error("PRODUCTS_SAVE_FAILED:", e.message); res.status(500).json({ ok: false, error: "Маҳсулотларни сақлаб бўлмади." }); }
});
app.get("/api/orders", requireAdmin, async (_req, res) => {
  try { res.json({ ok: true, orders: await readOrders() }); }
  catch (e) { console.error("ORDERS_READ_FAILED:", e.message); res.status(500).json({ ok: false, error: "Буюртмаларни ўқиб бўлмади." }); }
});
app.post("/api/upload-image", requireAdmin, async (req, res) => {
  try {
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(req.body?.dataUrl || "");
    if (!match) return res.status(400).json({ ok: false, error: "Фақат PNG, JPG ёки WEBP расм юкланг." });
    const mime = match[1], ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > 5 * 1024 * 1024) return res.status(413).json({ ok: false, error: "Расм ҳажми 5 MB дан ошмаслиги керак." });
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    if (supabase) {
      const { error } = await supabase.storage.from(BUCKET).upload(filename, buffer, { contentType: mime, upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
      return res.status(201).json({ ok: true, imageUrl: data.publicUrl });
    }
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
    res.status(201).json({ ok: true, imageUrl: `/uploads/${filename}` });
  } catch (e) { console.error("IMAGE_UPLOAD_FAILED:", e.message); res.status(500).json({ ok: false, error: "Расмни сақлашда хатолик юз берди." }); }
});
app.post("/api/order", async (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.phone || !b.address || !Array.isArray(b.items) || !b.items.length)
    return res.status(400).json({ ok: false, error: "Исм, телефон, манзил ва товарлар керак." });
  if (String(b.name).length > 120 || String(b.phone).length > 40 || String(b.address).length > 500 || String(b.comment || "").length > 1000 || b.items.length > 100)
    return res.status(400).json({ ok: false, error: "Буюртма маълумотлари меъёрдан ошди." });
  const order = { ...b, id: `EA-${Date.now()}`, createdAt: new Date().toISOString() };
  try { await saveOrder(order); }
  catch (e) { console.error("ORDER_SAVE_FAILED:", e); return res.status(500).json({ ok: false, error: "Буюртма сақланмади." }); }
  try {
    await telegram("sendMessage", { chat_id: ADMIN_CHAT_ID, text: formatOrder(order) });
    res.status(201).json({ ok: true, saved: true, telegramSent: true, orderId: order.id });
  } catch (e) {
    console.error("TELEGRAM_SEND_FAILED:", e.message);
    res.status(202).json({ ok: true, saved: true, telegramSent: false, orderId: order.id, warning: e.message });
  }
});

app.listen(PORT, async () => {
  console.log(`EL AZYK server listening on port ${PORT}`);
  if (!ADMIN_PASSWORD || !SESSION_SECRET) console.error("ADMIN_PASSWORD ёки SESSION_SECRET созланмаган.");
  if (BOT_TOKEN) {
    try { const me = await telegram("getMe"); console.log(`TELEGRAM OK: @${me.username}`); }
    catch (e) { console.error("TELEGRAM TOKEN CHECK FAILED:", e.message); }
  } else console.error("BOT_TOKEN созланмаган.");
  if (supabase) {
    try { await migrateLocalData(); console.log("SUPABASE CONNECTED: database and storage"); }
    catch (e) { console.error("SUPABASE_STARTUP_ERROR:", e.message); }
  } else console.log("SUPABASE NOT CONFIGURED: using local-file storage");
});
