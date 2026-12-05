import React, { useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Atmospheric portrait seated softly on the Hero horizon,
 * balanced toward the open right stage on desktop and faded cleanly on scroll.
 */
export function HeroPortraitBackdrop({ isReady = true }) {
  const { isDark } = useTheme();
  const { prefersReducedMotion } = useReducedMotion();
  const scrollWrapRef = useRef(null);

  useEffect(() => {
    const updateScroll = () => {
      if (!scrollWrapRef.current) return;
      const vh = window.innerHeight || 900;
      const fraction = Math.min(1, Math.max(0, window.scrollY / (vh * 0.72)));
      const scrollOpacity = Math.max(0, 1 - fraction * 1.45);
      const translateY = prefersReducedMotion ? 0 : -fraction * 24;

      scrollWrapRef.current.style.opacity = `${scrollOpacity}`;
      scrollWrapRef.current.style.transform = `translate3d(0, ${translateY}px, 0)`;
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [prefersReducedMotion]);

  if (isDark) {
    const darkMask =
      'radial-gradient(ellipse 52% 62% at 50% 40%, rgba(0, 0, 0, 1) 16%, rgba(0, 0, 0, 0.44) 46%, rgba(0, 0, 0, 0) 76%)';

    return (
      <div
        ref={scrollWrapRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden will-change-transform"
      >
        <div
          className="absolute inset-y-0 left-0 w-full md:left-[18%] lg:left-[24%] md:w-[82%] lg:w-[76%] transition-opacity duration-700"
          style={{
            opacity: isReady ? 0.27 : 0,
            WebkitMaskImage: darkMask,
            maskImage: darkMask,
          }}
        >
          <img
            src="/preloader-portrait.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-[50%_28%] pointer-events-none"
            style={{ filter: 'saturate(0.42) contrast(1.06) brightness(0.92)' }}
          />
        </div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(95deg, rgba(15, 15, 17, 0.62) 0%, rgba(15, 15, 17, 0.20) 44%, rgba(15, 15, 17, 0) 72%)',
          }}
        />
      </div>
    );
  }

  // Light theme: crisp multiply against #EDE6DA with unobstructed face/shoulders & edge feathering
  return (
    <div
      ref={scrollWrapRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden will-change-transform"
    >
      <div
        className="absolute inset-y-0 left-0 w-full md:left-[18%] lg:left-[24%] md:w-[82%] lg:w-[76%] bg-[#EDE6DA]"
        style={{ isolation: 'isolate' }}
      >
        <img
          src="/preloader-portrait.jpg"
          alt=""
          loading="eager"
          decoding="async"
          className={`w-full h-full object-cover object-[50%_28%] pointer-events-none transition-opacity duration-700 ${
            isReady ? 'opacity-[0.28] md:opacity-[0.58]' : 'opacity-0'
          }`}
          style={{
            mixBlendMode: 'multiply',
            filter: 'grayscale(0.45) sepia(0.08) contrast(1.32) brightness(1.06)',
          }}
        />

        {/* Wide elliptical vignette keeps head, neck, and shoulders sharp before fading to #EDE6DA */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 56% 66% at 50% 42%, rgba(237, 230, 218, 0) 32%, rgba(237, 230, 218, 0.46) 62%, rgba(237, 230, 218, 1) 86%)',
          }}
        />
      </div>

      {/* Left-only typography cushion (0% -> 46%) protects Hero text without washing out the portrait */}
      <div
        className="hidden md:block absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(92deg, rgba(237, 230, 218, 0.90) 0%, rgba(237, 230, 218, 0.55) 30%, rgba(237, 230, 218, 0) 47%)',
        }}
      />
    </div>
  );
}
