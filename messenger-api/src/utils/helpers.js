const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
};

const hashPassword = async (password) => await bcrypt.hash(password, 10);
const comparePassword = async (password, hashed) => await bcrypt.compare(password, hashed);

module.exports = { generateAccessToken, generateRefreshToken, hashPassword, comparePassword };
