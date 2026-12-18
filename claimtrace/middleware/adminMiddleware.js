
function requireAdmin(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.redirect('/auth/login');
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).send(
            'Access denied. Administrator permission is required.'
        );
    }

    next();
}

module.exports = requireAdmin;
