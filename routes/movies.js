const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');
const { requireLogin, checkMovieOwner } = require('../middleware/auth');

// List all movies
router.get('/', async (req, res) => {
    try {
        const movies = await Movie.find();
        res.render('movies/index', { movies }); // create index.ejs later
    } catch (err) {
        console.log(err);
        req.flash('error_msg', 'Error loading movies');
        res.redirect('/');
    }
});

// Add movie form
router.get('/add', requireLogin, (req, res) => {
    res.render('movies/add', { errors: [] });
});


//create a new move
router.post('/add', requireLogin, async (req, res)=>{
    const {name, description,year, genres, rating, screening } = req.body;
    let errors =[];

    if (!name|| !description||!year ||!genres ||!rating) {
        errors.push({msg: 'Please fill in all required fields' });
    }


    if (year && (isNaN(year)|| year < 1800 || year > 3000)) {
        errors.push({msg:'Please provide a valid year' });
    }

    if (rating &&(isNaN(rating) || rating < 0 || rating>10)) {
        errors.push({ msg: 'Rating must be between 0 and 10' });
    }


    if (errors.length> 0){
        return res.render('movies/add', { errors });
    }

    const genresArray= genres.split(',').map(g => g.trim()).filter(Boolean);

    try {
        const movie =new Movie({
            name,
            description,
            year:Number(year),
            genres: genresArray,
            rating: Number(rating),
            screening:screening || undefined,
            createdBy: (req.session && req.session.user) ? req.session.user._id : undefined
        });
        await movie.save();
        req.flash('success_msg','Movie added successfully');
        res.redirect('/movies');
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Error adding movie');
        res.redirect('/movies');
    }
});

//show movie details
router.get('/:id', async(req, res) => {
    try {
        const movie =await Movie.findById(req.params.id).populate('createdBy');
        if (!movie) {
            req.flash('error_msg', 'Movie not found');
            return res.redirect('/movies');
        }
        
        if (!movie.createdBy) movie.createdBy= { username: 'Unknown' };
        res.render('movies/show', {movie });
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Error loading movie');
        res.redirect('/movies');
    }
});

//edit form
router.get('/edit/:id', requireLogin, async (req, res) => {
    try {
        const movie=await Movie.findById(req.params.id);
        if (!movie) {
            req.flash('error_msg', 'Movie not found');
            return res.redirect('/movies');
        }

        if (!checkMovieOwner(movie, req.session.user)) {
            req.flash('error_msg', 'Not authorized');
            return res.redirect('/movies');
        }
        res.render('movies/edit', { movie, errors: [] });
    } catch (err){
        console.error(err);
        req.flash('error_msg', 'Error loading edit form');
        res.redirect('/movies');
    }
});

// update movie
router.post('/edit/:id', requireLogin, async (req, res) => {
    const { name, description, year, genres, rating, screening } = req.body;
    let errors = [];

    if (!name || !description || !year||!rating) {
        errors.push({ msg: 'Please fill in all required fields' });
    }

    if (year && (isNaN(year)|| year <1800 || year > 3000)) {
        errors.push({ msg: 'Please provide a valid year' });
    }

    if (rating &&(isNaN(rating)|| rating < 0 || rating > 10)) {
        errors.push({msg: 'Rating must be between 0 and 10' });
    }


    
    try {
        const movie =await Movie.findById(req.params.id);
        if (!movie) {
            req.flash('error_msg', 'Movie not found');
            return res.redirect('/movies');
        }

        if (errors.length >0) {
            return res.render('movies/edit', { movie, errors });
        }

        movie.name=name;
        movie.description= description;
        movie.year =Number(year);
        movie.genres=genres ? genres.split(',').map(g => g.trim()).filter(Boolean) : [];
        movie.rating = Number(rating);
        movie.screening=screening || movie.screening;

        await movie.save();
        req.flash('success_msg', 'Movie updated');
        res.redirect(`/movies/${movie._id}`);
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Error updating movie');
        res.redirect('/movies');
    }
});

//delete movie
router.post('/delete/:id', requireLogin, async (req, res) => {
    try {

        const movie = await Movie.findById(req.params.id);

        if (!movie) {
        req.flash('error_msg', 'Movie not found');
        res.redirect('/movies')
        }

        if (!checkMovieOwner(movie, req.session.user)) {
            req.flash('error_msg', "Not authorized");
            return res.redirect('/movies');
        }

        await movie.deleteOne();
        req.flash('success_msg', 'Movie deleted');
        res.redirect('/movies');
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Error deleting movie');
        res.redirect('/movies');
    }
});


module.exports = router;

