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
          : { duration: 0.86, times: [0, 0.92, 1], ease: 'linear' },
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

      {/* 2. Cinema Title Card Centerpiece (Optical Focus Lock + Ink Reveal) */}
      <motion.div
        initial={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.16, ease: EASE } }
            : {
                opacity: 0,
                scale: 1.05,
                filter: 'blur(6px)',
                transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
              }
        }
        className="relative z-10 w-full max-w-3xl mx-auto px-6 flex flex-col items-center justify-center text-center will-change-transform"
      >
        <div
          ref={cardTiltRef}
          className="w-full flex flex-col items-center transition-transform duration-200 ease-out will-change-transform"
        >
          {/* Quiet Terracotta Hairline Accent */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: prefersReducedMotion ? 1 : 0, opacity: prefersReducedMotion ? 0.85 : 0 }}
            animate={{ scaleX: 1, opacity: 0.85 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.65, ease: [0.19, 1, 0.22, 1] }}
            className="w-10 h-[1px] bg-[#EA7E54] mb-4 origin-center"
          />

          {/* Per-Word Staggered Serif Prelude */}
          <p className="font-serif italic text-base sm:text-lg text-[#C8C6C0] tracking-wide mb-2 flex items-center justify-center gap-1.5 overflow-hidden">
            {WORDS.map((word, idx) => (
              <motion.span
                key={word}
                initial={prefersReducedMotion ? { opacity: 1 } : { y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.12 : 0.55,
                  delay: prefersReducedMotion ? 0 : 0.1 + idx * 0.08,
                  ease: EASE,
                }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </p>

          {/* Optical Focus Lock + Cursive Ink Signature */}
          <div className="relative flex flex-col items-center justify-center w-full overflow-visible">
            <motion.p
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : {
                      clipPath: 'inset(-30% 106% -30% -10%)',
                      filter: 'blur(5px)',
                      scale: 1.03,
                      opacity: 0.65,
                    }
              }
              animate={{
                clipPath: 'inset(-30% -10% -30% -10%)',
                filter: 'blur(0px)',
                scale: 1,
                opacity: 1,
                transitionEnd: { clipPath: 'none', filter: 'none' },
              }}
              transition={{
                clipPath: {
                  duration: prefersReducedMotion ? 0.15 : 1.1,
                  delay: prefersReducedMotion ? 0 : 0.32,
                  ease: [0.42, 0, 0.58, 1],
                },
                filter: {
                  duration: prefersReducedMotion ? 0.15 : 0.95,
                  delay: prefersReducedMotion ? 0 : 0.36,
                  ease: EASE,
                },
                scale: {
                  duration: prefersReducedMotion ? 0.15 : 1.05,
                  delay: prefersReducedMotion ? 0 : 0.32,
                  ease: EASE,
                },
                opacity: { duration: 0.4, delay: prefersReducedMotion ? 0 : 0.32 },
              }}
              className="font-hand font-normal text-[2.2rem]/[1.32] sm:text-[2.75rem]/[1.32] md:text-[3.35rem]/[1.32] !leading-[1.32] text-[#F4F0EA] md:whitespace-nowrap text-center px-3 pt-1.5 pb-1"
            >
              Sarthak Panda&apos;s{' '}
              <span className="text-[#EA7E54] whitespace-nowrap">portfolio</span>
            </motion.p>

            <svg
              aria-hidden="true"
              viewBox="0 0 420 14"
              fill="none"
              className="w-[74%] max-w-[260px] sm:max-w-[340px] h-2.5 mx-auto mt-1 overflow-visible pointer-events-none block"
            >
              <motion.path
                d="M 8 9 Q 210 2, 412 9"
                stroke="#EA7E54"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{
                  pathLength: prefersReducedMotion ? 1 : 0,
                  opacity: prefersReducedMotion ? 0.9 : 0,
                }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{
                  pathLength: {
                    duration: prefersReducedMotion ? 0.1 : 0.85,
                    delay: prefersReducedMotion ? 0 : 0.85,
                    ease: [0.35, 0.05, 0.35, 1],
                  },
                  opacity: {
                    duration: 0.15,
                    delay: prefersReducedMotion ? 0 : 0.85,
                  },
                }}
              />
            </svg>
          </div>

          {/* Interactive Keyboard Enter Prompt */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.55,
              delay: prefersReducedMotion ? 0 : 1.1,
              ease: EASE,
            }}
            className="mt-7"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss(true);
              }}
              className="group inline-flex flex-wrap items-center justify-center gap-2 text-[11px] font-sans tracking-[0.16em] uppercase text-[#A4A3AC] hover:text-[#F4F0EA] transition-colors duration-fast cursor-pointer bg-transparent border-0 p-2"
            >
              <span>Press</span>
              <kbd className="px-2 py-0.5 rounded-[4px] border border-white/20 bg-white/[0.04] text-[10px] font-mono text-[#F4F0EA] group-hover:border-[#EA7E54]/80 group-hover:bg-[#EA7E54]/10 transition-colors duration-fast">
                Space
              </kbd>
              <span>or</span>
              <kbd className="px-2 py-0.5 rounded-[4px] border border-white/20 bg-white/[0.04] text-[10px] font-mono text-[#F4F0EA] group-hover:border-[#EA7E54]/80 group-hover:bg-[#EA7E54]/10 transition-colors duration-fast">
                Enter
              </kbd>
              <span className="text-[#EA7E54] group-hover:translate-x-0.5 transition-transform duration-fast">
                →
              </span>
            </button>
          </motion.div>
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
