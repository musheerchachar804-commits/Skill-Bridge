const express = require('express');
const router = express.Router();
const {
  getConversations,
  getMessages,
  sendMessage,
  startConversation
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/conversations', protect, getConversations);
router.post('/start', protect, startConversation);
router.get('/:conversationId', protect, getMessages);
router.post('/', protect, sendMessage);

module.exports = router;
