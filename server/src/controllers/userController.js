const PROFILE_FIELDS = ['program', 'year', 'branch', 'cgpa'];

async function updateProfile(req, res, next) {
  try {
    for (const field of PROFILE_FIELDS) {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    }

    await req.user.save();

    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
}

module.exports = { updateProfile };
