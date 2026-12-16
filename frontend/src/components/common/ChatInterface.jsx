import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Send,
  MessageSquare,
  Paperclip,
  Check,
  CheckCheck,
  User,
  Search,
  Briefcase,
  Phone,
  Video
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import LoadingSpinner from './LoadingSpinner';

const ChatInterface = () => {
  const { user } = useAuth();
  const { socket, startCall, onlineUserIds, callState } = useSocket();
  const location = useLocation();
  const preferredConversationId = location.state?.conversationId;

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingConv, setLoadingConv] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Fetch all user conversations
  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      if (res.data.success) {
        setConversations(res.data.data);
        if (preferredConversationId) {
          const matched = res.data.data.find((c) => c._id === preferredConversationId);
          if (matched) {
            setActiveConversation(matched);
            return;
          }
        }
        if (!activeConversation && res.data.data.length > 0) {
          setActiveConversation(res.data.data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoadingConv(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch messages when active conversation changes
  useEffect(() => {
    if (!activeConversation) return;

    const fetchMessages = async () => {
      setLoadingMessages(true);
      try {
        const res = await api.get(`/messages/${activeConversation._id}`);
        if (res.data.success) {
          setMessages(res.data.data);
          // Clear unread badge in conversation list
          setConversations((prev) =>
            prev.map((c) =>
              c._id === activeConversation._id
                ? { ...c, unreadCounts: { ...(c.unreadCounts || {}), [user?._id]: 0 } }
                : c
            )
          );
        }
      } catch (err) {
        console.error('Failed to load messages:', err);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();

    // Join socket room
    if (socket) {
      socket.emit('join_conversation', activeConversation._id);
    }

    return () => {
      if (socket) {
        socket.emit('leave_conversation', activeConversation._id);
      }
    };
  }, [activeConversation, socket]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      if (activeConversation && msg.conversation === activeConversation._id) {
        setMessages((prev) => [...prev, msg]);
      }
      // Refresh conversation list to update snippets and timestamps
      fetchConversations();
    };

    const handleUserTyping = (data) => {
      if (activeConversation && data.conversationId === activeConversation._id) {
        setTypingUser(data.userName);
      }
    };

    const handleUserStoppedTyping = (data) => {
      if (activeConversation && data.conversationId === activeConversation._id) {
        setTypingUser(null);
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stopped_typing', handleUserStoppedTyping);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stopped_typing', handleUserStoppedTyping);
    };
  }, [socket, activeConversation]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    if (socket && activeConversation) {
      socket.emit('typing', {
        conversationId: activeConversation._id,
        userName: user?.name,
        userId: user?._id
      });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', {
          conversationId: activeConversation._id,
          userId: user?._id
        });
      }, 2000);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversation) return;

    const textToSend = inputText.trim();
    setInputText('');

    if (socket && activeConversation) {
      socket.emit('stop_typing', {
        conversationId: activeConversation._id,
        userId: user?._id
      });
    }

    try {
      const res = await api.post('/messages', {
        conversationId: activeConversation._id,
        text: textToSend
      });

      if (res.data.success) {
        // Message will also arrive via socket, but appending locally gives instant feel
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.data.data._id)) return prev;
          return [...prev, res.data.data];
        });
        fetchConversations();
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const getOtherParticipant = (conv) => {
    return conv.participants?.find((p) => p._id !== user?._id) || { name: 'User' };
  };

  const filteredConversations = conversations.filter((conv) => {
    const other = getOtherParticipant(conv);
    return other.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loadingConv) {
    return <LoadingSpinner text="Connecting to SkillBridge Chat Server..." />;
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden flex flex-col md:flex-row h-[75vh]">
      {/* Left Pane: Conversation List */}
      <div className="w-full md:w-80 border-r border-slate-200 flex flex-col h-full bg-slate-50/40">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Conversations</h3>
            <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              {conversations.length} Active
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No conversations found.
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const other = getOtherParticipant(conv);
              const isSelected = activeConversation?._id === conv._id;
              const unread = conv.unreadCounts?.[user?._id] || 0;

              return (
                <button
                  key={conv._id}
                  onClick={() => setActiveConversation(conv)}
                  className={`w-full p-4 flex items-start space-x-3 text-left transition-colors ${
                    isSelected ? 'bg-blue-50/80 border-l-4 border-blue-600' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="relative shrink-0">
                    {other.avatar ? (
                      <img src={other.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center uppercase">
                        {other.name?.charAt(0) || 'U'}
                      </div>
                    )}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-teal-500 rounded-full border-2 border-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate">{other.name}</span>
                      {conv.lastMessage?.createdAt && (
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {conv.lastMessage?.text || 'Started a conversation'}
                    </p>

                    {conv.project && (
                      <div className="mt-1 flex items-center space-x-1 text-[10px] text-teal-600 font-semibold truncate">
                        <Briefcase className="w-3 h-3 shrink-0" />
                        <span className="truncate">{conv.project.title}</span>
                      </div>
                    )}
                  </div>

                  {unread > 0 && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Pane: Active Chat Room */}
      <div className="flex-1 flex flex-col h-full bg-white">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center space-x-3">
                {getOtherParticipant(activeConversation).avatar ? (
                  <img
                    src={getOtherParticipant(activeConversation).avatar}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center uppercase">
                    {getOtherParticipant(activeConversation).name?.charAt(0) || 'U'}
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {getOtherParticipant(activeConversation).name}
                  </h4>
                  <span className="text-[10px] text-teal-600 font-semibold flex items-center space-x-1">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        onlineUserIds.includes(getOtherParticipant(activeConversation)._id)
                          ? 'bg-teal-500'
                          : 'bg-slate-400'
                      }`}
                    />
                    <span>
                      {onlineUserIds.includes(getOtherParticipant(activeConversation)._id)
                        ? 'Online'
                        : 'Available'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {activeConversation.project && (
                  <div className="hidden sm:flex items-center space-x-2 text-xs bg-slate-100 px-3 py-1 rounded-lg">
                    <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-semibold text-slate-700 truncate max-w-[160px]">
                      {activeConversation.project.title}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={callState !== 'idle'}
                  onClick={() =>
                    startCall({
                      targetUser: getOtherParticipant(activeConversation),
                      conversationId: activeConversation._id,
                      type: 'audio'
                    })
                  }
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-slate-600 transition-colors disabled:opacity-40"
                  title="Start Voice Call"
                >
                  <Phone className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={callState !== 'idle'}
                  onClick={() =>
                    startCall({
                      targetUser: getOtherParticipant(activeConversation),
                      conversationId: activeConversation._id,
                      type: 'video'
                    })
                  }
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-teal-50 hover:text-teal-600 hover:border-teal-200 text-slate-600 transition-colors disabled:opacity-40"
                  title="Start Video Call"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20">
              {loadingMessages ? (
                <div className="text-center py-10 text-xs text-slate-400">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center py-16 text-xs text-slate-400 space-y-2">
                  <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                  <p>No messages yet. Send a greeting to begin!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex items-end space-x-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMine && (
                        <div className="w-6 h-6 rounded-full bg-slate-300 text-slate-700 font-bold text-[9px] flex items-center justify-center shrink-0">
                          {msg.sender?.name?.charAt(0) || 'U'}
                        </div>
                      )}

                      <div
                        className={`max-w-xs sm:max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-2xs leading-relaxed ${
                          isMine
                            ? 'bg-blue-600 text-white rounded-br-xs'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        <div
                          className={`text-[9px] mt-1 flex items-center justify-end space-x-1 ${
                            isMine ? 'text-blue-100' : 'text-slate-400'
                          }`}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMine && (
                            msg.isRead ? <CheckCheck className="w-3 h-3 text-teal-300" /> : <Check className="w-3 h-3" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {typingUser && (
                <div className="flex items-center space-x-2 text-xs text-slate-400 italic">
                  <span>{typingUser} is typing...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 flex items-center space-x-2 bg-white">
              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={handleInputChange}
                className="flex-1 px-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
            <MessageSquare className="w-12 h-12 text-slate-300" />
            <h4 className="text-sm font-bold text-slate-700">No active conversation</h4>
            <p className="text-xs max-w-xs">Select a chat from the left or contact a professional from their service page.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;
