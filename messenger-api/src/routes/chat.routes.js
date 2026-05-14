const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth.middleware');
const { getMyChats, createOrGetChat } = require('../controllers/chat.controller');

router.use(protect);

router.get('/', getMyChats);
router.post('/', createOrGetChat);

module.exports = router;
