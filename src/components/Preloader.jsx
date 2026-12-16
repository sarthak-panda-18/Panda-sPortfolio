import React, { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useIsPresent } from 'framer-motion';
import { EASE } from '../lib/motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useLenis } from '../hooks/useLenis';

const WORDS = ['You', 'are', 'watching'];
const SHUTTER_EASE = [0.76, 0, 0.24, 1];

function PreloaderStage({ onClose }) {
  const { prefersReducedMotion } = useReducedMotion();
  const { stop, start } = useLenis();
  const isPresent = useIsPresent();

  const dialogRef = useRef(null);
  const auraRef = useRef(null);
  const cardTiltRef = useRef(null);
  const openTimeRef = useRef(Date.now());
  const isDismissingRef = useRef(false);

  // Lock Lenis scroll and place keyboard focus on the preloader dialog on mount
  useEffect(() => {
    openTimeRef.current = Date.now();
    isDismissingRef.current = false;
    stop('preloader');

    const focusTimer = setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true });
    }, 0);

    return () => {
      clearTimeout(focusTimer);
      start('preloader');
    };
  }, [stop, start]);

  const handleDismiss = useCallback(
    (force = false) => {
      if (isDismissingRef.current) return;
      if (!force && Date.now() - openTimeRef.current < 220) {
        return;
      }

      isDismissingRef.current = true;
      start('preloader');
      if (onClose) onClose();
    },
    [onClose, start]
  );

  // Listen for Space, Enter, or Escape while the preloader is active
  useEffect(() => {
    if (!isPresent) return;

    const handleKeyDown = (e) => {
      if (e.repeat) return;

      if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleDismiss(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresent, handleDismiss]);

  const handlePointerMove = (e) => {
    if (prefersReducedMotion || !isPresent) return;

    if (auraRef.current) {
      auraRef.current.style.background = `radial-gradient(580px circle at ${e.clientX}px ${e.clientY}px, rgba(234, 126, 84, 0.11), transparent 68%)`;
    }

    if (cardTiltRef.current) {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      cardTiltRef.current.style.transform = `translate3d(${(nx * 10).toFixed(2)}px, ${(ny * 8).toFixed(2)}px, 0)`;
    }
  };

  const handlePointerLeave = () => {
    if (cardTiltRef.current) {
      cardTiltRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="You are watching Sarthak Panda's portfolio"
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { duration: prefersReducedMotion ? 0.15 : 0.35, ease: EASE },
      }}
      exit={{
        opacity: prefersReducedMotion ? 0 : [1, 1, 0],
        transition: prefersReducedMotion
          ? { duration: 0.2, ease: EASE }
          : { duration: 1.32, times: [0, 0.92, 1], ease: 'linear' },
      }}
      onClick={() => handleDismiss(false)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`fixed inset-0 z-50 overflow-hidden select-none outline-none flex flex-col items-center justify-center ${
        isPresent ? 'cursor-pointer' : 'pointer-events-none'
      }`}
    >
      {/* 1. Twin Seamless Obsidian Shutters Splitting Vertically Apart On Exit */}
      <motion.div
        aria-hidden="true"
        initial={{ y: '0%' }}
        animate={{ y: '0%' }}
        exit={
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.2, ease: EASE } }
            : {
                y: '-100%',
                transition: { duration: 0.78, delay: 0.08, ease: SHUTTER_EASE },
              }
        }
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0B0B0D] will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        initial={{ y: '0%' }}
        animate={{ y: '0%' }}
        exit={
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.2, ease: EASE } }
            : {
                y: '100%',
                transition: { duration: 0.78, delay: 0.08, ease: SHUTTER_EASE },
              }
        }
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0B0B0D] will-change-transform"
      />

      {/* Soft Cursor-Tracked Warm Terracotta Ambient Glow */}
      <motion.div
        ref={auraRef}
        aria-hidden="true"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.22, ease: EASE } }}
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(580px circle at 50% 48%, rgba(234, 126, 84, 0.08), transparent 68%)',
        }}
      />

      {/* Horizon Beam Streak Along the Split Seam On Exit */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 0, opacity: 0 }}
          exit={{
            scaleX: [0, 1, 1],
            opacity: [0, 0.9, 0],
            transition: {
              duration: 0.48,
              times: [0, 0.32, 1],
              ease: EASE,
            },
          }}
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#EA7E54] to-transparent pointer-events-none z-20 origin-center"
        />
      )}

      {/* 2. Full-Viewport Portrait Preloader with Camera-Iris Portal Exit */}
      <motion.div
        initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.98 }}
        animate={{
          opacity: 1,
          scale: 1,
          rotate: 0,
          clipPath: 'circle(150% at 50% 50%)',
          transition: { duration: prefersReducedMotion ? 0.15 : 0.45, ease: EASE },
        }}
        exit={
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.18, ease: EASE } }
            : {
                clipPath: 'circle(0% at 50% 50%)',
                scale: 1.18,
                rotate: -6,
                transition: { duration: 1.25, ease: [0.76, 0, 0.24, 1] },
              }
        }
        className="relative z-10 w-full h-full bg-white flex items-center justify-center will-change-transform"
      >
        <div
          ref={cardTiltRef}
          className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out will-change-transform"
        >
          <img
            src="/preloader-portrait.jpg"
            alt="Sarthak Panda"
            className="w-full h-full object-contain select-none pointer-events-none"
          />
          {/* Interactive Keyboard Enter Prompt */}
          <div className="absolute bottom-6 inset-x-0 flex justify-center pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss(true);
              }}
              className="group inline-flex flex-wrap items-center justify-center gap-2 text-[11px] font-sans tracking-[0.16em] uppercase text-[#555555] hover:text-[#111111] transition-colors duration-fast cursor-pointer bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-black/10"
            >
              <span>Press</span>
              <kbd className="px-2 py-0.5 rounded-[4px] border border-black/20 bg-black/[0.04] text-[10px] font-mono text-[#111111] group-hover:border-[#EA7E54] group-hover:bg-[#EA7E54]/10 transition-colors duration-fast">
                Space
              </kbd>
              <span>or</span>
              <kbd className="px-2 py-0.5 rounded-[4px] border border-black/20 bg-black/[0.04] text-[10px] font-mono text-[#111111] group-hover:border-[#EA7E54] group-hover:bg-[#EA7E54]/10 transition-colors duration-fast">
                Enter
              </kbd>
              <span className="text-[#EA7E54] group-hover:translate-x-0.5 transition-transform duration-fast">
                →
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Architectural Split-Shutter Curtain & Kinetic Signature Preloader.
 */
export function Preloader({ isOpen = true, onClose }) {
  return (
    <AnimatePresence mode="wait">
      {isOpen && <PreloaderStage key="preloader-stage" onClose={onClose} />}
    </AnimatePresence>
  );
}
