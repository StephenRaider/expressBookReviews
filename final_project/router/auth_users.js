const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Returns true if the username is a non-empty string that is not already registered
const isValid = (username)=>{
  if (typeof username !== 'string' || username.trim() === '') return false;
  return !users.some((user) => user.username === username);
}

// Returns true if the username and password match a registered user
const authenticatedUser = (username,password)=>{
  return users.some((user) => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({message: "Invalid login. Check username and password"});
  }
  // Sign a JWT and keep it in the session
  const accessToken = jwt.sign({ data: password }, 'access', { expiresIn: 60 * 60 });
  req.session.authorization = { accessToken, username };
  return res.status(200).json({message: "User successfully logged in"});
});

// Add a book review (or modify the logged-in user's existing review)
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization.username;
  if (!books[isbn]) {
    return res.status(404).json({message: `Book with ISBN ${isbn} not found`});
  }
  if (!review) {
    return res.status(400).json({message: "Please provide a review as a query parameter"});
  }
  const alreadyReviewed = books[isbn].reviews[username] !== undefined;
  books[isbn].reviews[username] = review;
  return res.status(200).json({
    message: alreadyReviewed
      ? `Review for the book with ISBN ${isbn} modified successfully`
      : `Review for the book with ISBN ${isbn} added successfully`,
    reviews: books[isbn].reviews
  });
});

// Delete the logged-in user's review for a book
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;
  if (!books[isbn]) {
    return res.status(404).json({message: `Book with ISBN ${isbn} not found`});
  }
  if (books[isbn].reviews[username] === undefined) {
    return res.status(404).json({message: `No review by ${username} found for the book with ISBN ${isbn}`});
  }
  delete books[isbn].reviews[username];
  return res.status(200).json({message: `Review for the book with ISBN ${isbn} posted by ${username} deleted`});
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
