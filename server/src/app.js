const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const driveRoutes = require('./routes/driveRoutes');
const userRoutes = require('./routes/userRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/drives', driveRoutes);
app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);

// 404 for any route not matched above
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// Central error handler: Express recognises it by the 4 arguments
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Duplicate key from a unique index (e.g. two registrations with the same email at once)
  if (err.code === 11000) {
    return res
      .status(409)
      .json({ message: 'Duplicate value', fields: Object.keys(err.keyValue || {}) });
  }

  // Mongoose schema validation failed (e.g. cgpa above 10)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  // Invalid MongoDB id in the URL (e.g. /api/drives/abc)
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}` });
  }

  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
  if (status === 500) console.error(err);
});

module.exports = app;
