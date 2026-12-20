import authorRepository from '../repositories/author-repository.js';
import bookRepository from '../repositories/book-repository.js';
import { httpError } from '../utils/validation.js';
import { withAuthor } from './with-author.js';

class AuthorService {
  async createAuthor(name, country, birthDate) {
    const date = new Date(birthDate);
    if (typeof birthDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) ||
        Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== birthDate) {
      throw httpError(400, 'Use a valid birthDate in YYYY-MM-DD format');
    }
    return authorRepository.create({ name, country, birthDate: date });
  }

  async getAllAuthors(page) {
    return authorRepository.getAll(page);
  }

  async deleteAuthor(id) {
    return withAuthor(id, async () => {
      if (await bookRepository.hasAuthor(id)) throw httpError(409, 'Author still has books');
      return authorRepository.deleteById(id);
    });
  }
}

export default new AuthorService();
