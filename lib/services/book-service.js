import bookRepository from '../repositories/book-repository.js';
import { httpError } from '../utils/validation.js';
import { withAuthor } from './with-author.js';

class BookService {
  async createBook(title, author, price, isbn, language, numberOfPages, publisher) {
    return withAuthor(author, () => bookRepository.create({
      title, author, price, isbn, language, numberOfPages, publisher
    }));
  }

  async getAllBooks(page) {
    return bookRepository.getAll(page);
  }

  async getBookById(id) {
    return bookRepository.getById(id);
  }

  async updateBook(id, fields) {
    const changes = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));
    if (!Object.keys(changes).length) throw httpError(400, 'No book fields supplied');
    const update = () => bookRepository.update(id, changes);
    return changes.author === undefined ? update() : withAuthor(changes.author, update);
  }

  async deleteBook(id) {
    return bookRepository.deleteById(id);
  }
}

export default new BookService();
