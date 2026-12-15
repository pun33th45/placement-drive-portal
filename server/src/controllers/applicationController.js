const Application = require('../models/Application');

async function getMyApplications(req, res, next) {
  try {
    const applications = await Application.find({ student: req.user._id })
      .sort({ createdAt: -1 })
      .populate('drive', 'company title deadline location mode');

    res.json({ applications });
  } catch (err) {
    next(err);
  }
}

async function updateApplicationStatus(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate('drive');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (application.drive.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    application.status = req.body.status;
    await application.save();

    res.json({ application });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyApplications, updateApplicationStatus };
