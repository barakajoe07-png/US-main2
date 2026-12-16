"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PageTurnTransition = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;
const FRAG_SRC = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_progress;

  void main() {
    // Diagonal curl wave sweeping across viewport from right edge to left
    float diag = (1.0 - v_uv.x) * 0.8 + (1.0 - v_uv.y) * 0.2;
    float edge = u_progress * 1.35 - 0.15;
    float dist = diag - edge;

    // Outside curl radius -> transparent
    float band = smoothstep(0.24, 0.0, abs(dist));
    if (band < 0.01) discard;

    // Page-curl highlight and cast shadow on underlying cotton paper
    float shadow = smoothstep(0.0, 0.22, dist) * (1.0 - smoothstep(0.22, 0.3, dist));
    float spec = pow(max(0.0, 1.0 - abs(dist - 0.02) * 14.0), 2.0);

    vec3 paperBack = vec3(0.94, 0.91, 0.84);
    vec3 inkShadow = vec3(0.09, 0.09, 0.08);
    vec3 color = mix(inkShadow, paperBack, spec * 0.85 + 0.2);

    float alpha = (band * 0.65 + shadow * 0.45) * (1.0 - smoothstep(0.75, 1.0, u_progress));
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.72));
  }
`;
/**
 * Real-time WebGL page-curl shader transition sweeping across the screen
 * whenever navigating between the 8 editorial volumes.
 */
const PageTurnTransition = ({ triggerKey }) => {
    const canvasRef = (0, react_1.useRef)(null);
    const firstMount = (0, react_1.useRef)(true);
    (0, react_1.useEffect)(() => {
        if (firstMount.current) {
            firstMount.current = false;
            return;
        }
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
        if (!gl)
            return;
        const compile = (type, src) => {
            const s = gl.createShader(type);
            if (!s)
                return null;
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return s;
        };
        const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
        const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs)
            return;
        const prog = gl.createProgram();
        if (!prog)
            return;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        const uProgress = gl.getUniformLocation(prog, 'u_progress');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        let rafId = 0;
        const start = performance.now();
        const duration = 420;
        const render = (now) => {
            const elapsed = now - start;
            const t = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform1f(uProgress, eased);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            if (t < 1) {
                rafId = requestAnimationFrame(render);
            }
            else {
                gl.clear(gl.COLOR_BUFFER_BIT);
            }
        };
        rafId = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(rafId);
            gl.deleteProgram(prog);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            gl.deleteBuffer(buf);
        };
    }, [triggerKey]);
    return ((0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, "aria-hidden": "true", className: "pointer-events-none fixed inset-0 z-[9990] w-full h-full" }));
};
exports.PageTurnTransition = PageTurnTransition;
