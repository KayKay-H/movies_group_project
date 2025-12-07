module.exports = {
    requireLogin: (req, res, next) => {
        if (!req.session.user) {
            req.flash('error_msg', "You must be logged in");
            return res.redirect('/login');
        }
        next();
    },

    checkMovieOwner: (movie, user) => {
        if (!movie || !user) return false;
        return movie.createdBy && movie.createdBy.toString() === user._id.toString();
    }
};