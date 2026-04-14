const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authcontroller');

// Register route
router.post('/register', register);


router.post('/login', login);

module.exports = router;