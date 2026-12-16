import React, { useState, useRef, useEffect } from 'react';
import { Pencil, RotateCcw, Eraser } from 'lucide-react';

/**
 * Interactive developer config card with in-memory editing and freehand scribble canvas.
 * Changes are local to the visitor's current session only and reset on refresh.
 */
export function InteractiveConfigCard({ profile, currentRole }) {
  const [customName, setCustomName] = useState(profile.name);
  const [customRole, setCustomRole] = useState('');
  const [customStack, setCustomStack] = useState('React, Node.js, TypeScript, C#');
  const [customLocation, setCustomLocation] = useState(profile.location);
  const [scribbleMode, setScribbleMode] = useState(false);

  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  const displayRole = customRole || currentRole;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width && rect.height) {
      canvas.width = rect.width;
      canvas.height = rect.height;
    }
  }, []);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDraw = (e) => {
    if (!scribbleMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getPos(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#EA7E54';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e) => {
    if (!scribbleMode || !isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleResetAll = () => {
    setCustomName(profile.name);
    setCustomRole('');
    setCustomStack('React, Node.js, TypeScript, C#');
    setCustomLocation(profile.location);
    clearCanvas();
  };

  return (
    <div className="relative rounded-2xl border border-hairline bg-surface/85 backdrop-blur-md shadow-xl overflow-hidden hover:border-clay/40 transition-colors duration-300">
      {/* Window Chrome */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-hairline/70 bg-sand/40">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-clay/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-forest/25" />
          <span className="w-2.5 h-2.5 rounded-full bg-forest/25" />
        </div>

        <span className="font-mono text-[11px] text-forest-muted tracking-wide">
          sarthak.config.ts
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScribbleMode((prev) => !prev)}
            title={scribbleMode ? 'Switch to Edit Text' : 'Scribble on Card'}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono border transition-colors cursor-pointer ${
              scribbleMode
                ? 'bg-clay text-clay-contrast border-clay'
                : 'bg-surface text-forest-muted border-hairline hover:text-forest'
            }`}
          >
            <Pencil size={11} />
            <span>{scribbleMode ? 'Drawing' : 'Scribble'}</span>
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            title="Clear Scribble"
            className="p-1 rounded-md border border-hairline bg-surface text-forest-muted hover:text-forest transition-colors cursor-pointer"
          >
            <Eraser size={11} />
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            title="Reset Card"
            className="p-1 rounded-md border border-hairline bg-surface text-forest-muted hover:text-clay transition-colors cursor-pointer"
          >
            <RotateCcw size={11} />
          </button>
        </div>
      </div>

      {/* Editable Code Body + Scribble Canvas Overlay */}
      <div className="relative p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-forest-muted space-y-1.5">
        <p>
          <span className="text-clay">export const</span>{' '}
          <span className="text-forest font-medium">developer</span> = {'{'}
        </p>

        <div className="pl-4 flex items-center">
          <span>name: &quot;</span>
          <input
            type="text"
            value={customName}
            size={Math.max(customName.length, 1)}
            onChange={(e) => setCustomName(e.target.value)}
            aria-label="Edit developer name"
            className="bg-transparent text-forest outline-none border-b border-transparent focus:border-clay/60 w-auto"
          />
          <span>&quot;,</span>
        </div>

        <div className="pl-4 flex items-center">
          <span>role: &quot;</span>
          <input
            type="text"
            value={displayRole}
            size={Math.max(displayRole.length, 1)}
            onChange={(e) => setCustomRole(e.target.value)}
            aria-label="Edit developer role"
            className="bg-transparent text-clay outline-none border-b border-transparent focus:border-clay/60 w-auto"
          />
          <span>&quot;,</span>
        </div>

        <div className="pl-4 flex items-center">
          <span>stack: &quot;</span>
          <input
            type="text"
            value={customStack}
            size={Math.max(customStack.length, 1)}
            onChange={(e) => setCustomStack(e.target.value)}
            aria-label="Edit developer stack"
            className="bg-transparent text-forest outline-none border-b border-transparent focus:border-clay/60 w-auto"
          />
          <span>&quot;,</span>
        </div>

        <p className="pl-4">
          flagship: [<span className="text-forest">&quot;SkillTrack AI&quot;</span>,{' '}
          <span className="text-forest">&quot;FocusGuard&quot;</span>],
        </p>

        <div className="pl-4 flex items-center">
          <span>location: &quot;</span>
          <input
            type="text"
            value={customLocation}
            size={Math.max(customLocation.length, 1)}
            onChange={(e) => setCustomLocation(e.target.value)}
            aria-label="Edit developer location"
            className="bg-transparent text-forest outline-none border-b border-transparent focus:border-clay/60 w-auto"
          />
          <span>&quot;,</span>
        </div>

        <p>{'};'}</p>

        {/* Freehand Scribble Canvas */}
        <canvas
          ref={canvasRef}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          className={`absolute inset-0 w-full h-full ${
            scribbleMode ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
          }`}
        />
      </div>
    </div>
  );
}
