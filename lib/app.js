import express from 'express';
import morgan from 'morgan';
import errorHandler from './utils/error-handler.js';
import bookRoutes from './routes/book-routes.js';
import authorRoutes from './routes/author-routes.js'

// Create Express app
const app = express();

// Middleware
app.use(morgan('dev')); // Logger
app.use(express.json()); // Body parser

app.use('/api', bookRoutes);
app.use('/api', authorRoutes);

// Error handling middleware
app.use(errorHandler);

export default app;
