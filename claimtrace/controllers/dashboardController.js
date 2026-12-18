
const db = require('../config/db');

// ==========================================
// USER DASHBOARD
// ==========================================
exports.getDashboard = async (req, res) => {

    // Only logged-in users can access this dashboard.
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    // Admins must use their separate dashboard.
    if (req.session.user.role === 'admin') {
        return res.redirect('/admin');
    }

    try {
        const userId = req.session.user.id;

        // Get this user's lost-item reports.
        const [lostReports] = await db.execute(
            `SELECT
                id,
                title,
                category,
                location_lost,
                date_lost,
                status,
                created_at
             FROM lost_reports
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        // Get this user's found-item reports.
        const [foundReports] = await db.execute(
            `SELECT
                id,
                title,
                category,
                location_found,
                date_found,
                status,
                created_at
             FROM items
             WHERE finder_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        // Count unread notifications belonging to this user.
        const [notificationResult] = await db.execute(
            `SELECT COUNT(*) AS unreadCount
             FROM notifications
             WHERE recipient_id = ?
             AND is_read = FALSE`,
            [userId]
        );

        const unreadCount = notificationResult[0].unreadCount;

        // Render the user dashboard.
        return res.render('dashboard', {
            title: 'My Dashboard - ClaimTrace',
            lostReports,
            foundReports,
            unreadCount
        });

    } catch (err) {
        console.error('Dashboard loading error:', err);
        return res.status(500).send(
            'Unable to load your dashboard. Please try again.'
        );
    }
};
