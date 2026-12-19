import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  // Call state: idle | calling | incoming | connected | ended
  const [callState, setCallState] = useState('idle');
  const [callType, setCallType] = useState('audio');
  const [peerUser, setPeerUser] = useState(null);
  const [callConversationId, setCallConversationId] = useState(null);
  const [callStatusText, setCallStatusText] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const incomingOfferRef = useRef(null);
  const pendingCandidatesRef = useRef([]);
  const durationTimerRef = useRef(null);
  const callStateRef = useRef('idle');

  useEffect(() => {
    callStateRef.current = callState;
  }, [callState]);

  const cleanupCallMedia = useCallback(() => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    if (peerConnectionRef.current) {
      try {
        peerConnectionRef.current.close();
      } catch (e) {}
      peerConnectionRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    incomingOfferRef.current = null;
    pendingCandidatesRef.current = [];
    setLocalStream(null);
    setRemoteStream(null);
    setIsMuted(false);
    setIsCameraOff(false);
    setCallDuration(0);
  }, []);

  const resetCall = useCallback(() => {
    cleanupCallMedia();
    setCallState('idle');
    setPeerUser(null);
    setCallConversationId(null);
    setCallStatusText('');
  }, [cleanupCallMedia]);

  const startDurationTimer = useCallback(() => {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current);
    setCallDuration(0);
    durationTimerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  const acquireUserMedia = async (type) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Browser media devices API is unavailable in this context.');
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video'
      });
    } catch (err) {
      // Fallback to audio-only if camera is missing when video requested
      if (type === 'video') {
        try {
          return await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        } catch (audioErr) {
          throw audioErr;
        }
      }
      throw err;
    }
  };

  const createPeerConnection = useCallback((targetUserId, activeSocket) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate && activeSocket) {
        activeSocket.emit('ice_candidate', {
          toUserId: targetUserId,
          candidate: event.candidate
        });
      }
    };

    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setCallStatusText('Connected');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setCallStatusText('Connection interrupted');
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, []);

  const flushPendingCandidates = async (pc) => {
    while (pendingCandidatesRef.current.length > 0) {
      const candidate = pendingCandidatesRef.current.shift();
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {}
    }
  };

  const startCall = async ({ targetUser, conversationId, type = 'audio' }) => {
    if (!socket || !user || !targetUser?._id) return;
    if (callStateRef.current !== 'idle') return;

    setCallType(type);
    setPeerUser(targetUser);
    setCallConversationId(conversationId || null);
    setCallState('calling');
    setCallStatusText('Accessing microphone...');

    try {
      let stream = null;
      try {
        stream = await acquireUserMedia(type);
        localStreamRef.current = stream;
        setLocalStream(stream);
      } catch (mediaErr) {
        // Still allow signaling with receive-only transceivers if user has no mic/cam attached
        setCallStatusText('No local mic/camera detected — signaling...');
      }

      const pc = createPeerConnection(targetUser._id, socket);

      if (stream) {
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      } else {
        pc.addTransceiver('audio', { direction: 'recvonly' });
        if (type === 'video') {
          pc.addTransceiver('video', { direction: 'recvonly' });
        }
      }

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      setCallStatusText('Ringing...');
      socket.emit('call_user', {
        toUserId: targetUser._id,
        fromUser: {
          _id: user._id,
          name: user.name,
          avatar: user.avatar || ''
        },
        conversationId,
        callType: type,
        offer
      });
    } catch (err) {
      setCallStatusText(err.message || 'Unable to start call.');
      setCallState('ended');
      setTimeout(resetCall, 2500);
    }
  };

  const acceptIncomingCall = async () => {
    if (!socket || !peerUser?._id || !incomingOfferRef.current) return;

    try {
      setCallStatusText('Connecting...');
      let stream = null;
      try {
        stream = await acquireUserMedia(callType);
        localStreamRef.current = stream;
        setLocalStream(stream);
      } catch (mediaErr) {
        setCallStatusText('Connected (listen-only — no mic/camera)');
      }

      const pc = createPeerConnection(peerUser._id, socket);
      if (stream) {
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      }

      await pc.setRemoteDescription(new RTCSessionDescription(incomingOfferRef.current));
      await flushPendingCandidates(pc);

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit('answer_call', {
        toUserId: peerUser._id,
        answer
      });

      setCallState('connected');
      setCallStatusText('Connected');
      startDurationTimer();
    } catch (err) {
      setCallStatusText(err.message || 'Failed to accept call.');
      setCallState('ended');
      setTimeout(resetCall, 2500);
    }
  };

  const rejectIncomingCall = () => {
    if (socket && peerUser?._id) {
      socket.emit('reject_call', { toUserId: peerUser._id, reason: 'Call declined' });
    }
    resetCall();
  };

  const endActiveCall = () => {
    if (socket && peerUser?._id) {
      socket.emit('end_call', { toUserId: peerUser._id });
    }
    resetCall();
  };

  const toggleMute = () => {
    if (!localStreamRef.current) return;
    const nextMuted = !isMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setIsMuted(nextMuted);
  };

  const toggleCamera = () => {
    if (!localStreamRef.current) return;
    const nextOff = !isCameraOff;
    localStreamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !nextOff;
    });
    setIsCameraOff(nextOff);
  };

  useEffect(() => {
    let newSocket = null;
    const isSocketEnabled = import.meta.env.VITE_ENABLE_SOCKET !== 'false';
    const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
    const socketUrl = rawApiUrl ? rawApiUrl.replace(/\/api$/, '') : window.location.origin;

    if (user && isSocketEnabled) {
      newSocket = io(socketUrl, {
        withCredentials: true,
        transports: rawApiUrl ? ['websocket'] : ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        newSocket.emit('register_user', user._id);
      });

      newSocket.on('new_notification', () => {
        setUnreadNotificationsCount((prev) => prev + 1);
      });

      newSocket.on('user_online', ({ userId }) => {
        setOnlineUserIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
      });

      newSocket.on('user_offline', ({ userId }) => {
        setOnlineUserIds((prev) => prev.filter((id) => id !== userId));
      });

      // Incoming WebRTC Call
      newSocket.on('incoming_call', ({ fromUser, conversationId, callType: incomingType, offer }) => {
        if (callStateRef.current !== 'idle') {
          newSocket.emit('reject_call', {
            toUserId: fromUser?._id,
            reason: 'User is busy on another call'
          });
          return;
        }
        incomingOfferRef.current = offer;
        pendingCandidatesRef.current = [];
        setPeerUser(fromUser);
        setCallConversationId(conversationId || null);
        setCallType(incomingType || 'audio');
        setCallState('incoming');
        setCallStatusText(`Incoming ${incomingType === 'video' ? 'video' : 'audio'} call...`);
      });

      newSocket.on('call_accepted', async ({ answer }) => {
        try {
          if (peerConnectionRef.current) {
            await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
            await flushPendingCandidates(peerConnectionRef.current);
          }
          setCallState('connected');
          setCallStatusText('Connected');
          startDurationTimer();
        } catch (err) {
          console.error('Error setting remote answer:', err);
        }
      });

      newSocket.on('ice_candidate', async ({ candidate }) => {
        try {
          if (peerConnectionRef.current && peerConnectionRef.current.remoteDescription) {
            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
          } else {
            pendingCandidatesRef.current.push(candidate);
          }
        } catch (err) {
          console.error('ICE candidate error:', err);
        }
      });

      newSocket.on('call_rejected', ({ reason }) => {
        setCallStatusText(reason || 'Call declined');
        setCallState('ended');
        setTimeout(() => {
          cleanupCallMedia();
          setCallState('idle');
          setPeerUser(null);
          setCallConversationId(null);
          setCallStatusText('');
        }, 2000);
      });

      newSocket.on('call_ended', () => {
        setCallStatusText('Call ended');
        setCallState('ended');
        setTimeout(() => {
          cleanupCallMedia();
          setCallState('idle');
          setPeerUser(null);
          setCallConversationId(null);
          setCallStatusText('');
        }, 1500);
      });

      setSocket(newSocket);
    }

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
      cleanupCallMedia();
    };
  }, [user, createPeerConnection, startDurationTimer, cleanupCallMedia]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        unreadNotificationsCount,
        setUnreadNotificationsCount,
        onlineUserIds,
        callState,
        callType,
        peerUser,
        callConversationId,
        callStatusText,
        callDuration,
        isMuted,
        isCameraOff,
        localStream,
        remoteStream,
        startCall,
        acceptIncomingCall,
        rejectIncomingCall,
        endActiveCall,
        toggleMute,
        toggleCamera
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
