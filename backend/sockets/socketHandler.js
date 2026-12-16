const socketIO = require('socket.io');

let io = null;
const onlineUsers = new Map(); // userId -> socketId

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    // User registers their active presence
    socket.on('register_user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        onlineUsers.set(userId, socket.id);
        io.emit('user_online', { userId, status: 'online' });
      }
    });

    // Join specific conversation room
    socket.on('join_conversation', (conversationId) => {
      if (conversationId) {
        socket.join(`conversation_${conversationId}`);
      }
    });

    // Leave conversation room
    socket.on('leave_conversation', (conversationId) => {
      if (conversationId) {
        socket.leave(`conversation_${conversationId}`);
      }
    });

    // Real-time typing indicators
    socket.on('typing', ({ conversationId, userName, userId }) => {
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        conversationId,
        userName,
        userId
      });
    });

    socket.on('stop_typing', ({ conversationId, userId }) => {
      socket.to(`conversation_${conversationId}`).emit('user_stopped_typing', {
        conversationId,
        userId
      });
    });

    // WebRTC Audio / Video Call Signaling
    socket.on('call_user', ({ toUserId, fromUser, conversationId, callType, offer }) => {
      if (!toUserId || !offer) return;
      io.to(`user_${toUserId}`).emit('incoming_call', {
        fromUser,
        conversationId,
        callType: callType || 'audio',
        offer
      });
    });

    socket.on('answer_call', ({ toUserId, answer }) => {
      if (!toUserId || !answer) return;
      io.to(`user_${toUserId}`).emit('call_accepted', { answer });
    });

    socket.on('reject_call', ({ toUserId, reason }) => {
      if (!toUserId) return;
      io.to(`user_${toUserId}`).emit('call_rejected', {
        reason: reason || 'Call declined'
      });
    });

    socket.on('end_call', ({ toUserId }) => {
      if (!toUserId) return;
      io.to(`user_${toUserId}`).emit('call_ended');
    });

    socket.on('ice_candidate', ({ toUserId, candidate }) => {
      if (!toUserId || !candidate) return;
      io.to(`user_${toUserId}`).emit('ice_candidate', { candidate });
    });

    // Query online status of a specific user
    socket.on('check_user_online', (targetUserId, callback) => {
      if (typeof callback === 'function') {
        callback({ online: onlineUsers.has(targetUserId) });
      }
    });

    socket.on('disconnect', () => {
      for (const [userId, sockId] of onlineUsers.entries()) {
        if (sockId === socket.id) {
          onlineUsers.delete(userId);
          io.emit('user_offline', { userId, status: 'offline' });
          break;
        }
      }
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

module.exports = { initSocket, getIO };
