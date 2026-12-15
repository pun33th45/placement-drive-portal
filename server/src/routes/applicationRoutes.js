const express = require('express');
const { body } = require('express-validator');
const applicationController = require('../controllers/applicationController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

const router = express.Router();

const statusRules = [
  body('status')
    .isIn(['applied', 'shortlisted', 'rejected'])
    .withMessage("Status must be 'applied', 'shortlisted', or 'rejected'"),
];

router.get('/me', auth, requireRole('student'), applicationController.getMyApplications);
router.patch(
  '/:id/status',
  auth,
  requireRole('coordinator'),
  statusRules,
  validate,
  applicationController.updateApplicationStatus,
);

module.exports = router;
