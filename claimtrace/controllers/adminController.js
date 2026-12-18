
const db = require('../config/db');

// ==========================================
// ADMIN DASHBOARD
// ==========================================
exports.getDashboard = async (req, res) => {
    try {

        // ======================================
        // PENDING FOUND REPORTS - APPROVAL QUEUE
        // ======================================
        const [pendingApprovalItems] = await db.execute(
            `SELECT
                i.id,
                i.finder_id,
                i.title,
                i.category,
                i.location_found,
                i.date_found,
                i.public_description,
                i.secret_details,
                i.item_image,
                i.created_at,
                i.status,
                u.name AS finder_name,
                u.email AS finder_email
             FROM items i
             JOIN users u ON i.finder_id = u.id
             WHERE i.status = 'Pending'
             ORDER BY i.created_at DESC`
        );

        // ======================================
        // PENDING LOST REPORTS - APPROVAL QUEUE
        // ======================================
        const [pendingApprovalLostReports] = await db.execute(
            `SELECT
                lr.id,
                lr.user_id,
                lr.title,
                lr.category,
                lr.location_lost,
                lr.date_lost,
                lr.public_description,
                lr.secret_details,
                lr.item_image,
                lr.created_at,
                lr.status,
                u.name AS reporter_name,
                u.email AS reporter_email
             FROM lost_reports lr
             JOIN users u ON lr.user_id = u.id
             WHERE lr.status = 'Pending'
             ORDER BY lr.created_at DESC`
        );

        // ======================================
        // APPROVED FOUND ITEMS - MATCHING QUEUE
        // ======================================
        const [pendingItems] = await db.execute(
            `SELECT
                i.id,
                i.finder_id,
                i.title,
                i.category,
                i.location_found,
                i.date_found,
                i.public_description,
                i.secret_details,
                i.item_image,
                i.created_at,
                i.status,
                u.name AS finder_name,
                u.email AS finder_email
             FROM items i
             JOIN users u ON i.finder_id = u.id
             WHERE i.status = 'Approved'
               AND NOT EXISTS (
                   SELECT 1
                   FROM item_matches m
                   WHERE m.found_item_id = i.id
               )
             ORDER BY i.created_at DESC`
        );

        // ======================================
        // APPROVED LOST REPORTS - MATCHING QUEUE
        // ======================================
        const [lostReports] = await db.execute(
            `SELECT
                lr.id,
                lr.user_id,
                lr.title,
                lr.category,
                lr.location_lost,
                lr.date_lost,
                lr.public_description,
                lr.secret_details,
                lr.item_image,
                lr.created_at,
                u.name AS reporter_name,
                u.email AS reporter_email
             FROM lost_reports lr
             JOIN users u ON lr.user_id = u.id
             WHERE lr.status = 'Approved'
               AND NOT EXISTS (
                   SELECT 1
                   FROM item_matches m
                   WHERE m.lost_report_id = lr.id
               )
             ORDER BY lr.created_at DESC`
        );

        // ======================================
        // ACTIVE MATCHES - AWAITING VERIFICATION
        // ======================================
        const [activeMatches] = await db.execute(
            `SELECT
                m.id AS match_id,
                m.matched_at,

                lr.id AS lost_report_id,
                lr.title AS lost_title,
                lr.category AS lost_category,
                lr.location_lost,
                lr.date_lost,
                lost_user.name AS lost_user_name,
                lost_user.email AS lost_user_email,

                i.id AS found_item_id,
                i.title AS found_title,
                i.category AS found_category,
                i.location_found,
                i.date_found,
                finder.name AS finder_name,
                finder.email AS finder_email

             FROM item_matches m

             JOIN lost_reports lr
                ON m.lost_report_id = lr.id

             JOIN items i
                ON m.found_item_id = i.id

             JOIN users lost_user
                ON lr.user_id = lost_user.id

             JOIN users finder
                ON i.finder_id = finder.id

             WHERE m.status = 'Matched'
               AND lr.status = 'Matched'
               AND i.status = 'Approved'

             ORDER BY m.matched_at DESC`
        );

        // ======================================
        // ALL FOUND ITEMS
        // ======================================
        const [allItems] = await db.execute(
            `SELECT
                i.id,
                i.title,
                i.category,
                i.location_found,
                i.status,
                i.item_image,
                u.name AS finder_name
             FROM items i
             JOIN users u ON i.finder_id = u.id
             ORDER BY i.created_at DESC`
        );
        // ======================================
        // PERMANENT RETURN RECORDS
        // ======================================
        const [returnRecords] = await db.execute(
            `SELECT
                id,
                match_id,
                lost_report_id,
                found_item_id,
                lost_user_id,
                finder_id,
                admin_id,
                item_title,
                category,
                location_found,
                lost_user_name,
                finder_name,
                admin_name,
                verification_notes,
                returned_at,
                created_at
            FROM return_records
            ORDER BY returned_at DESC`
        );

        // ======================================
        // DASHBOARD STATISTICS
        // ======================================
        const [itemCounts] = await db.execute(
            `SELECT
                (SELECT COUNT(*)
                 FROM items) AS totalItems,

                (SELECT COUNT(*)
                 FROM items
                 WHERE status = 'Pending') AS pendingItems,

                (
                    (SELECT COUNT(*)
                     FROM items
                     WHERE status = 'Approved') +

                    (SELECT COUNT(*)
                     FROM lost_reports
                     WHERE status = 'Approved')
                ) AS approvedReports,

                (
                    (SELECT COUNT(*)
                     FROM items
                     WHERE status = 'Declined') +

                    (SELECT COUNT(*)
                     FROM lost_reports
                     WHERE status = 'Declined')
                ) AS declinedReports,

                (SELECT COUNT(*)
                 FROM item_matches
                 WHERE status = 'Matched') AS matchedItems,

                (SELECT COUNT(*)
                 FROM items
                 WHERE status = 'Returned') AS returnedItems`
        );

        // ======================================
        // PENDING CLAIMS COUNT
        // ======================================
        const [claimCounts] = await db.execute(
            `SELECT COUNT(*) AS pendingClaims
             FROM claims
             WHERE status = 'Pending'`
        );

        // ======================================
        // RENDER ADMIN DASHBOARD
        // ======================================
        return res.render('admin/dashboard', {

            title: 'Admin Dashboard - ClaimTrace',

            // Approval queues
            pendingApprovalItems,
            pendingApprovalLostReports,

            // Matching queues
            pendingItems,
            lostReports,

            // Active matches
            activeMatches,

            // All found items
            allItems,
            // Permanent return history
            returnRecords,
            // Statistics
            counts: itemCounts[0],
            pendingClaims: claimCounts[0].pendingClaims,

            // Match messages
            matchSuccess: req.query.match === 'success',
            matchError: req.query.error || null,

            // Status messages
            statusSuccess: req.query.status === 'success',
            statusError: req.query.statusError || null,

            // Approval messages
            approvalSuccess: req.query.approval === 'success',
            approvalError: req.query.approvalError || null,

            // Completion messages
            completionSuccess: req.query.completion === 'success',
            completionError: req.query.completionError || null
        });

    } catch (err) {

        console.error('Admin dashboard error:', err);

        return res.status(500).send(
            'Unable to load the admin dashboard.'
        );
    }
};


// ==========================================
// APPROVE OR DECLINE LOST / FOUND REPORTS
// ==========================================
exports.updateReportStatus = async (req, res) => {

    const reportId = Number(req.body.report_id);
    const reportType = req.body.report_type;
    const newStatus = req.body.status;

    const allowedStatuses = ['Approved', 'Declined'];
    const allowedTypes = ['lost', 'found'];

    if (
        !Number.isInteger(reportId) ||
        reportId <= 0 ||
        !allowedTypes.includes(reportType) ||
        !allowedStatuses.includes(newStatus)
    ) {
        return res.redirect('/admin?approvalError=invalid');
    }

    const tableName = reportType === 'found'
        ? 'items'
        : 'lost_reports';

    try {

        const [result] = await db.execute(
            `UPDATE ${tableName}
             SET status = ?
             WHERE id = ?
               AND status = 'Pending'`,
            [newStatus, reportId]
        );

        if (result.affectedRows === 0) {
            return res.redirect('/admin?approvalError=notfound');
        }

        return res.redirect('/admin?approval=success');

    } catch (err) {

        console.error('Report approval error:', err);

        return res.redirect('/admin?approvalError=failed');
    }
};


// ==========================================
// UPDATE FOUND ITEM STATUS
// ==========================================
// IMPORTANT:
// This legacy endpoint cannot directly mark an
// item as Returned. Return completion must go
// through completeMatch() and physical verification.
// ==========================================
exports.updateItemStatus = async (req, res) => {

    const itemId = Number(req.body.item_id);
    const newStatus = req.body.status;

    const allowedStatuses = [
        'Pending',
        'Approved',
        'Declined',
        'Claimed'
    ];

    if (
        !Number.isInteger(itemId) ||
        itemId <= 0 ||
        !allowedStatuses.includes(newStatus)
    ) {
        return res.redirect('/admin?statusError=invalid');
    }

    try {

        // Do not allow manual status changes to
        // items that are already part of a match.
        const [result] = await db.execute(
            `UPDATE items
             SET status = ?
             WHERE id = ?
               AND NOT EXISTS (
                   SELECT 1
                   FROM item_matches m
                   WHERE m.found_item_id = items.id
               )`,
            [newStatus, itemId]
        );

        if (result.affectedRows === 0) {
            return res.redirect('/admin?statusError=notfound');
        }

        return res.redirect('/admin?status=success');

    } catch (err) {

        console.error('Item status update error:', err);

        return res.redirect('/admin?statusError=failed');
    }
};


// ==========================================
// MATCH APPROVED LOST REPORT WITH APPROVED
// FOUND ITEM AND SEND TWO NOTIFICATIONS
// ==========================================
exports.postMatch = async (req, res) => {

    const lostReportId = Number(req.body.lost_report_id);
    const foundItemId = Number(req.body.found_item_id);

    const lostUserMessage =
        typeof req.body.lost_user_message === 'string'
            ? req.body.lost_user_message.trim()
            : '';

    const finderMessage =
        typeof req.body.finder_message === 'string'
            ? req.body.finder_message.trim()
            : '';

    const adminId = req.session.user.id;

    if (
        !Number.isInteger(lostReportId) ||
        lostReportId <= 0 ||
        !Number.isInteger(foundItemId) ||
        foundItemId <= 0
    ) {
        return res.redirect('/admin?error=invalid');
    }

    if (
        !lostUserMessage ||
        !finderMessage ||
        lostUserMessage.length > 2000 ||
        finderMessage.length > 2000
    ) {
        return res.redirect('/admin?error=message');
    }

    let connection;

    try {

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Check approved lost report
        const [lostReports] = await connection.execute(
            `SELECT id, user_id, title
             FROM lost_reports
             WHERE id = ?
               AND status = 'Approved'
             FOR UPDATE`,
            [lostReportId]
        );

        if (lostReports.length === 0) {
            await connection.rollback();
            return res.redirect('/admin?error=lost');
        }

        // Check approved found item
        const [foundItems] = await connection.execute(
            `SELECT id, finder_id, title
             FROM items
             WHERE id = ?
               AND status = 'Approved'
             FOR UPDATE`,
            [foundItemId]
        );

        if (foundItems.length === 0) {
            await connection.rollback();
            return res.redirect('/admin?error=found');
        }

        const lostReport = lostReports[0];
        const foundItem = foundItems[0];

        // Prevent duplicate matches
        const [existingMatches] = await connection.execute(
            `SELECT id
             FROM item_matches
             WHERE lost_report_id = ?
                OR found_item_id = ?`,
            [lostReportId, foundItemId]
        );

        if (existingMatches.length > 0) {
            await connection.rollback();
            return res.redirect('/admin?error=already');
        }

        // Create match
        const [matchResult] = await connection.execute(
            `INSERT INTO item_matches
                (lost_report_id, found_item_id, admin_id, status)
             VALUES (?, ?, ?, 'Matched')`,
            [lostReportId, foundItemId, adminId]
        );

        const matchId = matchResult.insertId;

        // Update lost report
        await connection.execute(
            `UPDATE lost_reports
             SET status = 'Matched'
             WHERE id = ?`,
            [lostReportId]
        );

        // Send separate notifications to both users
        await connection.execute(
            `INSERT INTO notifications
                (recipient_id, match_id, message, is_read)
             VALUES (?, ?, ?, FALSE),
                    (?, ?, ?, FALSE)`,
            [
                lostReport.user_id,
                matchId,
                lostUserMessage,
                foundItem.finder_id,
                matchId,
                finderMessage
            ]
        );

        await connection.commit();

        return res.redirect('/admin?match=success');

    } catch (err) {

        if (connection) {
            await connection.rollback();
        }

        console.error('Create item match error:', err);

        if (err.code === 'ER_DUP_ENTRY') {
            return res.redirect('/admin?error=already');
        }

        return res.status(500).send(
            'Unable to create the item match.'
        );

    } finally {

        if (connection) {
            connection.release();
        }
    }
};


// ==========================================
// COMPLETE MATCH AFTER PHYSICAL VERIFICATION
// AND SAVE PERMANENT RETURN RECORD
// ==========================================
exports.completeMatch = async (req, res) => {

    const matchId = Number(req.body.match_id);

    const verificationNotes =
        typeof req.body.verification_notes === 'string'
            ? req.body.verification_notes.trim()
            : '';

    const adminId = req.session.user.id;

    // Validate submitted information
    if (
        !Number.isInteger(matchId) ||
        matchId <= 0 ||
        !verificationNotes ||
        verificationNotes.length > 5000
    ) {
        return res.redirect('/admin?completionError=invalid');
    }

    let connection;

    try {

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Get the match and lock related records
        const [matches] = await connection.execute(
            `SELECT
                m.id AS match_id,
                m.status AS match_status,

                lr.id AS lost_report_id,
                lr.user_id AS lost_user_id,
                lr.status AS lost_status,

                found.id AS found_item_id,
                found.finder_id,
                found.title AS found_title,
                found.category AS found_category,
                found.location_found,
                found.status AS found_status,

                lost_user.name AS lost_user_name,
                finder.name AS finder_name,
                admin.name AS admin_name

             FROM item_matches m

             JOIN lost_reports lr
                ON m.lost_report_id = lr.id

             JOIN items found
                ON m.found_item_id = found.id

             JOIN users lost_user
                ON lr.user_id = lost_user.id

             JOIN users finder
                ON found.finder_id = finder.id

             JOIN users admin
                ON admin.id = ?

             WHERE m.id = ?
             FOR UPDATE`,
            [adminId, matchId]
        );

        if (matches.length === 0) {
            await connection.rollback();
            return res.redirect('/admin?completionError=notfound');
        }

        const match = matches[0];

        // Only an active match can be completed
        if (
            match.match_status !== 'Matched' ||
            match.lost_status !== 'Matched' ||
            match.found_status !== 'Approved'
        ) {
            await connection.rollback();
            return res.redirect('/admin?completionError=invalidstatus');
        }

        // Create permanent return record
        await connection.execute(
            `INSERT INTO return_records (
                match_id,
                lost_report_id,
                found_item_id,
                lost_user_id,
                finder_id,
                admin_id,
                item_title,
                category,
                location_found,
                lost_user_name,
                finder_name,
                admin_name,
                verification_notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                match.match_id,
                match.lost_report_id,
                match.found_item_id,
                match.lost_user_id,
                match.finder_id,
                adminId,
                match.found_title,
                match.found_category,
                match.location_found,
                match.lost_user_name,
                match.finder_name,
                match.admin_name,
                verificationNotes
            ]
        );

        // Mark match as completed
        const [matchUpdate] = await connection.execute(
            `UPDATE item_matches
             SET status = 'Completed',
                 admin_note = ?,
                 completed_at = NOW()
             WHERE id = ?
               AND status = 'Matched'`,
            [verificationNotes, matchId]
        );

        if (matchUpdate.affectedRows !== 1) {
            throw new Error('Unable to complete the match.');
        }

        // Mark found item as returned
        const [itemUpdate] = await connection.execute(
            `UPDATE items
             SET status = 'Returned'
             WHERE id = ?
               AND status = 'Approved'`,
            [match.found_item_id]
        );

        if (itemUpdate.affectedRows !== 1) {
            throw new Error('Unable to update the found item.');
        }

        // Mark lost report as resolved
        const [lostUpdate] = await connection.execute(
            `UPDATE lost_reports
             SET status = 'Resolved'
             WHERE id = ?
               AND status = 'Matched'`,
            [match.lost_report_id]
        );

        if (lostUpdate.affectedRows !== 1) {
            throw new Error('Unable to resolve the lost report.');
        }

        // Commit all changes together
        await connection.commit();

        return res.redirect('/admin?completion=success');

    } catch (err) {

        if (connection) {
            await connection.rollback();
        }

        console.error('Complete match error:', err);

        if (err.code === 'ER_DUP_ENTRY') {
            return res.redirect('/admin?completionError=already');
        }

        return res.redirect('/admin?completionError=failed');

    } finally {

        if (connection) {
            connection.release();
        }
    }
};
