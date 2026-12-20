import { expect, it } from 'vitest';
import { pagination, requireId } from '../../lib/utils/validation.js';
import authorService from '../../lib/services/author-service.js';
import bookService from '../../lib/services/book-service.js';

it('bounds the page size and rejects malformed identifiers', () => {
  expect(pagination()).toEqual({ skip: 0, limit: 20 });
  expect(pagination({ page: '3', limit: '5' })).toEqual({ skip: 10, limit: 5 });
  for (const limit of ['101', '0', '-1', '2.5', ['1']]) {
    expect(() => pagination({ limit })).toThrow();
  }
  expect(() => requireId('bad')).toThrow();
});

it('rejects ambiguous and impossible dates before saving', async () => {
  for (const date of ['03.06.1924', '2023-02-29', null]) {
    await expect(authorService.createAuthor('A', 'B', date)).rejects.toMatchObject({ status: 400 });
  }
});

it('rejects empty changes', async () => {
  await expect(bookService.updateBook('id', { isbn: undefined })).rejects.toMatchObject({ status: 400 });
});
