
const db = require('../config/db');

// ==========================================
// RENDER PUBLIC ITEM FEED
// ==========================================
exports.getFeed = async (req, res) => {
    try {
        const { search, category, status } = req.query;

        let query = `
            SELECT
                id,
                finder_id,
                title,
                category,
                location_found,
                date_found,
                public_description,
                item_image,
                status,
                created_at
            FROM items
            WHERE status IN ('Approved', 'Claimed', 'Returned')
        `;

        const params = [];

        if (search && search.trim()) {
            query += `
                AND (
                    title LIKE ?
                    OR location_found LIKE ?
                    OR public_description LIKE ?
                )
            `;

            const searchTerm = `%${search.trim()}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        if (category && category.trim()) {
            query += ' AND category = ?';
            params.push(category.trim());
        }

        // Pending reports are not publicly visible.
        const allowedStatuses = ['Approved', 'Claimed', 'Returned'];

        if (status && allowedStatuses.includes(status)) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        const [items] = await db.execute(query, params);

        return res.render('items/feed', {
            title: 'Browse Items - ClaimTrace',
            items,
            query: req.query
        });

    } catch (err) {
        console.error('Feed loading error:', err);
        return res.status(500).send('Server Error loading item feed');
    }
};


// ==========================================
// RENDER FOUND ITEM FORM
// ==========================================
exports.getReportForm = (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    return res.render('items/report', {
        title: 'Report Found Item - ClaimTrace',
        error: null
    });
};


// ==========================================
// SUBMIT FOUND ITEM REPORT
// ==========================================
exports.postReport = async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const {
        title,
        category,
        location_found,
        date_found,
        public_description,
        secret_details
    } = req.body;

    const finder_id = req.session.user.id;

    const item_image = req.file
        ? `/uploads/${req.file.filename}`
        : null;

    try {
        if (
            !title?.trim() ||
            !category?.trim() ||
            !location_found?.trim() ||
            !date_found ||
            !public_description?.trim() ||
            !secret_details?.trim()
        ) {
            return res.render('items/report', {
                title: 'Report Found Item - ClaimTrace',
                error: 'Please fill in all required fields.'
            });
        }

        if (title.trim().length > 150) {
            return res.render('items/report', {
                title: 'Report Found Item - ClaimTrace',
                error: 'Item title must be 150 characters or fewer.'
            });
        }

        if (!isValidDate(date_found) || date_found > getTodayDate()) {
            return res.render('items/report', {
                title: 'Report Found Item - ClaimTrace',
                error: 'Please provide a valid found date.'
            });
        }

        const [duplicates] = await db.execute(
            `SELECT id FROM items
             WHERE title = ?
               AND category = ?
               AND location_found = ?
               AND date_found = ?`,
            [
                title.trim(),
                category.trim(),
                location_found.trim(),
                date_found
            ]
        );

        if (duplicates.length > 0) {
            return res.render('items/report', {
                title: 'Report Found Item - ClaimTrace',
                error: 'A similar item report already exists.'
            });
        }

        await db.execute(
            `INSERT INTO items (
                finder_id,
                title,
                category,
                location_found,
                date_found,
                public_description,
                secret_details,
                item_image,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
            [
                finder_id,
                title.trim(),
                category.trim(),
                location_found.trim(),
                date_found,
                public_description.trim(),
                secret_details.trim(),
                item_image
            ]
        );

        return res.redirect('/items');

    } catch (err) {
        console.error('Found item submission error:', err);

        return res.status(500).render('items/report', {
            title: 'Report Found Item - ClaimTrace',
            error: 'Failed to submit report. Please try again.'
        });
    }
};


// ==========================================
// RENDER LOST ITEM FORM
// ==========================================
exports.getLostReportForm = (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    return res.render('items/report-lost', {
        title: 'Report Lost Item - ClaimTrace',
        error: null
    });
};


// ==========================================
// SUBMIT LOST ITEM REPORT
// ==========================================
exports.postLostReport = async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const {
        title,
        category,
        location_lost,
        date_lost,
        public_description,
        secret_details
    } = req.body;

    // The logged-in user is the owner/claimant.
    const user_id = req.session.user.id;

    const item_image = req.file
        ? `/uploads/${req.file.filename}`
        : null;

    try {
        if (
            !title?.trim() ||
            !category?.trim() ||
            !location_lost?.trim() ||
            !date_lost ||
            !public_description?.trim() ||
            !secret_details?.trim()
        ) {
            return res.render('items/report-lost', {
                title: 'Report Lost Item - ClaimTrace',
                error: 'Please fill in all required fields.'
            });
        }

        if (title.trim().length > 150) {
            return res.render('items/report-lost', {
                title: 'Report Lost Item - ClaimTrace',
                error: 'Item title must be 150 characters or fewer.'
            });
        }

        if (!isValidDate(date_lost) || date_lost > getTodayDate()) {
            return res.render('items/report-lost', {
                title: 'Report Lost Item - ClaimTrace',
                error: 'Please provide a valid date when the item was lost.'
            });
        }

        const [duplicates] = await db.execute(
            `SELECT id FROM lost_reports
             WHERE user_id = ?
               AND title = ?
               AND category = ?
               AND location_lost = ?
               AND date_lost = ?`,
            [
                user_id,
                title.trim(),
                category.trim(),
                location_lost.trim(),
                date_lost
            ]
        );

        if (duplicates.length > 0) {
            return res.render('items/report-lost', {
                title: 'Report Lost Item - ClaimTrace',
                error: 'You have already submitted a similar lost-item report.'
            });
        }

        await db.execute(
            `INSERT INTO lost_reports (
                user_id,
                title,
                category,
                location_lost,
                date_lost,
                public_description,
                secret_details,
                item_image,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
            [
                user_id,
                title.trim(),
                category.trim(),
                location_lost.trim(),
                date_lost,
                public_description.trim(),
                secret_details.trim(),
                item_image
            ]
        );

        return res.redirect('/items');

    } catch (err) {
        console.error('Lost item submission error:', err);

        return res.status(500).render('items/report-lost', {
            title: 'Report Lost Item - ClaimTrace',
            error: 'Failed to submit lost-item report. Please try again.'
        });
    }
};


// ==========================================
// DATE VALIDATION HELPERS
// ==========================================
function isValidDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const date = new Date(`${dateString}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === dateString;
}

function getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}
