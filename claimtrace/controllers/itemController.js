const db = require('../config/db');

// Render Public Feed (Browse Found / Lost Items)
exports.getFeed = async (req, res) => {
    try {
        const { search, category, report_type } = req.query;
        let query = 'SELECT id, reporter_id, report_type, title, category, location, event_date, public_description, image_path, status, created_at FROM items WHERE 1=1';
        let params = [];

        if (search) {
            query += ' AND (title LIKE ? OR location LIKE ? OR public_description LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }

        if (report_type) {
            query += ' AND report_type = ?';
            params.push(report_type);
        }

        query += ' ORDER BY created_at DESC';

        const [items] = await db.execute(query, params);
        res.render('items/feed', { title: 'Browse Items - ClaimTrace', items, query: req.query });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error loading feed');
    }
};

// Render Report Form
exports.getReportForm = (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }
    res.render('items/report', { title: 'Report Lost or Found Item - ClaimTrace', error: null });
};

// Handle Report Submission
exports.postReport = async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const { report_type, title, category, location, event_date, public_description, private_detail } = req.body;
    const reporter_id = req.session.user.id;
    const image_path = req.file ? `/uploads/${req.file.filename}` : null;

    try {
        await db.execute(
            `INSERT INTO items (reporter_id, report_type, title, category, location, event_date, public_description, private_detail, image_path) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [reporter_id, report_type, title, category, location, event_date, public_description, private_detail, image_path]
        );

        res.redirect('/items');
    } catch (err) {
        console.error(err);
        res.render('items/report', { title: 'Report Item - ClaimTrace', error: 'Failed to submit report. Please try again.' });
    }
};