
const db = require('../config/db');
const bcrypt = require('bcryptjs');

// ==========================================
// RENDER REGISTER PAGE
// ==========================================
exports.getRegister = (req, res) => {
    res.render('auth/register', {
        title: 'Register - ClaimTrace',
        error: null
    });
};

// ==========================================
// HANDLE USER REGISTRATION
// ==========================================
exports.postRegister = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Check required fields
        if (!name || !email || !password) {
            return res.render('auth/register', {
                title: 'Register - ClaimTrace',
                error: 'Please fill in all required fields.'
            });
        }

        // Check email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.render('auth/register', {
                title: 'Register - ClaimTrace',
                error: 'Please enter a valid email address.'
            });
        }

        // Check password length
        if (password.length < 6) {
            return res.render('auth/register', {
                title: 'Register - ClaimTrace',
                error: 'Password must be at least 6 characters long.'
            });
        }

        // Check whether email already exists
        const [existing] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email.trim().toLowerCase()]
        );

        if (existing.length > 0) {
            return res.render('auth/register', {
                title: 'Register - ClaimTrace',
                error: 'Email is already registered.'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Public registration always creates a normal user
        const userRole = 'user';

        // Insert new user into database
        await db.execute(
            `INSERT INTO users
            (name, email, password_hash, role)
            VALUES (?, ?, ?, ?)`,
            [name.trim(), email.trim().toLowerCase(), passwordHash, userRole]
        );

        // Redirect to login after successful registration
        return res.redirect('/auth/login');

    } catch (err) {
        console.error('Registration error:', err);

        return res.render('auth/register', {
            title: 'Register - ClaimTrace',
            error: 'Server error during registration.'
        });
    }
};

// ==========================================
// RENDER LOGIN PAGE
// ==========================================
exports.getLogin = (req, res) => {
    res.render('auth/login', {
        title: 'Login - ClaimTrace',
        error: null
    });
};

// ==========================================
// HANDLE USER LOGIN
// ==========================================
exports.postLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check required fields
        if (!email || !password) {
            return res.render('auth/login', {
                title: 'Login - ClaimTrace',
                error: 'Please enter your email and password.'
            });
        }

        // Find user by email
        const [users] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email.trim().toLowerCase()]
        );

        // Check whether user exists
        if (users.length === 0) {
            return res.render('auth/login', {
                title: 'Login - ClaimTrace',
                error: 'Invalid email or password.'
            });
        }

        const user = users[0];

        // Compare entered password with hashed password
        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        // Reject incorrect password
        if (!isMatch) {
            return res.render('auth/login', {
                title: 'Login - ClaimTrace',
                error: 'Invalid email or password.'
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((sessionError) => {
            if (sessionError) {
                console.error('Session regeneration error:', sessionError);

                return res.render('auth/login', {
                    title: 'Login - ClaimTrace',
                    error: 'Unable to start your session. Please try again.'
                });
            }

            // Save logged-in user information in session
            req.session.user = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            };

            // Save session before redirecting
            req.session.save((saveError) => {
                if (saveError) {
                    console.error('Session save error:', saveError);

                    return res.render('auth/login', {
                        title: 'Login - ClaimTrace',
                        error: 'Unable to save your session. Please try again.'
                    });
                }

                // Admin goes to admin dashboard
                if (req.session.user.role === 'admin') {
                    return res.redirect('/admin');
                }

                // Normal user goes to personal dashboard
                return res.redirect('/dashboard');
            });
        });

    } catch (err) {
        console.error('Login error:', err);

        return res.render('auth/login', {
            title: 'Login - ClaimTrace',
            error: 'Server error during login.'
        });
    }
};

// ==========================================
// HANDLE LOGOUT
// ==========================================
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }

        // Clear the actual session cookie configured in server.js
        res.clearCookie('claimtrace_session_cookie');

        // Return to public homepage
        return res.redirect('/');
    });
};
