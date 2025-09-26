// models/userModel.js
let users = [];

function createUser(nombre, email, password) {
  const user = { id: Date.now(), nombre, email, password };
  users.push(user);
  return user;
}

function findUserByEmail(email) {
  return users.find((u) => u.email === email);
}

module.exports = { createUser, findUserByEmail };
