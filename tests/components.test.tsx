// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Calculator } from '../components/calc/Calculator';
import { PhoneClip } from '../components/media/PhoneClip';
import { VoiceDemo } from '../components/media/VoiceDemo';
import { workingDaysBetween } from '../lib/calculator';

let reducedMotion = false;
let observers: { callback: IntersectionObserverCallback; element: Element | null }[] = [];

class FakeIntersectionObserver {
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe(element: Element) {
    observers.push({ callback: this.callback, element });
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

function setIntersecting(isIntersecting: boolean) {
  act(() => {
    for (const o of observers) {
      o.callback([{ isIntersecting, target: o.element } as IntersectionObserverEntry], {} as IntersectionObserver);
    }
  });
}

beforeEach(() => {
  observers = [];
  reducedMotion = false;
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion: reduce') ? reducedMotion : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
  HTMLMediaElement.prototype.pause = vi.fn();
  HTMLMediaElement.prototype.load = vi.fn();
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('PhoneClip', () => {
  it('shows the poster and a Play button under reduced motion, and plays nothing by itself', () => {
    reducedMotion = true;
    const { container } = render(<PhoneClip name="01-log-band" label="Logging a band on Home" />);
    expect(container.querySelector('video')).toBeNull();
    const poster = screen.getByAltText('Logging a band on Home') as HTMLImageElement;
    expect(poster.tagName).toBe('IMG');
    expect(poster.getAttribute('src')).toBe('/media/clips/01-log-band.jpg');
    expect(screen.getByRole('button', { name: 'Play: Logging a band on Home' })).toBeTruthy();
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it('plays under reduced motion only when the reader presses Play, and can then be paused', () => {
    reducedMotion = true;
    const { container } = render(<PhoneClip name="01-log-band" label="Logging a band on Home" />);
    fireEvent.click(screen.getByRole('button', { name: /^play/i }));
    const sources = [...container.querySelectorAll('video source')].map((s) => s.getAttribute('src'));
    expect(sources).toEqual(['/media/clips/01-log-band.webm', '/media/clips/01-log-band.mp4']);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /^pause/i }));
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /^play/i })).toBeTruthy();
  });

  it('loads nothing until the clip is on screen', () => {
    const { container } = render(<PhoneClip name="01-log-band" label="Logging a band on Home" />);
    const video = container.querySelector('video')!;
    expect(video).not.toBeNull();
    expect(video.getAttribute('preload')).toBe('none');
    expect(video.querySelectorAll('source')).toHaveLength(0);
    expect(screen.getByAltText('Logging a band on Home')).toBeTruthy();
  });

  it('attaches the sources and plays when on screen, and pauses off screen', () => {
    const { container } = render(<PhoneClip name="03-paycheck" label="Pay check" />);
    setIntersecting(true);
    const sources = [...container.querySelectorAll('video source')].map((s) => s.getAttribute('src'));
    expect(sources).toEqual(['/media/clips/03-paycheck.webm', '/media/clips/03-paycheck.mp4']);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    setIntersecting(false);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  it('has a pause and play button', () => {
    render(<PhoneClip name="03-paycheck" label="Pay check" />);
    setIntersecting(true);
    const button = screen.getByRole('button', { name: /pause/i });
    fireEvent.click(button);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /play/i })).toBeTruthy();
  });
});

describe('VoiceDemo', () => {
  it('has a text equivalent and marks its figures as an example', () => {
    const { container } = render(<VoiceDemo />);
    expect(
      screen.getByText(
        'Someone says: two band 1s and a crown at 650. UDA Pulse shows: Save this? 2 × Band 1. Crown · £650 · paid in full.',
      ),
    ).toBeTruthy();
    expect(container.querySelector('[data-example]')).not.toBeNull();
    expect(container.textContent).toContain('Save this?');
    expect(container.textContent).toContain('Listening…');
  });

  it('can be paused', () => {
    const { container } = render(<VoiceDemo />);
    fireEvent.click(screen.getByRole('button', { name: /pause/i }));
    expect(container.querySelector('.vo')!.classList.contains('vo-paused')).toBe(true);
  });
});

describe('Calculator', () => {
  it('reads a shared link and shows the result', () => {
    window.history.replaceState(null, '', '/?target=5600&done=3974&daysDone=170&daysTotal=250');
    render(<Calculator />);
    const result = screen.getByRole('status');
    expect(within(result).getByText(/on track/i)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    expect((screen.getByLabelText(/annual uda target/i) as HTMLInputElement).value).toBe('5600');
  });

  it('shows a plain message for impossible input, and keeps the link in step', () => {
    window.history.replaceState(null, '', '/?target=5600&done=3974&daysDone=170&daysTotal=250');
    render(<Calculator />);
    fireEvent.change(screen.getByLabelText(/working days done/i), { target: { value: '300' } });
    expect(screen.getByText('Working days done cannot be more than the working days in the year.')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    expect(window.location.search).toContain('daysDone=300');
  });

  it('says too early to tell in the first working days', () => {
    window.history.replaceState(null, '', '/?target=5600&done=30&daysDone=3&daysTotal=250');
    render(<Calculator />);
    expect(screen.getByText(/Too early to tell: fewer than 10 working days so far/)).toBeTruthy();
  });

  it('prices the clawback risk when a UDA rate is given', () => {
    window.history.replaceState(null, '', '/?target=5000&done=2350&daysDone=115&daysTotal=230&ratePounds=12');
    render(<Calculator />);
    const result = screen.getByRole('status');
    expect(within(result).getByText(/^Clawback risk/)).toBeTruthy();
    expect(result.textContent).toContain('£3,600.00');
  });

  it('asks for the numbers before showing a result', () => {
    render(<Calculator />);
    expect(screen.getByRole('status').textContent).toMatch(/enter/i);
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
  });

  it('works out working days from dates', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-07T12:00:00Z'));
    window.history.replaceState(null, '', '/?target=5600&done=3974');
    render(<Calculator />);
    fireEvent.click(screen.getByLabelText(/work it out from dates/i));
    const weekdays = [1, 2, 3, 4, 5];
    const total = workingDaysBetween('2026-04-01', '2027-03-31', weekdays, 'england_wales');
    const done = workingDaysBetween('2026-04-01', '2026-12-07', weekdays, 'england_wales');
    expect(window.location.search).toContain(`daysTotal=${total}`);
    expect(window.location.search).toContain(`daysDone=${done}`);
    fireEvent.click(screen.getByLabelText('Friday'));
    const fewer = workingDaysBetween('2026-04-01', '2027-03-31', [1, 2, 3, 4], 'england_wales');
    expect(window.location.search).toContain(`daysTotal=${fewer}`);
  });
});
