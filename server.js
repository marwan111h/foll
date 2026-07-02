const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public')); // لوحة التحكم

// الأكونتات المسجلة
let bots = [];
let currentTask = { type: null, url: null, comment: null, active: false };

// تسجيل بوت جديد
app.post('/register', (req, res) => {
    const { username, proxy } = req.body;
    bots.push({ username, proxy, status: 'idle', lastSeen: Date.now() });
    console.log(`✅ Bot registered: ${username}`);
    res.json({ success: true, task: currentTask.active ? currentTask : null });
});

// الأكونتات تجيب التاسك الحالي
app.get('/task', (req, res) => {
    const username = req.query.username;
    const bot = bots.find(b => b.username === username);
    if (bot) bot.lastSeen = Date.now();
    res.json(currentTask.active ? currentTask : { type: 'idle' });
});

// الأكونتات تبعت تقرير
app.post('/report', (req, res) => {
    const { username, status, message } = req.body;
    const bot = bots.find(b => b.username === username);
    if (bot) { bot.status = status; bot.lastMessage = message; }
    console.log(`📨 ${username}: ${status} — ${message}`);
    res.json({ success: true });
});

// API التحكم — السيرفر أو الأكونتات
app.post('/command', (req, res) => {
    const { type, url, comment, stop } = req.body;

    if (stop) {
        currentTask = { type: null, url: null, comment: null, active: false };
        console.log('🛑 All bots stopped');
        return res.json({ success: true, message: 'Stopped' });
    }

    currentTask = { type, url, comment, active: true };
    console.log(`📢 New command: ${type} on ${url}`);
    res.json({ success: true, message: 'Command sent to all bots' });
});

// لوحة التحكم — dashboard stats
app.get('/dashboard', (req, res) => {
    res.json({
        total: bots.length,
        idle: bots.filter(b => b.status === 'idle').length,
        working: bots.filter(b => b.status === 'working').length,
        done: bots.filter(b => b.status === 'done').length,
        failed: bots.filter(b => b.status === 'failed').length,
        bots: bots.slice(-50), // آخر 50 أكونت
        currentTask
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 C2 Server running on http://0.0.0.0:${PORT}`);
});