const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register form
router.get('/register', (req, res) => {
    res.render('auth/register', { errors: [], username: '', email: '', password: '' });
});

// Register POST
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    let errors = [];

    if (!username || !email || !password) {
        errors.push({ msg: 'Please fill in all fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) errors.push({ msg: 'Email already registered' });

    if (errors.length > 0) {
        return res.render('auth/register', { errors, username, email, password });
    }

    const user = new User({ username, email, password });
    await user.save();
    req.flash('success_msg', 'You are now registered! Please login.');
    res.redirect('/login');
});

// Login form
router.get('/login', (req, res) => {
    res.render('auth/login', { errors: [], email: '', password: '' });
});

// Login POST
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    let errors = [];

    if (!email || !password) errors.push({ msg: 'Please fill in all fields' });

    const user = await User.findOne({ email });
    if (!user) errors.push({ msg: 'Invalid email or password' });

    if (errors.length > 0) {
        return res.render('auth/login', { errors, email, password });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
        return res.render('auth/login', { errors: [{ msg: 'Invalid email or password' }], email, password });
    }

    req.session.user = user;
    req.flash('success_msg', 'You are now logged in');
    res.redirect('/movies');
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        res.redirect('/login');
    });
});

module.exports = router;
