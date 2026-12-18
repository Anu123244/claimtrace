
const db = require('../config/db');

// ==========================================
// CHECK WHETHER USER IS LOGGED IN
// ==========================================
const requireLogin = (req, res) => {
    if (!req.session.user) {
        res.redirect('/auth/login');
        return false;
    }

    return true;
};

// ==========================================
// DISPLAY USER NOTIFICATIONS
// ==========================================
exports.getNotifications = async (req, res) => {
    if (!requireLogin(req, res)) return;

    try {
        const userId = req.session.user.id;

        const [notifications] = await db.execute(
            `SELECT
                id,
                match_id,
                message,
                is_read,
                created_at
             FROM notifications
             WHERE recipient_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        return res.render('notifications/index', {
            title: 'Notifications - ClaimTrace',
            notifications
        });

    } catch (err) {
        console.error('Get notifications error:', err);
        return res.status(500).send('Unable to load notifications.');
    }
};

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================
exports.markAsRead = async (req, res) => {
    if (!requireLogin(req, res)) return;

    try {
        const userId = req.session.user.id;
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.redirect('/notifications');
        }

        await db.execute(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE id = ? AND recipient_id = ?`,
            [notificationId, userId]
        );

        return res.redirect('/notifications');

    } catch (err) {
        console.error('Mark notification as read error:', err);
        return res.status(500).send('Unable to update notification.');
    }
};
