import book from '../models/book.js';

class bookRepository {
  async create(bookData) {
    const newBook = new book(bookData);
    return await newBook.save();
  }

  async getAll({ skip, limit }) {
    return await book.find().sort({ _id: 1 }).skip(skip).limit(limit);
  }

  async getById(id) {
    return await book.findById(id);
  }

  async hasAuthor(id) {
    return book.exists({ author: id });
  }

  async update(id, updatedBookData) {
    return await book.findByIdAndUpdate(id, updatedBookData, { 
      returnDocument: 'after',
      runValidators: true
    });
  }

  async deleteById(id) {
    return await book.findByIdAndDelete(id);
  }
}

export default new bookRepository();
