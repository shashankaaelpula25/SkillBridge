exports.notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

exports.errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(', ') });
  }
  if (error.code === 11000) return res.status(409).json({ message: 'Duplicate record' });
  res.status(error.status || 500).json({ message: error.message || 'Internal server error' });
};
