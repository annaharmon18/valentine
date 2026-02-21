// ── CONFIG ──
const TOTAL_TAPS  = 10;  // taps to reach the needle
const FADE_MS     = 800; // fade transition duration (must match CSS transition)

// Timing for the reveal sequence (ms each step is visible before fading to next)
const POP_HOLD             = 900;
const ENVELOPE_CLOSED_HOLD = 1200;
const ENVELOPE_OPEN_HOLD   = 1200;

// ── ELEMENT REFERENCES ──
const balloonWrap       = document.getElementById('balloon-wrap');
const hint              = document.getElementById('hint');
const popEl             = document.getElementById('pop-img');
const envClosedEl       = document.getElementById('envelope-closed-img');
const envOpenEl         = document.getElementById('envelope-open-img');
const letterEl          = document.getElementById('letter-img');

// ── STATE ──
let taps          = 0;
let popped        = false;
let startBottom   = -420;  // matches CSS
let currentBottom = startBottom;

// ── HELPERS ──

/**
 * Returns the bottom (px) that places the balloon top at the needle tip.
 */
function getTargetBottom() {
  const balloonImg = document.getElementById('balloon-img');
  const needleImg  = document.getElementById('needle-img');
  const balloonH   = balloonImg.getBoundingClientRect().height || 320;
  const needleH    = needleImg.getBoundingClientRect().height  || 140;
  // Needle is at top:0, so needle tip is at ~needleH from top.
  // We want bottom of balloon travel such that balloon top = needleH
  return window.innerHeight - needleH - balloonH;
}

function fadeIn(el) {
  el.classList.add('visible');
}

function fadeOut(el) {
  el.classList.remove('visible');
}

// ── TAP HANDLER ──
function onTap() {
  if (popped) return;

  taps++;
  hint.style.opacity = '0';

  const target = getTargetBottom();
  const step   = (target - startBottom) / TOTAL_TAPS;
  currentBottom = Math.min(target, startBottom + taps * step);
  balloonWrap.style.bottom = currentBottom + 'px';

  if (taps >= TOTAL_TAPS) {
    triggerPop();
  }
}

document.body.addEventListener('click', onTap);
document.body.addEventListener('touchend', function(e) {
  e.preventDefault();
  onTap();
}, { passive: false });

// ── POP & REVEAL SEQUENCE ──
function triggerPop() {
  popped = true;

  // 1. Hide balloon, show POP
  balloonWrap.style.visibility = 'hidden';
  fadeIn(popEl);

  // 2. Fade POP out, show closed envelope
  setTimeout(function() {
    fadeOut(popEl);
    setTimeout(function() {
      fadeIn(envClosedEl);

      // 3. Fade closed envelope out, show open envelope
      setTimeout(function() {
        fadeOut(envClosedEl);
        setTimeout(function() {
          fadeIn(envOpenEl);

          // 4. Fade open envelope out, show letter
          setTimeout(function() {
            fadeOut(envOpenEl);
            setTimeout(function() {
              fadeIn(letterEl);
            }, FADE_MS);
          }, ENVELOPE_OPEN_HOLD);

        }, FADE_MS);
      }, ENVELOPE_CLOSED_HOLD);

    }, FADE_MS);
  }, POP_HOLD);
}
