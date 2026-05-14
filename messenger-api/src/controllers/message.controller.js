const prisma = require('../config/db');

const sendMessage = async (req, res) => {
  const { chatId, content } = req.body;

  try {
    const chat = await prisma.chat.findUnique({ where: { id: parseInt(chatId) } });

    if (!chat) return res.status(404).json({ message: "Чат не найден" });

    if (chat.user1Id !== req.user.id && chat.user2Id !== req.user.id) {
      return res.status(403).json({ message: "Нет доступа к чату" });
    }

    const message = await prisma.message.create({
      data: {
        content,
        senderId: req.user.id,
        receiverId: chat.user1Id === req.user.id ? chat.user2Id : chat.user1Id,
        chatId: parseInt(chatId)
      },
      include: {
        sender: { select: { id: true, username: true, fullName: true } }
      }
    });

    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Ошибка отправки сообщения" });
  }
};

const getChatMessages = async (req, res) => {
  const { chatId } = req.params;

  try {
    const messages = await prisma.message.findMany({
      where: { chatId: parseInt(chatId) },
      include: {
        sender: { select: { id: true, username: true, fullName: true } }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Ошибка получения сообщений" });
  }
};

module.exports = {
  sendMessage,
  getChatMessages
};