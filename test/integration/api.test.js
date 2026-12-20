import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import mongoose from 'mongoose';
import app from '../../lib/app.js';
import Book from '../../lib/models/book.js';

describe.runIf(process.env.TEST_MONGODB_URI)('HTTP and MongoDB', () => {
  let server;
  const dbName = 'book_test_' + randomUUID().replaceAll('-', '');
  beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGODB_URI, { dbName });
    await Book.init();
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
  });
  afterAll(async () => {
    server?.close();
    if (mongoose.connection.db?.databaseName === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  async function request(method, path, expected, data) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/${path}`, {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    expect(response.status).toBe(expected);
    return response.json();
  }

  it('rejects invalid IDs and data', async () => {
    for (const method of ['GET', 'PUT', 'DELETE']) await request(method, 'books/bad', 400);
    await request('DELETE', 'authors/bad', 400);
    await request('POST', 'authors', 400, { birthDate: '2000-01-01' });
    await request('GET', 'books?limit=101', 400);
  });

  it('serializes competing book creation and author deletion', async () => {
    const author = await request('POST', 'authors', 201, {
      name: 'Concurrent', country: 'TR', birthDate: '2001-01-01'
    });
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const [created, deleted] = await Promise.all([
      fetch(base + '/books', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: author._id, title: 'Concurrent', price: 1,
          isbn: 'concurrent', language: 'EN', numberOfPages: 1, publisher: 'Test' })
      }),
      fetch(base + '/authors/' + author._id, { method: 'DELETE' })
    ]);
    expect([[201, 409], [404, 200]]).toContainEqual([created.status, deleted.status]);
    if (created.ok) {
      await request('DELETE', 'books/' + (await created.json())._id, 200);
      await request('DELETE', 'authors/' + author._id, 200);
    }
  });

  it('protects linked authors, unique ISBNs and partial updates', async () => {
    const author = await request('POST', 'authors', 201, {
      name: 'Test', country: 'TR', birthDate: '1924-06-03'
    });
    expect(author.birthDate).toBe('1924-06-03T00:00:00.000Z');
    const book = { author: author._id, title: 'Book', price: 1, isbn: '1',
      language: 'EN', numberOfPages: 5, publisher: 'Publisher' };
    const first = await request('POST', 'books', 201, book);
    await request('POST', 'books', 409, book);
    const second = await request('POST', 'books', 201, { ...book, isbn: '2' });
    await request('PUT', 'books/' + second._id, 409, { isbn: '1' });
    await request('PUT', 'books/' + first._id, 400, { price: -1 });
    await request('PUT', 'books/' + first._id, 404, { author: new mongoose.Types.ObjectId() });
    expect((await request('PUT', 'books/' + first._id, 200, { price: 3 })).title).toBe('Book');
    expect((await request('GET', 'books?page=2&limit=1', 200))[0]._id).toBe(second._id);
    await request('DELETE', 'authors/' + author._id, 409);
    for (const item of [first, second]) await request('DELETE', 'books/' + item._id, 200);
    await request('DELETE', 'authors/' + author._id, 200);
    await request('POST', 'books', 404, book);
  });
});
