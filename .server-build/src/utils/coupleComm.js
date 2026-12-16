"use strict";
/**
 * Couple Communication Engine: Real-time WebSocket Messaging,
 * Image/Voice Note Sharing & WebRTC Peer-to-Peer Video/Audio Calling.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.coupleCommEngine = void 0;
const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
    ],
};
class CoupleCommEngine {
    ws = null;
    reconnectTimer = null;
    isConnecting = false;
    messageListeners = new Set();
    historyListeners = new Set();
    reactionListeners = new Set();
    universeUpdateListeners = new Set();
    chatLockUpdateListeners = new Set();
    typingListeners = new Set();
    callStateListeners = new Set();
    remoteStreamListeners = new Set();
    // WebRTC Objects
    pc = null;
    localStream = null;
    remoteStream = null;
    callTimer = null;
    ringtoneInterval = null;
    callState = {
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
    connect() {
        if (typeof window === 'undefined')
            return;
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
                }
                catch (e) {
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
        }
        catch {
            this.isConnecting = false;
        }
    }
    send(payload) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(payload));
        }
    }
    // ─── WebSocket Event Handling ──────────────────────────────────────────────
    handleIncomingSocketMessage(data) {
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
                this.reactionListeners.forEach((fn) => fn({ messageId: data.messageId, emoji: data.emoji, reactions: data.reactions }));
                break;
            case 'universe_update':
                this.universeUpdateListeners.forEach((fn) => fn({ reason: data.reason, targetId: data.targetId, sectionId: data.sectionId }));
                break;
            case 'chat_lock_updated':
                this.chatLockUpdateListeners.forEach((fn) => fn({ enabled: Boolean(data.enabled), hint: String(data.hint || '') }));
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
    sendMessage(msg) {
        const fullMsg = {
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
    sendReaction(messageId, emoji) {
        this.send({ type: 'reaction', messageId, emoji });
    }
    sendTyping(sender, isTyping) {
        this.send({ type: 'typing', sender, isTyping });
    }
    // ─── WebRTC Audio / Video Calling ──────────────────────────────────────────
    async startCall(caller, type) {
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
                this.pc?.addTrack(track, this.localStream);
            });
            const offer = await this.pc.createOffer();
            await this.pc.setLocalDescription(offer);
            this.send({
                type: 'call_offer',
                caller,
                isVideo: type === 'video',
                sdp: offer,
            });
        }
        catch (err) {
            console.error('Failed to access media for call:', err);
            this.endCall(true);
        }
    }
    async handleReceiveCallOffer(data) {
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
    pendingOffer = null;
    async acceptCall() {
        this.stopRingtoneSound();
        if (!this.pendingOffer)
            return;
        try {
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: this.callState.type === 'video' ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false,
            });
            this.pc = new RTCPeerConnection(ICE_SERVERS);
            this.setupPeerConnectionListeners();
            this.localStream.getTracks().forEach((track) => {
                this.pc?.addTrack(track, this.localStream);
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
        }
        catch (err) {
            console.error('Error accepting call:', err);
            this.endCall(true);
        }
    }
    async handleReceiveCallAnswer(data) {
        this.stopRingtoneSound();
        if (!this.pc)
            return;
        try {
            await this.pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            this.startCallDurationTimer();
            this.updateCallState({ status: 'connected' });
        }
        catch (e) {
            console.warn('Set remote description error:', e);
        }
    }
    async handleReceiveIceCandidate(candidate) {
        if (!this.pc || !candidate)
            return;
        try {
            await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
        catch (e) {
            console.warn('Add ice candidate error:', e);
        }
    }
    setupPeerConnectionListeners() {
        if (!this.pc)
            return;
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
    toggleMute() {
        if (!this.localStream)
            return;
        const audioTrack = this.localStream.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            this.updateCallState({ isMuted: !audioTrack.enabled });
        }
    }
    toggleVideo() {
        if (!this.localStream)
            return;
        const videoTrack = this.localStream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            this.updateCallState({ isVideoOff: !videoTrack.enabled });
        }
    }
    endCall(notifyPeer = true) {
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
    startCallDurationTimer() {
        clearInterval(this.callTimer);
        this.callTimer = setInterval(() => {
            this.updateCallState({ durationSeconds: this.callState.durationSeconds + 1 });
        }, 1000);
    }
    updateCallState(partial) {
        this.callState = { ...this.callState, ...partial };
        this.callStateListeners.forEach((fn) => fn(this.callState));
    }
    // ─── Procedural Audio Ringtone ─────────────────────────────────────────────
    startRingtoneSound(mode) {
        this.stopRingtoneSound();
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioCtx();
            const playTone = () => {
                if (ctx.state === 'suspended')
                    ctx.resume();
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
        }
        catch {
            // AudioContext unavailable
        }
    }
    stopRingtoneSound() {
        if (this.ringtoneInterval) {
            clearInterval(this.ringtoneInterval);
            this.ringtoneInterval = null;
        }
    }
    // ─── Subscriptions ─────────────────────────────────────────────────────────
    onMessage(fn) {
        this.messageListeners.add(fn);
        return () => {
            this.messageListeners.delete(fn);
        };
    }
    onHistory(fn) {
        this.historyListeners.add(fn);
        return () => {
            this.historyListeners.delete(fn);
        };
    }
    onReaction(fn) {
        this.reactionListeners.add(fn);
        return () => {
            this.reactionListeners.delete(fn);
        };
    }
    onUniverseUpdate(fn) {
        this.universeUpdateListeners.add(fn);
        return () => {
            this.universeUpdateListeners.delete(fn);
        };
    }
    onChatLockUpdate(fn) {
        this.chatLockUpdateListeners.add(fn);
        return () => {
            this.chatLockUpdateListeners.delete(fn);
        };
    }
    sendReaction(messageId, emoji) {
        this.send({ type: 'reaction', messageId, emoji });
    }
    onTyping(fn) {
        this.typingListeners.add(fn);
        return () => {
            this.typingListeners.delete(fn);
        };
    }
    onCallState(fn) {
        this.callStateListeners.add(fn);
        return () => {
            this.callStateListeners.delete(fn);
        };
    }
    onRemoteStream(fn) {
        this.remoteStreamListeners.add(fn);
        return () => {
            this.remoteStreamListeners.delete(fn);
        };
    }
}
exports.coupleCommEngine = new CoupleCommEngine();
