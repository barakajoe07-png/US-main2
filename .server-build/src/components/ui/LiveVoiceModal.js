"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiveVoiceModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const audioEngine_1 = require("../../utils/audioEngine");
function floatToInt16Base64(float32) {
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
        const s = Math.max(-1, Math.min(1, float32[i]));
        int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
function base64ToFloat32(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 0x8000;
    }
    return float32;
}
const LiveVoiceModal = ({ onClose }) => {
    const [status, setStatus] = (0, react_1.useState)('idle');
    const [errorMsg, setErrorMsg] = (0, react_1.useState)(null);
    const [isMicMuted, setIsMicMuted] = (0, react_1.useState)(false);
    const [transcripts, setTranscripts] = (0, react_1.useState)([]);
    const [textInput, setTextInput] = (0, react_1.useState)('');
    // Mutable refs to prevent stale closures inside WebSocket and audio callbacks
    const wsRef = (0, react_1.useRef)(null);
    const inputCtxRef = (0, react_1.useRef)(null);
    const outputCtxRef = (0, react_1.useRef)(null);
    const streamRef = (0, react_1.useRef)(null);
    const processorRef = (0, react_1.useRef)(null);
    const isMutedRef = (0, react_1.useRef)(false);
    const nextStartTimeRef = (0, react_1.useRef)(0);
    const activeSourcesRef = (0, react_1.useRef)([]);
    (0, react_1.useEffect)(() => {
        isMutedRef.current = isMicMuted;
    }, [isMicMuted]);
    const clearPlaybackQueue = (0, react_1.useCallback)(() => {
        activeSourcesRef.current.forEach((src) => {
            try {
                src.stop();
            }
            catch {
                // Ignore already-stopped nodes
            }
        });
        activeSourcesRef.current = [];
        if (outputCtxRef.current) {
            nextStartTimeRef.current = outputCtxRef.current.currentTime;
        }
        else {
            nextStartTimeRef.current = 0;
        }
    }, []);
    const schedulePcm24kChunk = (0, react_1.useCallback)((base64Audio) => {
        const ctx = outputCtxRef.current;
        if (!ctx)
            return;
        if (ctx.state === 'suspended')
            void ctx.resume();
        const samples = base64ToFloat32(base64Audio);
        const buffer = ctx.createBuffer(1, samples.length, 24000);
        buffer.getChannelData(0).set(samples);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        const startTime = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
        source.start(startTime);
        nextStartTimeRef.current = startTime + buffer.duration;
        activeSourcesRef.current.push(source);
        source.onended = () => {
            activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        };
    }, []);
    const stopSession = (0, react_1.useCallback)(() => {
        clearPlaybackQueue();
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current.onaudioprocess = null;
            processorRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (inputCtxRef.current) {
            void inputCtxRef.current.close();
            inputCtxRef.current = null;
        }
        if (outputCtxRef.current) {
            void outputCtxRef.current.close();
            outputCtxRef.current = null;
        }
        if (wsRef.current) {
            try {
                wsRef.current.close();
            }
            catch {
                // Already closed
            }
            wsRef.current = null;
        }
        setStatus('idle');
    }, [clearPlaybackQueue]);
    (0, react_1.useEffect)(() => {
        return () => {
            stopSession();
        };
    }, [stopSession]);
    const startVoiceCall = (0, react_1.useCallback)(async () => {
        setErrorMsg(null);
        setStatus('connecting');
        audioEngine_1.audioEngine.playSfx('pop');
        try {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
            wsRef.current = ws;
            const outputCtx = new AudioContext({ sampleRate: 24000 });
            outputCtxRef.current = outputCtx;
            nextStartTimeRef.current = outputCtx.currentTime;
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            const inputCtx = new AudioContext({ sampleRate: 16000 });
            inputCtxRef.current = inputCtx;
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;
            source.connect(processor);
            processor.connect(inputCtx.destination);
            processor.onaudioprocess = (e) => {
                if (isMutedRef.current)
                    return;
                const activeWs = wsRef.current;
                if (!activeWs || activeWs.readyState !== WebSocket.OPEN)
                    return;
                const base64 = floatToInt16Base64(e.inputBuffer.getChannelData(0));
                activeWs.send(JSON.stringify({ audio: base64 }));
            };
            ws.onmessage = (event) => {
                try {
                    const msg = JSON.parse(event.data);
                    if (msg.ready) {
                        setStatus('connected');
                    }
                    if (msg.audio) {
                        schedulePcm24kChunk(msg.audio);
                    }
                    if (msg.interrupted) {
                        clearPlaybackQueue();
                    }
                    if (msg.inputTranscript) {
                        setTranscripts((prev) => [
                            ...prev.slice(-14),
                            { id: `u_${Date.now()}_${Math.random()}`, speaker: 'You', text: msg.inputTranscript },
                        ]);
                    }
                    if (msg.outputTranscript) {
                        setTranscripts((prev) => [
                            ...prev.slice(-14),
                            { id: `p_${Date.now()}_${Math.random()}`, speaker: 'Pixel', text: msg.outputTranscript },
                        ]);
                    }
                    if (msg.error) {
                        setErrorMsg(String(msg.error));
                        setStatus('error');
                    }
                }
                catch {
                    // Ignore invalid socket JSON
                }
            };
            ws.onerror = () => {
                setErrorMsg('Voice connection interrupted.');
                setStatus('error');
            };
            ws.onclose = () => {
                setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
            };
        }
        catch (err) {
            stopSession();
            setErrorMsg(err?.message || 'Microphone access or audio setup failed.');
            setStatus('error');
        }
    }, [clearPlaybackQueue, schedulePcm24kChunk, stopSession]);
    const handleSendTextWhisper = (e) => {
        e.preventDefault();
        if (!textInput.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN)
            return;
        const txt = textInput.trim();
        wsRef.current.send(JSON.stringify({ text: txt }));
        setTranscripts((prev) => [
            ...prev.slice(-14),
            { id: `u_${Date.now()}`, speaker: 'You', text: txt },
        ]);
        setTextInput('');
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "fixed inset-0 z-[75] isolate flex items-center justify-center p-3 sm:p-6 bg-black/75", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0", onClick: onClose }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 isolate w-full max-w-lg flex flex-col cyber-hud-elevated bg-[#0c0818] border-cyan-400/50 rounded-2xl shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-5 py-3.5 border-b border-cyan-500/20 bg-black/50", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 16 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-sm font-mono font-black text-white uppercase", children: "PIXEL LIVE VOICE LINK" }), (0, jsx_runtime_1.jsx)("p", { className: "text-[10px] font-mono text-slate-400", children: "Real-time 16kHz / 24kHz Gemini voice channel" })] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                    stopSession();
                                    onClose();
                                }, "aria-label": "Close Live Voice", className: "w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 15 }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-5 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between p-3.5 rounded-xl bg-black/55 border border-slate-800", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("span", { className: `w-2.5 h-2.5 rounded-full ${status === 'connected'
                                                    ? 'cyber-led-green'
                                                    : status === 'connecting'
                                                        ? 'cyber-led-amber'
                                                        : status === 'error'
                                                            ? 'cyber-led-rose'
                                                            : 'cyber-led-off'}` }), (0, jsx_runtime_1.jsx)("span", { className: "text-xs font-mono font-bold text-slate-200 uppercase", children: status === 'connected'
                                                    ? 'Live Audio Active'
                                                    : status === 'connecting'
                                                        ? 'Opening Voice Link...'
                                                        : status === 'error'
                                                            ? 'Connection Notice'
                                                            : 'Ready to Connect' })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-2", children: status === 'connected' ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsMicMuted((prev) => !prev), className: `px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer border ${isMicMuted
                                                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                                                        : 'bg-slate-800 border-slate-600 text-white'}`, children: [isMicMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.MicOff, { size: 13 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: isMicMuted ? 'Unmute' : 'Mute' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: stopSession, className: "px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.PhoneOff, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "End Call" })] })] })) : ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: startVoiceCall, disabled: status === 'connecting', className: "px-4 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.PhoneCall, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: status === 'connecting' ? 'Connecting...' : 'Start Voice Call' })] })) })] }), errorMsg && ((0, jsx_runtime_1.jsx)("div", { className: "p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200", children: errorMsg })), (0, jsx_runtime_1.jsx)("div", { className: "h-52 overflow-y-auto rounded-xl bg-black/50 border border-slate-800 p-3 space-y-2", children: transcripts.length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "text-xs text-slate-400 text-center py-16 font-mono", children: "Start a live voice call and speak into your microphone \u2014 Pixel answers aloud at 24kHz!" })) : (transcripts.map((t) => ((0, jsx_runtime_1.jsxs)("div", { className: `text-xs px-3 py-2 rounded-lg ${t.speaker === 'You'
                                        ? 'bg-cyan-950/50 border border-cyan-500/30 text-cyan-100 ml-6'
                                        : 'bg-slate-900 border border-slate-700 text-amber-100 mr-6'}`, children: [(0, jsx_runtime_1.jsx)("span", { className: "font-mono font-bold text-[10px] uppercase block opacity-75 mb-0.5", children: t.speaker }), (0, jsx_runtime_1.jsx)("span", { children: t.text })] }, t.id)))) }), status === 'connected' && ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSendTextWhisper, className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: textInput, onChange: (e) => setTextInput(e.target.value), placeholder: "Or send a quiet message during voice call...", className: "flex-1 clay-well px-3 py-2 text-xs text-white rounded-lg focus:outline-none" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-3.5 py-2 rounded-lg bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 13 }) })] }))] })] })] }));
};
exports.LiveVoiceModal = LiveVoiceModal;
