import React, { useEffect, useRef } from 'react';
import {
  Phone,
  PhoneOff,
  PhoneIncoming,
  Video,
  VideoOff,
  Mic,
  MicOff
} from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
};

const CallModal = () => {
  const {
    callState,
    callType,
    peerUser,
    callStatusText,
    callDuration,
    isMuted,
    isCameraOff,
    localStream,
    remoteStream,
    acceptIncomingCall,
    rejectIncomingCall,
    endActiveCall,
    toggleMute,
    toggleCamera
  } = useSocket();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, callState]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, callState]);

  if (callState === 'idle') return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Hidden audio element to guarantee remote audio playback for audio calls */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      <div className="bg-[#142B4A] text-white w-full max-w-lg rounded-3xl border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {callType === 'video' ? (
              <Video className="w-4 h-4 text-teal-400" />
            ) : (
              <Phone className="w-4 h-4 text-teal-400" />
            )}
            <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
              SkillBridge {callType === 'video' ? 'Video' : 'Voice'} Call
            </span>
          </div>

          {callState === 'connected' ? (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
              {formatDuration(callDuration)}
            </span>
          ) : (
            <span className="text-xs text-slate-300 font-medium">{callStatusText}</span>
          )}
        </div>

        {/* Call Body */}
        <div className="p-6 flex flex-col items-center justify-center space-y-5 relative min-h-[280px]">
          {callType === 'video' && callState === 'connected' ? (
            <div className="w-full relative rounded-2xl overflow-hidden bg-slate-900 aspect-video border border-slate-700">
              {remoteStream ? (
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
                  <div className="w-16 h-16 rounded-full bg-blue-600 text-white text-xl font-bold flex items-center justify-center uppercase">
                    {peerUser?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-xs">Connected with {peerUser?.name}</span>
                </div>
              )}

              {/* Local Video PiP */}
              {localStream && !isCameraOff && (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-28 h-20 object-cover rounded-xl border-2 border-teal-400 shadow-lg absolute bottom-3 right-3 bg-slate-800"
                />
              )}
            </div>
          ) : (
            <>
              <div className="relative">
                {peerUser?.avatar ? (
                  <img
                    src={peerUser.avatar}
                    alt={peerUser.name}
                    className={`w-24 h-24 rounded-full object-cover border-4 ${
                      callState === 'incoming' || callState === 'calling'
                        ? 'border-teal-400 animate-pulse'
                        : 'border-emerald-400'
                    }`}
                  />
                ) : (
                  <div
                    className={`w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 text-white font-extrabold text-3xl flex items-center justify-center uppercase border-4 ${
                      callState === 'incoming' || callState === 'calling'
                        ? 'border-teal-400 animate-pulse'
                        : 'border-emerald-400'
                    }`}
                  >
                    {peerUser?.name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>

              <div className="text-center space-y-1">
                <h3 className="text-xl font-bold text-white">{peerUser?.name || 'SkillBridge User'}</h3>
                <p className="text-xs text-teal-300 font-medium">
                  {callState === 'connected'
                    ? `Connected • ${formatDuration(callDuration)}`
                    : callStatusText}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Controls Footer */}
        <div className="px-6 py-5 bg-slate-900/70 border-t border-slate-700/60 flex items-center justify-center space-x-4">
          {callState === 'incoming' ? (
            <>
              <button
                onClick={rejectIncomingCall}
                className="px-5 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xs font-bold flex items-center space-x-2 shadow-lg transition-colors"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Decline</span>
              </button>
              <button
                onClick={acceptIncomingCall}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold flex items-center space-x-2 shadow-lg transition-colors"
              >
                <PhoneIncoming className="w-4 h-4" />
                <span>Accept Call</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={toggleMute}
                className={`p-3.5 rounded-2xl transition-colors ${
                  isMuted
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
                title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {callType === 'video' && (
                <button
                  onClick={toggleCamera}
                  className={`p-3.5 rounded-2xl transition-colors ${
                    isCameraOff
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                  title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
                >
                  {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </button>
              )}

              <button
                onClick={endActiveCall}
                className="px-6 py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xs font-bold flex items-center space-x-2 shadow-lg transition-colors"
                title="End Call"
              >
                <PhoneOff className="w-5 h-5" />
                <span>End Call</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CallModal;
