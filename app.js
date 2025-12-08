const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// EJS setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public'))); // FIXED
app.use(session({ secret: 'secret', resave: false, saveUninitialized: false }));
app.use(flash());

// Global flash messages
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    res.locals.user = req.session.user || null;
    next();
});

// Routes
app.use('/movies', require('./routes/movies'));
app.use('/', require('./routes/auth'));

// Redirect root to /movies
app.get('/', (req, res) => {
    res.redirect('/movies');
});

// Connect MongoDB
mongoose.connect('mongodb+srv://dbUser:dbUser@cluster0.ehre1h4.mongodb.net/?appName=Cluster0')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Start server
const port = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(port, () => {
    console.log("Server running on port " + port);
  });
}

module.exports = app;