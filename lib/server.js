import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import Book from './models/book.js';

try {
  await mongoose.connect(process.env.MONGODB_URI);
  await Book.init();
  const port = process.env.PORT || 3000;
  app.listen(port, error => {
    if (error) {
      console.error('Server failed to listen');
      process.exitCode = 1;
      return mongoose.disconnect();
    }
    console.log(`Server is running on port ${port}`);
  });
} catch {
  console.error('Database initialization failed');
  await mongoose.disconnect();
  process.exitCode = 1;
}
