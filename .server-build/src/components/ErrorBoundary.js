"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorBoundary = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
class ErrorBoundary extends react_1.Component {
    constructor(props) {
        super(props);
        this.handleReset = () => {
            this.setState({ hasError: false, errorMessage: '' });
        };
        this.state = {
            hasError: false,
            errorMessage: '',
        };
    }
    static getDerivedStateFromError(error) {
        let display = error.message || 'An unexpected application error occurred.';
        try {
            const parsed = JSON.parse(display);
            if (parsed && typeof parsed.error === 'string') {
                display = `Cloud sync notice (${parsed.operationType || 'operation'}): ${parsed.error}`;
            }
        }
        catch {
            // Plain error message
        }
        return {
            hasError: true,
            errorMessage: display,
        };
    }
    componentDidCatch(error, info) {
        console.error('Application ErrorBoundary caught:', error, info.componentStack);
    }
    render() {
        if (this.state.hasError) {
            return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-[#07040d] p-6 text-slate-100", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-md w-full rounded-2xl border border-rose-500/40 bg-[#120b20] p-6 shadow-2xl space-y-4 text-center", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-400 flex items-center justify-center mx-auto", children: (0, jsx_runtime_1.jsx)(lucide_react_1.AlertTriangle, { size: 24 }) }), (0, jsx_runtime_1.jsx)("h2", { className: "text-base font-bold text-white", children: "Something interrupted this view" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-slate-300 leading-relaxed break-words", children: this.state.errorMessage }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-center gap-3 pt-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: this.handleReset, className: "px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RotateCcw, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Resume Loft" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => window.location.reload(), className: "px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs cursor-pointer", children: "Reload Page" })] })] }) }));
        }
        return this.props.children;
    }
}
exports.ErrorBoundary = ErrorBoundary;
