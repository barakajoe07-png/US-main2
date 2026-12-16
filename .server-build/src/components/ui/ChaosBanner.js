"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChaosBanner = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const ChaosBanner = ({ event, onEndChaos }) => {
    const [timeLeft, setTimeLeft] = (0, react_1.useState)(0);
    (0, react_1.useEffect)(() => {
        if (!event)
            return;
        setTimeLeft(event.durationSeconds);
    }, [event]);
    (0, react_1.useEffect)(() => {
        if (!event || timeLeft <= 0)
            return;
        const timer = setTimeout(() => {
            if (timeLeft <= 1) {
                onEndChaos();
            }
            setTimeLeft((t) => t - 1);
        }, 1000);
        return () => clearTimeout(timer);
    }, [event, timeLeft, onEndChaos]);
    if (!event || timeLeft <= 0)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed top-5 left-1/2 -translate-x-1/2 z-40 w-auto max-w-lg px-4 pointer-events-auto", children: (0, jsx_runtime_1.jsxs)("div", { className: "clay-surface px-5 py-3.5 flex items-center justify-between gap-4 border-rose-500/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 rounded-xl clay-btn-red flex items-center justify-center text-white shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Zap, { size: 20, className: "fill-white" }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-black uppercase tracking-wider text-rose-400", children: "CHAOS ACTIVE" }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-500", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-xs font-mono font-bold text-amber-300", children: [timeLeft, "s remaining"] })] }), (0, jsx_runtime_1.jsx)("h4", { className: "text-sm font-black text-white leading-tight", children: event.name }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-slate-300 leading-snug", children: event.description })] })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onEndChaos, className: "p-1.5 clay-btn-neutral text-slate-300 hover:text-white shrink-0 cursor-pointer", title: "End chaos", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 15 }) })] }) }));
};
exports.ChaosBanner = ChaosBanner;
