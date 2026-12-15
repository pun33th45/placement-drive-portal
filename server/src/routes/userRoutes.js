const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

const router = express.Router();

const PROFILE_FIELDS = ['program', 'year', 'branch', 'cgpa'];

const profileRules = [
  body('program')
    .optional()
    .isIn(['BTech', 'BCA', 'MCA', 'MTech'])
    .withMessage("Program must be 'BTech', 'BCA', 'MCA', or 'MTech'"),
  body('year')
    .optional()
    .isInt({ min: 1, max: 4 })
    .withMessage('Year must be an integer from 1 to 4')
    .toInt(),
  body('branch').optional().trim().notEmpty().withMessage('Branch is required'),
  body('cgpa')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be a number from 0 to 10')
    .toFloat(),
  body().custom((_, { req }) => PROFILE_FIELDS.some((field) => req.body[field] !== undefined))
    .withMessage('At least one of program, year, branch, cgpa is required'),
];

router.put('/profile', auth, requireRole('student'), profileRules, validate, userController.updateProfile);

module.exports = router;
