
const express = require('express');
const dotenv = require('dotenv');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

dotenv.config();

const db = require('./config/db');
const app = express();

// ===============================
// Middleware
// ===============================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static('public'));
app.use('/uploads', express.static('public/uploads'));

// ===============================
// View Engine
// ===============================

app.set('view engine', 'ejs');

// ===============================
// Session Store
// ===============================

const sessionStore = new MySQLStore({}, db);

app.use(session({
    key: 'claimtrace_session_cookie',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    }
}));

// ===============================
// Global Template Variables
// ===============================

app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// ===============================
// Routes
// ===============================

// Authentication Routes
const authRoutes = require('./routes/authRoutes');
app.use('/auth', authRoutes);

// Item Routes
const itemRoutes = require('./routes/itemRoutes');
app.use('/items', itemRoutes);

// User Dashboard Routes
const dashboardRoutes = require('./routes/dashboardRoutes');
app.use('/dashboard', dashboardRoutes);

// Admin Routes
const adminRoutes = require('./routes/adminRoutes');
app.use('/admin', adminRoutes);

// Notification Routes
const notificationRoutes = require('./routes/notificationRoutes');
app.use('/notifications', notificationRoutes);

// ===============================
// Public Homepage
// ===============================

app.get('/', (req, res) => {
    res.render('home', {
        title: 'ClaimTrace | University Lost & Found'
    });
});

// ===============================
// 404 Route
// ===============================

app.use((req, res) => {
    res.status(404).send('Page not found');
});

// ===============================
// Start Server
// ===============================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`ClaimTrace server running on http://localhost:${PORT}`);
});
