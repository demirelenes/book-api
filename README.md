# Book API

Node.js-based API for anonymous creation/getting of books using MongoDB as the database. The API allows you to perform CRUD operations on books.

## Features

- Create a new book with title, author, price, ISBN, language, number of pages, and publisher.
- Retrieve a list of all books or a specific book by ID.
- Update an existing book's information.
- Delete a book by its ID.

## Technologies Used

- Node.js 24 LTS
- Express.js
- MongoDB
- JavaScript (ES6+)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/demirelenes/book-api.git
   ```
2. Install dependencies:
   ```bash
   cd book-api
   npm ci
   ```
3. Copy `.env.example` to `.env` and configure your local MongoDB instance. Keep credentials out of Git. The defaults are
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/book_api
   PORT=3000
   ```
4. Start the app 
   ```
   npm start
   ```
5. Run the unit tests
   ```
   npm test
   ```

## API Endpoints

```POST /api/authors``` Create a new author

Request Body
```json
{
  "name": "Franz Kafka",
  "country": "Czech",
  "birthDate": "1883-07-03"
}

```

Response Body
```json
{
  "_id": "65f000000000000000000001",
  "name": "Franz Kafka",
  "country": "Czech",
  "birthDate": "1883-07-03T00:00:00.000Z",
  "__v": 0
}

```

```GET /api/authors``` Retrieve a page of authors

```DELETE /api/authors/:id``` Delete an author by ID

```POST /api/books``` Create a new book

Request Body
```json
{
  "title": "The Metamorphosis",
  "author": "65f000000000000000000001",
  "price": 29.99,
  "isbn": "978-3-16-148410-0",
  "language": "English",
  "numberOfPages": 180,
  "publisher": "Smith"
}

```

Response Body
```json
{
  "_id": "65f000000000000000000002",
  "title": "The Metamorphosis",
  "author": "65f000000000000000000001",
  "price": 29.99,
  "isbn": "978-3-16-148410-0",
  "language": "English",
  "numberOfPages": 180,
  "publisher": "Smith",
  "__v": 0
}

```

```GET /api/books``` Retrieve a page of books

```GET /api/books/:id``` Retrieve a book by ID

```PUT /api/books/:id``` Update a book by ID (Request Body: Fields to update)

```DELETE /api/books/:id``` Delete a book by ID

## API behavior

- Pass an existing author ID when creating a book or changing its author. Missing authors return 404. Delete or reassign an author's books before deleting the author.
- Duplicate ISBNs and deletion of an author with books return 409. Invalid IDs, malformed dates and validation errors return 400. Submit birth dates as YYYY-MM-DD.
- Lists return arrays ordered by ID. Both endpoints accept positive integer page and limit parameters, for example `GET /api/books?page=2&limit=20`. The defaults are page 1 and limit 20. The maximum limit is 100.
- Server startup waits for MongoDB and the book index. Use a replica set for atomic cross-collection changes. Standalone MongoDB coordinates author changes only within one API process.

## Integration tests

Set `TEST_MONGODB_URI` to a disposable local MongoDB instance and run `npm test`. The suite creates and removes a uniquely named test database. Without this variable the database tests are skipped.
