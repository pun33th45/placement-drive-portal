const Drive = require('../models/Drive');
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

function withEligibility(drive, req) {
  if (req.user.role !== 'student') {
    return drive;
  }
  const plain = drive.toJSON();
  plain.myEligibility = checkEligibility(req.user, drive);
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

    res.json({ drives: drives.map((drive) => withEligibility(drive, req)) });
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

    res.json({ drive: withEligibility(drive, req) });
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

module.exports = { createDrive, getDrives, getDriveById, updateDrive, deleteDrive };
