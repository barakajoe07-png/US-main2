/**
 * Couple Communication Engine: Real-time WebSocket Messaging,
 * Image/Voice Note Sharing & WebRTC Peer-to-Peer Video/Audio Calling.
 */

export interface AIActionApplied {
  type: 'photo_comment' | 'photo_context' | 'gazette_article' | 'custom_section' | 'quote';
  label: string;
  targetId?: string;
  sectionId?: string;
}

export interface CoupleChatMessage {
  id: string;
  sender: 'Mr. Slappy' | 'Mrs. Slappy' | 'Slappy Bestie';
  text?: string;
  imageUrl?: string;
  audioUrl?: string; // audio dataUrl
  audioDuration?: number; // duration in seconds
  timestamp: string;
  reactions?: Record<string, number>;
  meta?: {
    isAI?: boolean;
    provider?: string;
    model?: string;
    actionsApplied?: AIActionApplied[];
  };
}

export type CallType = 'audio' | 'video';
export type CallStatus = 'idle' | 'outgoing_calling' | 'incoming_ringing' | 'connected' | 'ended';

export interface CallState {
  status: CallStatus;
  type: CallType;
  partner: 'Mr. Slappy' | 'Mrs. Slappy';
  durationSeconds: number;
  isMuted: boolean;
  isVideoOff: boolean;
}

type MessageCallback = (msg: CoupleChatMessage) => void;
type HistoryCallback = (msgs: CoupleChatMessage[]) => void;
type ReactionCallback = (data: { messageId: string; emoji: string; reactions?: Record<string, number> }) => void;
type UniverseUpdateCallback = (data: { reason?: string; targetId?: string; sectionId?: string }) => void;
type ChatLockUpdateCallback = (data: { enabled: boolean; hint: string }) => void;
type TypingCallback = (data: { sender: string; isTyping: boolean }) => void;
type CallStateCallback = (call: CallState) => void;
type RemoteStreamCallback = (stream: MediaStream | null) => void;

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

class CoupleCommEngine {
  private ws: WebSocket | null = null;
  private reconnectTimer: any = null;
  private isConnecting = false;

  private messageListeners = new Set<MessageCallback>();
  private historyListeners = new Set<HistoryCallback>();
  private reactionListeners = new Set<ReactionCallback>();
  private universeUpdateListeners = new Set<UniverseUpdateCallback>();
  private chatLockUpdateListeners = new Set<ChatLockUpdateCallback>();
  private typingListeners = new Set<TypingCallback>();
  private callStateListeners = new Set<CallStateCallback>();
  private remoteStreamListeners = new Set<RemoteStreamCallback>();

  // WebRTC Objects
  private pc: RTCPeerConnection | null = null;
  public localStream: MediaStream | null = null;
  public remoteStream: MediaStream | null = null;
  private callTimer: any = null;
  private ringtoneInterval: any = null;

  public callState: CallState = {
    status: 'idle',
    type: 'video',
    partner: 'Mrs. Slappy',
    durationSeconds: 0,
    isMuted: false,
    isVideoOff: false,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.connect();
    }
  }

  public connect() {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this.isConnecting = true;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/couple-comm`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnecting = false;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleIncomingSocketMessage(data);
        } catch (e) {
          console.warn('Comm parse error:', e);
        }
      };

      this.ws.onclose = () => {
        this.ws = null;
        this.isConnecting = false;
        // Auto-reconnect after 2.5 seconds
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = setTimeout(() => this.connect(), 2500);
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch {
      this.isConnecting = false;
    }
  }

  private send(payload: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  // ─── WebSocket Event Handling ──────────────────────────────────────────────
  private handleIncomingSocketMessage(data: any) {
    switch (data.type) {
      case 'history':
        if (Array.isArray(data.messages)) {
          this.historyListeners.forEach((fn) => fn(data.messages));
        }
        break;

      case 'chat_message':
        if (data.message) {
          this.messageListeners.forEach((fn) => fn(data.message));
        }
        break;

      case 'reaction':
        this.reactionListeners.forEach((fn) =>
          fn({ messageId: data.messageId, emoji: data.emoji, reactions: data.reactions })
        );
        break;

      case 'universe_update':
        this.universeUpdateListeners.forEach((fn) =>
          fn({ reason: data.reason, targetId: data.targetId, sectionId: data.sectionId })
        );
        break;

      case 'chat_lock_updated':
        this.chatLockUpdateListeners.forEach((fn) =>
          fn({ enabled: Boolean(data.enabled), hint: String(data.hint || '') })
        );
        break;

      case 'typing':
        this.typingListeners.forEach((fn) => fn({ sender: data.sender, isTyping: data.isTyping }));
        break;

      // WebRTC Call Signaling:
      case 'call_offer':
        this.handleReceiveCallOffer(data);
        break;

      case 'call_answer':
        this.handleReceiveCallAnswer(data);
        break;

      case 'ice_candidate':
        this.handleReceiveIceCandidate(data.candidate);
        break;

      case 'call_end':
      case 'call_reject':
        this.endCall(false);
        break;

      default:
        break;
    }
  }

  // ─── Chat Actions ──────────────────────────────────────────────────────────
  public sendMessage(msg: Omit<CoupleChatMessage, 'id' | 'timestamp'>) {
    const fullMsg: CoupleChatMessage = {
      ...msg,
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reactions: {},
    };
    this.send({ type: 'chat_message', message: fullMsg });
    // Optimistically update caller
    this.messageListeners.forEach((fn) => fn(fullMsg));
    return fullMsg;
  }

  public sendReaction(messageId: string, emoji: string) {
    this.send({ type: 'reaction', messageId, emoji });
  }

  public sendTyping(sender: string, isTyping: boolean) {
    this.send({ type: 'typing', sender, isTyping });
  }

  // ─── WebRTC Audio / Video Calling ──────────────────────────────────────────
  public async startCall(caller: 'Mr. Slappy' | 'Mrs. Slappy', type: CallType) {
    const partner = caller === 'Mr. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy';
    this.updateCallState({
      status: 'outgoing_calling',
      type,
      partner,
      durationSeconds: 0,
      isMuted: false,
      isVideoOff: false,
    });
    this.startRingtoneSound('outgoing');

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video' ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false,
      });

      this.pc = new RTCPeerConnection(ICE_SERVERS);
      this.setupPeerConnectionListeners();

      this.localStream.getTracks().forEach((track) => {
        this.pc?.addTrack(track, this.localStream!);
      });

      const offer = await this.pc.createOffer();
      await this.pc.setLocalDescription(offer);

      this.send({
        type: 'call_offer',
        caller,
        isVideo: type === 'video',
        sdp: offer,
      });
    } catch (err) {
      console.error('Failed to access media for call:', err);
      this.endCall(true);
    }
  }

  private async handleReceiveCallOffer(data: any) {
    // If already in a call, reject
    if (this.callState.status !== 'idle') {
      this.send({ type: 'call_reject', reason: 'busy' });
      return;
    }

    this.updateCallState({
      status: 'incoming_ringing',
      type: data.isVideo ? 'video' : 'audio',
      partner: data.caller,
      durationSeconds: 0,
      isMuted: false,
      isVideoOff: false,
    });
    this.startRingtoneSound('incoming');

    // Store offer for when user hits "Accept"
    this.pendingOffer = data.sdp;
  }

  private pendingOffer: RTCSessionDescriptionInit | null = null;

  public async acceptCall() {
    this.stopRingtoneSound();
    if (!this.pendingOffer) return;

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: this.callState.type === 'video' ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false,
      });

      this.pc = new RTCPeerConnection(ICE_SERVERS);
      this.setupPeerConnectionListeners();

      this.localStream.getTracks().forEach((track) => {
        this.pc?.addTrack(track, this.localStream!);
      });

      await this.pc.setRemoteDescription(new RTCSessionDescription(this.pendingOffer));
      const answer = await this.pc.createAnswer();
      await this.pc.setLocalDescription(answer);

      this.send({
        type: 'call_answer',
        callee: this.callState.partner === 'Mr. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy',
        sdp: answer,
      });

      this.startCallDurationTimer();
      this.updateCallState({ status: 'connected' });
      this.pendingOffer = null;
    } catch (err) {
      console.error('Error accepting call:', err);
      this.endCall(true);
    }
  }

  private async handleReceiveCallAnswer(data: any) {
    this.stopRingtoneSound();
    if (!this.pc) return;
    try {
      await this.pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      this.startCallDurationTimer();
      this.updateCallState({ status: 'connected' });
    } catch (e) {
      console.warn('Set remote description error:', e);
    }
  }

  private async handleReceiveIceCandidate(candidate: any) {
    if (!this.pc || !candidate) return;
    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
      console.warn('Add ice candidate error:', e);
    }
  }

  private setupPeerConnectionListeners() {
    if (!this.pc) return;

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.send({ type: 'ice_candidate', candidate: event.candidate });
      }
    };

    this.pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        this.remoteStream = event.streams[0];
        this.remoteStreamListeners.forEach((fn) => fn(this.remoteStream));
      }
    };

    this.pc.onconnectionstatechange = () => {
      if (this.pc?.connectionState === 'disconnected' || this.pc?.connectionState === 'failed') {
        this.endCall(false);
      }
    };
  }

  public toggleMute() {
    if (!this.localStream) return;
    const audioTrack = this.localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      this.updateCallState({ isMuted: !audioTrack.enabled });
    }
  }

  public toggleVideo() {
    if (!this.localStream) return;
    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      this.updateCallState({ isVideoOff: !videoTrack.enabled });
    }
  }

  public endCall(notifyPeer = true) {
    this.stopRingtoneSound();
    clearInterval(this.callTimer);
    this.callTimer = null;

    if (notifyPeer) {
      this.send({ type: 'call_end' });
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    if (this.remoteStream) {
      this.remoteStream.getTracks().forEach((t) => t.stop());
      this.remoteStream = null;
    }
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }

    this.remoteStreamListeners.forEach((fn) => fn(null));
    this.updateCallState({
      status: 'idle',
      durationSeconds: 0,
      isMuted: false,
      isVideoOff: false,
    });
  }

  private startCallDurationTimer() {
    clearInterval(this.callTimer);
    this.callTimer = setInterval(() => {
      this.updateCallState({ durationSeconds: this.callState.durationSeconds + 1 });
    }, 1000);
  }

  private updateCallState(partial: Partial<CallState>) {
    this.callState = { ...this.callState, ...partial };
    this.callStateListeners.forEach((fn) => fn(this.callState));
  }

  // ─── Procedural Audio Ringtone ─────────────────────────────────────────────
  private startRingtoneSound(mode: 'incoming' | 'outgoing') {
    this.stopRingtoneSound();
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();

      const playTone = () => {
        if (ctx.state === 'suspended') ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const freq = mode === 'incoming' ? 440 : 330;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ctx.currentTime + 0.35);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      };

      playTone();
      this.ringtoneInterval = setInterval(playTone, 2200);
    } catch {
      // AudioContext unavailable
    }
  }

  private stopRingtoneSound() {
    if (this.ringtoneInterval) {
      clearInterval(this.ringtoneInterval);
      this.ringtoneInterval = null;
    }
  }

  // ─── Subscriptions ─────────────────────────────────────────────────────────
  public onMessage(fn: MessageCallback) {
    this.messageListeners.add(fn);
    return () => {
      this.messageListeners.delete(fn);
    };
  }

  public onHistory(fn: HistoryCallback) {
    this.historyListeners.add(fn);
    return () => {
      this.historyListeners.delete(fn);
    };
  }

  public onReaction(fn: ReactionCallback) {
    this.reactionListeners.add(fn);
    return () => {
      this.reactionListeners.delete(fn);
    };
  }

  public onUniverseUpdate(fn: UniverseUpdateCallback) {
    this.universeUpdateListeners.add(fn);
    return () => {
      this.universeUpdateListeners.delete(fn);
    };
  }

  public onChatLockUpdate(fn: ChatLockUpdateCallback) {
    this.chatLockUpdateListeners.add(fn);
    return () => {
      this.chatLockUpdateListeners.delete(fn);
    };
  }

  public sendReaction(messageId: string, emoji: string) {
    this.send({ type: 'reaction', messageId, emoji });
  }

  public onTyping(fn: TypingCallback) {
    this.typingListeners.add(fn);
    return () => {
      this.typingListeners.delete(fn);
    };
  }

  public onCallState(fn: CallStateCallback) {
    this.callStateListeners.add(fn);
    return () => {
      this.callStateListeners.delete(fn);
    };
  }

  public onRemoteStream(fn: RemoteStreamCallback) {
    this.remoteStreamListeners.add(fn);
    return () => {
      this.remoteStreamListeners.delete(fn);
    };
  }
}

export const coupleCommEngine = new CoupleCommEngine();
