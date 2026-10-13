const db = require('../config/db');
const bcrypt = require('bcryptjs');

// Render Register Page
exports.getRegister = (req, res) => {
    res.render('auth/register', { title: 'Register - ClaimTrace', error: null });
};

// Handle User Registration
exports.postRegister = async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        const [existing] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.render('auth/register', { title: 'Register - ClaimTrace', error: 'Email is already registered.' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const userRole = role === 'admin' ? 'admin' : 'user';

        await db.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, passwordHash, userRole]
        );

        res.redirect('/auth/login');
    } catch (err) {
        console.error(err);
        res.render('auth/register', { title: 'Register - ClaimTrace', error: 'Server error during registration.' });
    }
};

// Render Login Page
exports.getLogin = (req, res) => {
    res.render('auth/login', { title: 'Login - ClaimTrace', error: null });
};

// Handle User Login
exports.postLogin = async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.render('auth/login', { title: 'Login - ClaimTrace', error: 'Invalid email or password.' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.render('auth/login', { title: 'Login - ClaimTrace', error: 'Invalid email or password.' });
        }

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        if (user.role === 'admin') {
            res.redirect('/items');
        } else {
            res.redirect('/items');
        }
    } catch (err) {
        console.error(err);
        res.render('auth/login', { title: 'Login - ClaimTrace', error: 'Server error during login.' });
    }
};

// Handle Logout
exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/auth/login');
    });
};