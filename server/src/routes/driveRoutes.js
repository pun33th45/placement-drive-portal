const express = require('express');
const { body } = require('express-validator');
const driveController = require('../controllers/driveController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

const router = express.Router();

const createRules = [
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('deadline')
    .isISO8601()
    .withMessage('Deadline must be a valid date')
    .custom((value) => new Date(value) > new Date())
    .withMessage('Deadline must be in the future'),
  body('mode')
    .optional()
    .isIn(['onsite', 'remote', 'hybrid'])
    .withMessage("Mode must be 'onsite', 'remote', or 'hybrid'"),
  body('eligibility.minCgpa')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('minCgpa must be a number from 0 to 10'),
  body('eligibility.years').optional().isArray().withMessage('years must be an array'),
  body('eligibility.years.*')
    .optional()
    .isInt({ min: 1, max: 4 })
    .withMessage('Each year must be an integer from 1 to 4'),
  body('eligibility.programs').optional().isArray().withMessage('programs must be an array'),
  body('eligibility.programs.*')
    .optional()
    .isIn(['BTech', 'BCA', 'MCA', 'MTech'])
    .withMessage("Each program must be 'BTech', 'BCA', 'MCA', or 'MTech'"),
];

const updateRules = [
  body('company').optional().trim().notEmpty().withMessage('Company is required'),
  body('title').optional().trim().notEmpty().withMessage('Title is required'),
  body('deadline').optional().isISO8601().withMessage('Deadline must be a valid date'),
  body('mode')
    .optional()
    .isIn(['onsite', 'remote', 'hybrid'])
    .withMessage("Mode must be 'onsite', 'remote', or 'hybrid'"),
  body('eligibility.minCgpa')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('minCgpa must be a number from 0 to 10'),
  body('eligibility.years').optional().isArray().withMessage('years must be an array'),
  body('eligibility.years.*')
    .optional()
    .isInt({ min: 1, max: 4 })
    .withMessage('Each year must be an integer from 1 to 4'),
  body('eligibility.programs').optional().isArray().withMessage('programs must be an array'),
  body('eligibility.programs.*')
    .optional()
    .isIn(['BTech', 'BCA', 'MCA', 'MTech'])
    .withMessage("Each program must be 'BTech', 'BCA', 'MCA', or 'MTech'"),
];

router.get('/', auth, driveController.getDrives);
router.get('/:id', auth, driveController.getDriveById);
router.post(
  '/',
  auth,
  requireRole('coordinator'),
  createRules,
  validate,
  driveController.createDrive,
);
router.put(
  '/:id',
  auth,
  requireRole('coordinator'),
  updateRules,
  validate,
  driveController.updateDrive,
);
router.delete('/:id', auth, requireRole('coordinator'), driveController.deleteDrive);
router.post('/:id/apply', auth, requireRole('student'), driveController.applyToDrive);
router.get('/:id/applicants', auth, requireRole('coordinator'), driveController.getApplicants);

module.exports = router;
