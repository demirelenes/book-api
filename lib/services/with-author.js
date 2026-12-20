import mongoose from 'mongoose';
import authorRepository from '../repositories/author-repository.js';
import { httpError, requireId } from '../utils/validation.js';

mongoose.set('transactionAsyncLocalStorage', true);
const pending = new Map();

export async function withAuthor(id, work) {
  requireId(id);
  const key = id.toLowerCase();
  const { setName, msg } = await mongoose.connection.db.admin().command({ hello: 1 });
  if (setName || msg === 'isdbgrid') {
    // Competing deletes and book writes must touch the same document.
    return mongoose.connection.transaction(async () => {
      if (!await authorRepository.lock(key)) throw httpError(404, 'Author not found');
      return work();
    });
  }

  // Standalone MongoDB only supports coordination inside this process.
  const previous = pending.get(key) ?? Promise.resolve();
  const operation = previous.catch(() => {}).then(async () => {
    if (!await authorRepository.exists(key)) throw httpError(404, 'Author not found');
    return work();
  });
  pending.set(key, operation);
  try {
    return await operation;
  } finally {
    if (pending.get(key) === operation) pending.delete(key);
  }
}
