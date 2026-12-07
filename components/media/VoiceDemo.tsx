'use client';

import { useState } from 'react';
import { PHONE_FRAME } from './PhoneClip';
import { PlayPauseButton } from './PlayPauseButton';
import './voice-demo.css';

const TEXT_EQUIVALENT =
  'Someone says: two band 1s and a crown at 650. UDA Pulse shows: Save this? 2 × Band 1. Crown · £650 · paid in full.';

// The approved voice animation (tools/clips/voice-animation-reference.html, the .vo block): drawn in CSS
// over a still of Home, not a recording. The wording matches the app's own tests for this phrase.
// Its £650 is an example, so the block is marked data-example for the figure check.
export function VoiceDemo({ className = '' }: { className?: string }) {
  const [paused, setPaused] = useState(false);
  return (
    <figure data-example className={className}>
      <div className={PHONE_FRAME}>
        <div className={paused ? 'vo vo-paused' : 'vo'} aria-hidden="true">
          <div className="dim"></div>
          <div className="mic"></div>
          <div className="tap"></div>
          <div className="bubble">
            <div className="who">
              <span className="wave">
                <i></i>
                <i></i>
                <i></i>
                <i></i>
                <i></i>
              </span>{' '}
              You, out loud
            </div>
            <span className="w w1">&quot;two</span> <span className="w w2">band</span> <span className="w w3">1s</span>{' '}
            <span className="w w4">and</span> <span className="w w5">a</span> <span className="w w6">crown</span>{' '}
            <span className="w w7">at 650&quot;</span>
          </div>
          <div className="card">
            <div style={{ position: 'relative', height: 96 }}>
              <div className="st s1">
                <h5>Listening&hellip;</h5>
                <p style={{ color: '#5b6b85' }}>Say a band, or a treatment and its price</p>
              </div>
              <div className="st s2">
                <h5>Save this?</h5>
                <p>2 &times; Band 1</p>
                <p>Crown &middot; &pound;650 &middot; paid in full</p>
                <div className="btns">
                  <span>Cancel</span>
                  <span className="save">Save</span>
                </div>
              </div>
              <div className="st s3">
                <h5 className="ok">Saved</h5>
                <p>2 &times; Band 1</p>
                <p>Crown &middot; &pound;650 &middot; paid in full</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only">{TEXT_EQUIVALENT}</p>
      <div className="vo-toggle mt-3 flex justify-center">
        <PlayPauseButton paused={paused} label="voice entry animation" onToggle={() => setPaused((p) => !p)} />
      </div>
    </figure>
  );
}
