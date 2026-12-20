import mongoose from 'mongoose';

export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

export function requireId(value) {
  if (typeof value !== 'string' || !mongoose.isObjectIdOrHexString(value)) {
    throw httpError(400, 'Invalid ID');
  }
}

export function validateId(req, res, next, value) {
  requireId(value);
  next();
}

export function pagination({ page = '1', limit = '20' } = {}) {
  const valid = value => typeof value === 'string' && /^[1-9]\d*$/.test(value);
  const skip = (Number(page) - 1) * Number(limit);
  if (!valid(page) || !valid(limit) || Number(limit) > 100 || !Number.isSafeInteger(skip)) {
    throw httpError(400, 'Use a positive page and a limit between 1 and 100');
  }
  return { skip, limit: Number(limit) };
}
