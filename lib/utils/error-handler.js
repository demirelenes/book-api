export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A book with the same ISBN already exists' });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid field value' });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err.stack);
  return res.status(500).json({ error: 'Internal Server Error' });
}
