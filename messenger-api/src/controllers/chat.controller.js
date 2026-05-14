const prisma = require('../config/db');

const getMyChats = async (req, res) => {
  try {
    const chats = await prisma.chat.findMany({
      where: {
        OR: [
          { user1Id: req.user.id },
          { user2Id: req.user.id }
        ]
      },
      include: {
        user1: { select: { id: true, username: true, fullName: true, avatar: true, lastSeen: true } },
        user2: { select: { id: true, username: true, fullName: true, avatar: true, lastSeen: true } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: { sender: { select: { username: true } } }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    res.json(chats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Ошибка при получении чатов" });
  }
};

const createOrGetChat = async (req, res) => {
  const { user2Id } = req.body;

  try {
    if (user2Id === req.user.id) {
      return res.status(400).json({ message: "Нельзя создать чат с собой" });
    }

    let chat = await prisma.chat.findFirst({
      where: {
        OR: [
          { user1Id: req.user.id, user2Id: user2Id },
          { user1Id: user2Id, user2Id: req.user.id }
        ]
      },
      include: {
        user1: { select: { id: true, username: true, fullName: true } },
        user2: { select: { id: true, username: true, fullName: true } }
      }
    });

    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          user1Id: req.user.id,
          user2Id: user2Id
        },
        include: {
          user1: { select: { id: true, username: true, fullName: true } },
          user2: { select: { id: true, username: true, fullName: true } }
        }
      });
    }

    res.json(chat);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Ошибка при создании чата" });
  }
};

module.exports = {
  getMyChats,
  createOrGetChat
};