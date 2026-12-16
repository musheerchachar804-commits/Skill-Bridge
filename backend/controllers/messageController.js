const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { getIO } = require('../sockets/socketHandler');

// @desc    Get all conversations for the current user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id
    })
      .populate('participants', 'name email avatar role location')
      .populate('project', 'title status budget')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: conversations
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/messages/:conversationId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }

    // Security check: only participants can view messages
    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user.id
    );

    if (!isParticipant && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view these messages.' });
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark messages sent to current user as read
    await Message.updateMany(
      {
        conversation: conversationId,
        recipient: req.user.id,
        isRead: false
      },
      { isRead: true }
    );

    // Reset unread count for current user
    if (conversation.unreadCounts) {
      conversation.unreadCounts.set(req.user.id.toString(), 0);
      await conversation.save();
    }

    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, recipientId, text, projectId, attachments } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text cannot be empty.' });
    }

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found.' });
      }

      // Security check
      const isParticipant = conversation.participants.some(
        (p) => p.toString() === req.user.id
      );
      if (!isParticipant) {
        return res.status(403).json({ success: false, message: 'Not authorized.' });
      }
    } else if (recipientId) {
      // Find or create conversation between req.user.id and recipientId
      conversation = await Conversation.findOne({
        participants: { $all: [req.user.id, recipientId] }
      });

      if (!conversation) {
        conversation = await Conversation.create({
          participants: [req.user.id, recipientId],
          project: projectId || null,
          unreadCounts: {
            [req.user.id.toString()]: 0,
            [recipientId.toString()]: 0
          }
        });
      }
    } else {
      return res.status(400).json({ success: false, message: 'Recipient or conversation ID required.' });
    }

    // Determine recipient
    const otherParticipantId = conversation.participants.find(
      (p) => p.toString() !== req.user.id
    );

    const targetRecipient = recipientId || otherParticipantId;

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user.id,
      recipient: targetRecipient,
      text: text.trim(),
      attachments: attachments || []
    });

    // Update conversation lastMessage and increment unread for recipient
    const currentRecipientUnread = (conversation.unreadCounts?.get(targetRecipient.toString()) || 0) + 1;
    conversation.lastMessage = {
      text: text.trim(),
      sender: req.user.id,
      createdAt: new Date()
    };
    if (conversation.unreadCounts) {
      conversation.unreadCounts.set(targetRecipient.toString(), currentRecipientUnread);
    }
    await conversation.save();

    const populatedMessage = await Message.findById(message._id).populate('sender', 'name avatar');

    // Store persistent notification in MongoDB for recipient
    let savedNotification = null;
    try {
      savedNotification = await Notification.create({
        recipient: targetRecipient,
        sender: req.user.id,
        type: 'new_message',
        title: `New message from ${req.user.name}`,
        message: text.trim().length > 80 ? `${text.trim().slice(0, 80)}...` : text.trim(),
        link: req.user.role === 'freelancer' ? '/client/messages' : '/freelancer/messages'
      });
    } catch (notifErr) {
      // non-fatal
    }

    // Emit Socket.IO real-time event to conversation room and to recipient's private room
    try {
      const io = getIO();
      if (io) {
        io.to(`conversation_${conversation._id}`).emit('new_message', populatedMessage);
        io.to(`user_${targetRecipient}`).emit('message_notification', {
          conversationId: conversation._id,
          message: populatedMessage
        });
        if (savedNotification) {
          io.to(`user_${targetRecipient}`).emit('new_notification', savedNotification);
        }
      }
    } catch (socketErr) {
      // socket error silent catch
    }

    res.status(201).json({
      success: true,
      data: populatedMessage
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get or create conversation between current user and target user
// @route   POST /api/messages/start
// @access  Private
const startConversation = async (req, res, next) => {
  try {
    const { recipientId, projectId } = req.body;

    if (!recipientId) {
      return res.status(400).json({ success: false, message: 'Recipient ID is required.' });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user.id, recipientId] }
    })
      .populate('participants', 'name email avatar role location')
      .populate('project', 'title status budget');

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user.id, recipientId],
        project: projectId || null,
        unreadCounts: {
          [req.user.id.toString()]: 0,
          [recipientId.toString()]: 0
        }
      });

      conversation = await Conversation.findById(conversation._id)
        .populate('participants', 'name email avatar role location')
        .populate('project', 'title status budget');
    }

    res.status(200).json({
      success: true,
      data: conversation
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  startConversation
};
