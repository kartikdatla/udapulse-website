'use client';

import { useEffect, useRef, useState } from 'react';
import { PlayPauseButton } from './PlayPauseButton';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

// The phone frame from the approved clip boards (tools/clips/voice-animation-reference.html, .phone):
// a dark bezel with a lit hairline edge and a soft blue-grey shadow.
export const PHONE_FRAME =
  'rounded-[35px] bg-[#0b0c0f] p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16),0_0_0_1px_rgba(20,22,26,0.5),0_36px_70px_-28px_rgba(16,34,86,0.5),0_16px_30px_-16px_rgba(20,22,26,0.4)]';
export const PHONE_SCREEN = 'relative aspect-[600/1304] overflow-hidden rounded-[28px] bg-[#e6edf5]';

type Props = {
  // A clip in public/media/clips: <name>.mp4, <name>.webm and <name>.jpg.
  name: string;
  // What the clip shows, in words: the poster's alt text.
  label: string;
  // Above the fold: load the poster straight away.
  priority?: boolean;
  className?: string;
};

// The poster is always there. The video gets its sources only once it is on screen, plays while it is
// on screen and pauses when it is not. Under reduced motion nothing plays by itself: the poster shows
// with a Play button, and the clip loads and plays only if the reader presses it.
export function PhoneClip({ name, label, priority = false, className = '' }: Props) {
  const reduced = usePrefersReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [paused, setPaused] = useState(false);
  const base = `/media/clips/${name}`;
  const showVideo = !reduced || started;

  useEffect(() => {
    if (!showVideo || !frameRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setLoaded(true);
      setOnScreen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setOnScreen(visible);
        if (visible) setLoaded(true);
      },
      { threshold: 0.25 },
    );
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, [showVideo]);

  // Sources were just attached: have the video pick them up.
  useEffect(() => {
    if (loaded) videoRef.current?.load();
  }, [loaded]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loaded) return;
    if (onScreen && !paused) {
      const playing = video.play();
      if (playing && typeof playing.catch === 'function') playing.catch(() => {});
    } else {
      video.pause();
    }
  }, [loaded, onScreen, paused]);

  const toggle = () => {
    if (!showVideo) {
      // Reduced motion, and the reader chose to play: the clip is on screen, since they pressed its button.
      setStarted(true);
      setLoaded(true);
      setOnScreen(true);
      setPaused(false);
      return;
    }
    setPaused((p) => !p);
  };

  return (
    <figure className={className}>
      <div ref={frameRef} className={PHONE_FRAME}>
        <div className={PHONE_SCREEN}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${base}.jpg`}
            alt={label}
            width={600}
            height={1304}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {showVideo && (
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              preload="none"
              poster={`${base}.jpg`}
              aria-hidden="true"
              tabIndex={-1}
              className="absolute inset-0 h-full w-full object-cover"
            >
              {loaded && (
                <>
                  <source src={`${base}.webm`} type="video/webm" />
                  <source src={`${base}.mp4`} type="video/mp4" />
                </>
              )}
            </video>
          )}
        </div>
      </div>
      <div className="mt-4 flex justify-center">
        <PlayPauseButton paused={!showVideo || paused} label={label} onToggle={toggle} />
      </div>
    </figure>
  );
}
