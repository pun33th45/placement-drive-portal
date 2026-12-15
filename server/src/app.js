const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);

// 404 for any route not matched above
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// Central error handler: Express recognises it by the 4 arguments
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
  if (status === 500) console.error(err);
});

module.exports = app;
