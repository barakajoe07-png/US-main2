"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SignInGate = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const SignInGate = () => {
    const { accountHints, loginWithCredentials } = (0, UserIdentityContext_1.useUserIdentity)();
    const [username, setUsername] = (0, react_1.useState)('mr.slappy');
    const [password, setPassword] = (0, react_1.useState)('');
    const [showPassword, setShowPassword] = (0, react_1.useState)(false);
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const passwordInputRef = (0, react_1.useRef)(null);
    const profiles = accountHints.length > 0
        ? accountHints
        : [
            {
                id: 'usr_mr_slappy',
                username: 'mr.slappy',
                displayName: 'Mr. Slappy',
                role: 'Mr. Slappy',
                isAdmin: true,
                avatarPhoto: '/ourphoto/photo-04-flowers-give.jpeg',
                bio: 'Curator of midnight tunes & impromptu bouquets.',
            },
            {
                id: 'usr_mrs_slappy',
                username: 'mrs.slappy',
                displayName: 'Mrs. Slappy',
                role: 'Mrs. Slappy',
                isAdmin: true,
                avatarPhoto: '/ourphoto/photo-09-mrs-portrait.jpeg',
                bio: 'Keeper of crimson sunsets & crispy fries law.',
            },
        ];
    const handleSelectProfile = (u) => {
        setUsername(u);
        setError(null);
        setTimeout(() => passwordInputRef.current?.focus(), 40);
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim() || !password) {
            setError('Enter your username and passphrase.');
            return;
        }
        setSubmitting(true);
        setError(null);
        const res = await loginWithCredentials(username.trim(), password);
        setSubmitting(false);
        if (!res.ok) {
            setError(res.error || 'Could not sign in.');
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "min-h-screen bg-[#F3EFE6] text-[#141413] flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-10 relative overflow-x-clip", children: [(0, jsx_runtime_1.jsxs)("div", { className: "max-w-5xl w-full mx-auto flex items-center justify-between border-b border-[#141413]/25 pb-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#5E5A50]", children: [(0, jsx_runtime_1.jsx)("span", { children: "PRIVATE PRESS // MEMBER ENTRY" }), (0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1.5 text-[#A84735] font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { className: "w-3 h-3" }), " VOL. 01 \u00B7 ISSUE 08"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("p", { className: "font-mono text-[10px] tracking-[0.2em] uppercase text-[#A84735] mb-2", children: "NAIROBI \u00B7 PRIVATE SANCTUARY ARCHIVE" }), (0, jsx_runtime_1.jsxs)("h1", { className: "font-serif text-[clamp(2.8rem,9vw,5.4rem)] leading-[0.88] tracking-[-0.03em] text-[#141413]", children: ["MR. & MRS.", (0, jsx_runtime_1.jsx)("br", {}), (0, jsx_runtime_1.jsx)("span", { className: "italic text-[#A84735]", children: "SLAPPY" })] }), (0, jsx_runtime_1.jsx)("p", { className: "mt-4 font-serif text-base sm:text-lg text-[#33312B] max-w-md leading-relaxed", children: "Sign into your personal desk to open persistent Sanctuary conversations, leave photo lore notes, and steer the edition." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E5A50]", children: "SELECT ACCOUNT PROFILE" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: profiles.map((acc) => {
                                            const selected = username.toLowerCase() === acc.username.toLowerCase();
                                            return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleSelectProfile(acc.username), className: `pressable text-left border p-3 transition-colors flex items-center gap-3 ${selected
                                                    ? 'border-[#141413] bg-[#EAE4D7] shadow-[3px_3px_0px_#141413]'
                                                    : 'border-[#141413]/25 bg-[#FBF9F4] hover:border-[#141413]/70'}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "w-12 h-14 shrink-0 overflow-hidden border border-[#141413]/25 bg-[#141413]", children: (0, jsx_runtime_1.jsx)("img", { src: acc.avatarPhoto, alt: acc.displayName, className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0 flex-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-1", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-serif text-lg leading-tight font-semibold truncate", children: acc.displayName }), acc.isAdmin && ((0, jsx_runtime_1.jsx)("span", { className: "font-mono text-[9px] uppercase px-1.5 py-0.5 bg-[#D9F044] text-[#141413] border border-[#141413] shrink-0", children: "ADMIN" }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "font-mono text-[10px] text-[#5E5A50] truncate mt-0.5", children: ["@", acc.username] }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-[#33312B]/80 line-clamp-1 mt-1", children: acc.bio })] })] }, acc.id));
                                        }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 border border-[#141413] bg-[#FBF9F4] p-5 sm:p-7 shadow-[6px_6px_0px_#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/20 pb-3 mb-5", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-mono text-[10px] uppercase tracking-[0.18em] font-bold", children: "DESK CREDENTIALS" }), (0, jsx_runtime_1.jsx)(lucide_react_1.ShieldCheck, { className: "w-4 h-4 text-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSubmit, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "slappy-login-user", className: "block font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5A50] mb-1.5", children: "USERNAME OR HANDLE" }), (0, jsx_runtime_1.jsx)("input", { id: "slappy-login-user", type: "text", autoComplete: "username", value: username, onChange: (e) => setUsername(e.target.value), placeholder: "mr.slappy or mrs.slappy", className: "w-full border border-[#141413]/40 bg-white px-3.5 py-2.5 font-mono text-sm text-[#141413] focus:outline-none focus:border-[#141413]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "slappy-login-pass", className: "block font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5A50] mb-1.5", children: "PASSPHRASE" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)("input", { ref: passwordInputRef, id: "slappy-login-pass", type: showPassword ? 'text' : 'password', autoComplete: "current-password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "Enter passphrase", className: "w-full border border-[#141413]/40 bg-white px-3.5 py-2.5 pr-11 font-mono text-sm text-[#141413] focus:outline-none focus:border-[#141413]" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setShowPassword((v) => !v), "aria-label": showPassword ? 'Hide password' : 'Show password', className: "absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#5E5A50] hover:text-[#141413]", children: showPassword ? (0, jsx_runtime_1.jsx)(lucide_react_1.EyeOff, { className: "w-4 h-4" }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Eye, { className: "w-4 h-4" }) })] })] }), error && ((0, jsx_runtime_1.jsx)("div", { role: "alert", className: "border border-[#B52D28] bg-[#B52D28]/10 px-3 py-2 font-mono text-xs text-[#B52D28]", children: error })), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: submitting, className: "pressable w-full bg-[#141413] text-[#F3EFE6] hover:bg-[#A84735] transition-colors py-3 px-4 font-mono text-xs uppercase tracking-[0.18em] font-bold flex items-center justify-center gap-2 disabled:opacity-50", children: [(0, jsx_runtime_1.jsx)("span", { children: submitting ? 'VERIFYING...' : 'ENTER THE ARCHIVE' }), (0, jsx_runtime_1.jsx)(lucide_react_1.ArrowRight, { className: "w-4 h-4" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-5 pt-4 border-t border-dashed border-[#141413]/25 font-mono text-[10px] leading-relaxed text-[#5E5A50] space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { children: ["INITIAL PASSWORDS: ", (0, jsx_runtime_1.jsx)("span", { className: "text-[#141413] font-bold", children: "slappy" }), " for both", ' ', (0, jsx_runtime_1.jsx)("code", { className: "bg-[#EAE4D7] px-1", children: "mr.slappy" }), " &", ' ', (0, jsx_runtime_1.jsx)("code", { className: "bg-[#EAE4D7] px-1", children: "mrs.slappy" }), "."] }), (0, jsx_runtime_1.jsx)("div", { children: "Change passwords, add logins, or configure Kimi AI inside 09 ADMIN once signed in." })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "max-w-5xl w-full mx-auto border-t border-[#141413]/25 pt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[#5E5A50]", children: [(0, jsx_runtime_1.jsx)("span", { children: "MR. & MRS. SLAPPY // PRIVATE PRESS" }), (0, jsx_runtime_1.jsx)("span", { children: "PERSISTENT CHAT \u00B7 CHAT LOCK \u00B7 KIMI & GEMINI AI" })] })] }));
};
exports.SignInGate = SignInGate;
