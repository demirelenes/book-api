import author from '../models/author.js';

class authorRepository {
  async create(authorData) {
    const newAuthor = new author(authorData);
    return await newAuthor.save();
  }

  async getAll({ skip, limit }) {
    return await author.find().sort({ _id: 1 }).skip(skip).limit(limit);
  }

  async lock(id) {
    return author.findByIdAndUpdate(id, { $inc: { __v: 1 } });
  }

  async exists(id) {
    return author.exists({ _id: id });
  }

  async deleteById(id) {
    return await author.findByIdAndDelete(id);
  }
}

export default new authorRepository();
