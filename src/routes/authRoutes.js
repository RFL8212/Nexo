const express = require('express');
const { body } = require('express-validator');
const { login } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/login',
  [body('email').isEmail(), body('password').isString().notEmpty()],
  login
);

module.exports = router;
