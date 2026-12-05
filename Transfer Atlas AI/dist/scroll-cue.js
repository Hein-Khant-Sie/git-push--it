/*
Adapted from Motion Prompt #167 · Scroll-down cue
https://showheyohtaki.github.io/motion-prompt/#167
MIT License

Copyright (c) 2026 Shohei Ohtaki

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
'use strict';

const scrollCueWidth = 511;
const scrollCueHeight = 168;
const scrollCueCycle = 4.7;
const scrollCueBeat = scrollCueCycle / 3;

function drawScrollCue(context, seconds, ink, accent) {
  const mod = (value, period) => (value % period + period) % period;
  const clamp = value => Math.min(1, Math.max(0, value));
  const time = mod(Math.round(seconds * 1e6) / 1e6, scrollCueCycle);
  const phase = mod(time, scrollCueBeat) / scrollCueBeat;
  const center = scrollCueWidth / 2;
  context.clearRect(0, 0, scrollCueWidth, scrollCueHeight);
  context.strokeStyle = ink;
  context.lineWidth = 2.2;
  context.beginPath();
  context.roundRect(center - 12, 126, 24, 38, 12);
  context.stroke();

  const dropProgress = clamp(phase / 0.7);
  const easedDrop = dropProgress < 0.5 ? 2 * dropProgress ** 2 : 1 - (-2 * dropProgress + 2) ** 2 / 2;
  context.fillStyle = accent;
  context.globalAlpha = 1 - clamp((phase - 0.45) / 0.3);
  context.beginPath();
  context.roundRect(center - 2.5, 133 + 14 * easedDrop, 5, 9, 2.5);
  context.fill();

  context.lineWidth = 2.5;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const x of [center - 40, center + 40]) {
    for (const offset of [0, 0.5]) {
      const chevronPhase = mod(phase + offset, 1);
      const y = 128 + chevronPhase * 24;
      context.globalAlpha = 0.8 * Math.sin(Math.PI * chevronPhase);
      context.beginPath();
      context.moveTo(x - 8, y);
      context.lineTo(x, y + 8);
      context.lineTo(x + 8, y);
      context.stroke();
    }
  }
  context.globalAlpha = 1;
}

function mountScrollCue(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.width = Math.round(scrollCueWidth * devicePixelRatio);
  canvas.height = Math.round(scrollCueHeight * devicePixelRatio);
  context.setTransform(canvas.width / scrollCueWidth, 0, 0, canvas.height / scrollCueHeight, 0, 0);

  const style = getComputedStyle(canvas);
  const ink = style.getPropertyValue('--ink').trim();
  const accent = style.getPropertyValue('--orange').trim();
  const draw = seconds => drawScrollCue(context, seconds, ink, accent);
  let visible = false;
  let playing = false;
  let frame = null;
  let startedAt;

  function tick(timestamp) {
    startedAt ??= timestamp;
    draw((timestamp - startedAt) / 1000);
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    startedAt = undefined;
  }

  function sync() {
    if (visible && playing) {
      if (frame === null) frame = requestAnimationFrame(tick);
    } else {
      stop();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas.parentElement);
  draw(0);

  return {
    setPaused(paused) {
      playing = !paused;
      sync();
      if (paused) draw(0);
    },
    disconnect() {
      observer.disconnect();
      stop();
    }
  };
}
