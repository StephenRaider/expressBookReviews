const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req,res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!isValid(username)) {
    return res.status(409).json({message: "User already exists!"});
  }
  users.push({ username, password });
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn], null, 4));
  }
  return res.status(404).json({message: `No book found with ISBN ${isbn}`});
 });

// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  const matches = Object.keys(books)
    .filter((isbn) => books[isbn].author === author)
    .map((isbn) => ({ isbn, ...books[isbn] }));
  if (matches.length > 0) {
    return res.status(200).send(JSON.stringify({ booksbyauthor: matches }, null, 4));
  }
  return res.status(404).json({message: `No books found by author ${author}`});
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  const matches = Object.keys(books)
    .filter((isbn) => books[isbn].title === title)
    .map((isbn) => ({ isbn, ...books[isbn] }));
  if (matches.length > 0) {
    return res.status(200).send(JSON.stringify({ booksbytitle: matches }, null, 4));
  }
  return res.status(404).json({message: `No books found with title ${title}`});
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({message: `No book found with ISBN ${isbn}`});
});

// ---------------------------------------------------------------------------
// Tasks 10-13: the same lookups using Axios with Promises / async-await.
// Each route below calls the routes above through Axios.
// ---------------------------------------------------------------------------

// Task 10: get the list of books using async-await with Axios
public_users.get('/async/books', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({message: "Error fetching the list of books", error: error.message});
  }
});

// Task 11: get book details by ISBN using a Promise callback with Axios
public_users.get('/async/isbn/:isbn', (req, res) => {
  axios.get(`${BASE_URL}/isbn/${encodeURIComponent(req.params.isbn)}`)
    .then((response) => res.status(200).json(response.data))
    .catch((error) => {
      const status = error.response ? error.response.status : 500;
      return res.status(status).json({message: "Error fetching book by ISBN", error: error.message});
    });
});

// Task 12: get book details by author using async-await with Axios
public_users.get('/async/author/:author', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(req.params.author)}`);
    return res.status(200).json(response.data);
  } catch (error) {
    const status = error.response ? error.response.status : 500;
    return res.status(status).json({message: "Error fetching books by author", error: error.message});
  }
});

// Task 13: get book details by title using a Promise callback with Axios
public_users.get('/async/title/:title', (req, res) => {
  axios.get(`${BASE_URL}/title/${encodeURIComponent(req.params.title)}`)
    .then((response) => res.status(200).json(response.data))
    .catch((error) => {
      const status = error.response ? error.response.status : 500;
      return res.status(status).json({message: "Error fetching books by title", error: error.message});
    });
});

module.exports.general = public_users;
