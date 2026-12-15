const Drive = require('../models/Drive');
const Application = require('../models/Application');
const checkEligibility = require('../utils/eligibility');

const WRITABLE_FIELDS = [
  'company',
  'title',
  'description',
  'stipend',
  'location',
  'mode',
  'deadline',
  'eligibility',
];

const ELIGIBILITY_FIELDS = ['programs', 'years', 'branches', 'minCgpa'];

function pickWritableFields(body) {
  const data = {};
  for (const field of WRITABLE_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  return data;
}

function withStudentExtras(drive, req, appliedSet) {
  if (req.user.role !== 'student') {
    return drive;
  }
  const plain = drive.toJSON();
  plain.myEligibility = checkEligibility(req.user, drive);
  plain.hasApplied = appliedSet.has(drive._id.toString());
  return plain;
}

async function createDrive(req, res, next) {
  try {
    const data = pickWritableFields(req.body);
    data.createdBy = req.user._id;

    const drive = await Drive.create(data);

    res.status(201).json({ drive });
  } catch (err) {
    next(err);
  }
}

async function getDrives(req, res, next) {
  try {
    const filter = req.user.role === 'coordinator' ? { createdBy: req.user._id } : {};
    const drives = await Drive.find(filter).sort({ deadline: 1 });

    let appliedSet = new Set();
    if (req.user.role === 'student') {
      const applications = await Application.find({ student: req.user._id }).select('drive');
      appliedSet = new Set(applications.map((application) => application.drive.toString()));
    }

    res.json({ drives: drives.map((drive) => withStudentExtras(drive, req, appliedSet)) });
  } catch (err) {
    next(err);
  }
}

async function getDriveById(req, res, next) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ message: 'Drive not found' });
    }

    const appliedSet = new Set();
    if (req.user.role === 'student') {
      const applied = await Application.exists({ student: req.user._id, drive: drive._id });
      if (applied) {
        appliedSet.add(drive._id.toString());
      }
    }

    res.json({ drive: withStudentExtras(drive, req, appliedSet) });
  } catch (err) {
    next(err);
  }
}

async function updateDrive(req, res, next) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ message: 'Drive not found' });
    }
    if (drive.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { eligibility, ...data } = pickWritableFields(req.body);
    Object.assign(drive, data);

    if (eligibility) {
      for (const key of ELIGIBILITY_FIELDS) {
        if (eligibility[key] !== undefined) {
          drive.eligibility[key] = eligibility[key];
        }
      }
    }

    await drive.save();

    res.json({ drive });
  } catch (err) {
    next(err);
  }
}

async function deleteDrive(req, res, next) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ message: 'Drive not found' });
    }
    if (drive.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await drive.deleteOne();

    res.json({ message: 'Drive deleted' });
  } catch (err) {
    next(err);
  }
}

async function applyToDrive(req, res, next) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ message: 'Drive not found' });
    }

    const result = checkEligibility(req.user, drive);
    if (!result.eligible) {
      return res.status(403).json({ message: 'Not eligible', reasons: result.reasons });
    }

    let application;
    try {
      application = await Application.create({ student: req.user._id, drive: drive._id });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: 'Already applied' });
      }
      throw err;
    }

    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
}

async function getApplicants(req, res, next) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ message: 'Drive not found' });
    }
    if (drive.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const applicants = await Application.find({ drive: drive._id })
      .sort({ createdAt: -1 })
      .populate('student', 'name email program year branch cgpa');

    res.json({ applicants });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createDrive,
  getDrives,
  getDriveById,
  updateDrive,
  deleteDrive,
  applyToDrive,
  getApplicants,
};
