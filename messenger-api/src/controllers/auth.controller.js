const prisma = require('../config/db');
const { hashPassword, comparePassword, generateAccessToken, generateRefreshToken } = require('../utils/helpers');

const register = async (req, res) => {
  const { email, password, username, fullName } = req.body;
  try {
    const existing = await prisma.user.findFirst({ where: { OR: [{email}, {username}] } });
    if (existing) return res.status(400).json({ message: "Пользователь уже существует" });

    const hashed = await hashPassword(password);
    const user = await prisma.user.create({ data: { email, password: hashed, username, fullName } });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.status(201).json({ message: "Регистрация успешна", user: {id: user.id, email, username, fullName}, accessToken, refreshToken });
  } catch (error) {
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await comparePassword(password, user.password))) {
      return res.status(401).json({ message: "Неверные данные" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.user.update({ where: {id: user.id}, data: {lastSeen: new Date()} });

    res.json({ message: "Успешный вход", user: {id: user.id, email: user.email, username: user.username}, accessToken, refreshToken });
  } catch (error) {
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

module.exports = { register, login };
