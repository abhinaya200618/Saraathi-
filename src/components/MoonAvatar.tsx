import React, { useEffect, useState } from 'react';
import { AvatarState } from '../types/saarthi';

interface MoonAvatarProps {
  state: AvatarState;
  audioLevel: number; // 0..1 live amplitude from microphone (listening) or TTS AnalyserNode (speaking)
  mood?: 'neutral' | 'happy' | 'explaining' | 'concerned';
  size?: number;
  label?: string;
  compact?: boolean;
}

/**
 * Infers a subtle natural expression from actual conversation answer content
 * across English, Telugu, and Hindi.
 */
export function inferAvatarMood(
  text: string,
  hasError = false
): 'neutral' | 'happy' | 'explaining' | 'concerned' {
  if (hasError) return 'concerned';
  const lower = text.toLowerCase();

  // Sensitive / health warning / emergency / fraud / uncertainty cues
  const concernedRe =
    /(doctor|hospital|emergency|108|112|1930|scam|fraud|warning|danger|fever|breathing|chest pain|cannot diagnose|sorry|unable|not sure|verify on|డాక్టర్|ఆసుపత్రి|అత్యవసర|మోసం|హెచ్చరిక|క్షమించండి|डॉक्टर|अस्पताल|आपातकाल|धोखाधड़ी|चेतावनी|क्षमा)/i;
  if (concernedRe.test(lower)) return 'concerned';

  // Positive / encouraging cues
  const happyRe =
    /(congrat|great job|wonderful|welcome|happy to|awesome|excellent|you can do|benefit|good health|శుభాకాంక్షలు|స్వాగతం|అద్భుతం|సంతోషం|బधाई|स्वागत|बहुत अच्छा|खुश)/i;
  if (happyRe.test(lower)) return 'happy';

  // Explaining / educational / step-by-step cues
  if (text.length > 90 || /(step|example|because|how to|means|refers to|ఉదాహరణ|వివరణ|ఎలా|उदाहरण|कैसे|मतलब)/i.test(lower)) {
    return 'explaining';
  }

  return 'neutral';
}

export const MoonAvatar: React.FC<MoonAvatarProps> = ({
  state,
  audioLevel,
  mood = 'neutral',
  size = 210,
  label,
  compact = false,
}) => {
  // Subtle natural eye blink every few seconds when calm/listening/explaining
  const [isBlinking, setIsBlinking] = useState(false);
  useEffect(() => {
    let blinkTimeout: number | undefined;
    const scheduleBlink = () => {
      const delay = 3200 + Math.random() * 3400;
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };
    scheduleBlink();
    return () => {
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, []);

  const clampedLevel = Math.max(0, Math.min(1, audioLevel));
  // Lip-sync strictly mirrors REAL generated audio amplitude when state === 'speaking'
  const mouthOpen = state === 'speaking' ? Math.max(0.06, clampedLevel * 1.18) : 0;
  const effectiveMood: 'neutral' | 'happy' | 'explaining' | 'concerned' =
    state === 'happy' || state === 'explaining' || state === 'concerned' ? state : mood;

  const waveScale =
    state === 'listening'
      ? 1 + clampedLevel * 0.24
      : state === 'speaking'
      ? 1 + clampedLevel * 0.16
      : 1;

  const glowClass =
    state === 'listening'
      ? 'moon-glow-listening'
      : state === 'thinking'
      ? 'moon-glow-thinking'
      : state === 'speaking'
      ? 'moon-glow-speaking'
      : effectiveMood === 'concerned'
      ? 'moon-glow-idle'
      : 'moon-glow-idle';

  const ringColor =
    state === 'listening'
      ? '#38BDF8'
      : state === 'thinking'
      ? '#C084FC'
      : state === 'speaking'
      ? '#8B6FFF'
      : effectiveMood === 'concerned'
      ? '#60A5FA'
      : effectiveMood === 'happy'
      ? '#A78BFA'
      : effectiveMood === 'explaining'
      ? '#93C5FD'
      : '#A796EC';

  return (
    <div className={`flex flex-col items-center justify-center ${compact ? 'gap-2' : 'gap-4'}`}>
      <div
        className={`relative flex items-center justify-center select-none ${
          state === 'idle' || state === 'finished' || state === 'happy' || state === 'explaining' || state === 'concerned'
            ? 'animate-moon-float'
            : ''
        }`}
        style={{ width: size, height: size }}
        role="img"
        aria-label={`Saarthi AI Moon Avatar (${state})`}
      >
        {/* Outer reactive acoustic halo — active ONLY during live listening or real audio playback */}
        {(state === 'listening' || state === 'speaking') && (
          <div
            className="absolute inset-4 rounded-full transition-transform duration-75"
            style={{
              transform: `scale(${waveScale})`,
              background:
                state === 'listening'
                  ? 'radial-gradient(circle, rgba(56,189,248,0.32) 0%, rgba(56,189,248,0) 70%)'
                  : 'radial-gradient(circle, rgba(139,111,255,0.36) 0%, rgba(139,111,255,0) 72%)',
            }}
          />
        )}

        {state === 'listening' && (
          <div
            className="animate-listen-wave absolute inset-6 rounded-full border border-sky-400/55"
            aria-hidden="true"
          />
        )}

        <svg
          viewBox="0 0 260 260"
          className={`w-full h-full transition-all duration-300 ${glowClass}`}
          fill="none"
        >
          <defs>
            <radialGradient id="saarthiMoonBody" cx="36%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#ECE7FF" />
              <stop offset="82%" stopColor="#C4B5F4" />
              <stop offset="100%" stopColor="#9483CE" />
            </radialGradient>
            <radialGradient id="saarthiHaloCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={ringColor} stopOpacity="0.34" />
              <stop offset="100%" stopColor={ringColor} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="saarthiRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={ringColor} stopOpacity="0.1" />
              <stop offset="50%" stopColor={ringColor} stopOpacity="0.78" />
              <stop offset="100%" stopColor={ringColor} stopOpacity="0.1" />
            </linearGradient>
          </defs>

          <circle cx="130" cy="130" r="118" fill="url(#saarthiHaloCore)" />

          {/* Orbital ring */}
          <ellipse
            cx="130"
            cy="130"
            rx="108"
            ry="30"
            transform={
              state === 'thinking'
                ? 'rotate(-24 130 130)'
                : state === 'listening'
                ? 'rotate(-10 130 130)'
                : 'rotate(-16 130 130)'
            }
            stroke="url(#saarthiRingGrad)"
            strokeWidth={state === 'thinking' || state === 'speaking' ? '2.8' : '2'}
            className="transition-all duration-500"
          />

          {/* Small orbiting satellite star */}
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 130 130"
              to="360 130 130"
              dur={state === 'thinking' ? '2.2s' : state === 'speaking' ? '8s' : '16s'}
              repeatCount="indefinite"
            />
            <circle cx="130" cy="24" r="4.5" fill={ringColor} />
            <circle cx="130" cy="24" r="8" fill={ringColor} fillOpacity="0.26" />
          </g>

          {/* Main Moon sphere */}
          <circle cx="130" cy="130" r="76" fill="url(#saarthiMoonBody)" />

          {/* Subtle crescent shadow on lower-right edge */}
          <path
            d="M174 68 A76 76 0 0 1 88 194 A72 72 0 0 0 174 68 Z"
            fill="#6D5CAE"
            fillOpacity="0.18"
          />

          {/* Soft lunar craters */}
          <circle cx="96" cy="94" r="11" fill="#B6A8E6" fillOpacity="0.34" />
          <circle cx="164" cy="158" r="14" fill="#A999DB" fillOpacity="0.28" />
          <circle cx="156" cy="88" r="6" fill="#B6A8E6" fillOpacity="0.32" />
          <circle cx="88" cy="158" r="7.5" fill="#B6A8E6" fillOpacity="0.26" />

          {/* Luminous cheeks */}
          <ellipse
            cx="95"
            cy="140"
            rx={effectiveMood === 'happy' ? '11' : '9'}
            ry={effectiveMood === 'happy' ? '6' : '5'}
            fill="#F4A8D4"
            fillOpacity={
              state === 'speaking' ? '0.48' : effectiveMood === 'happy' ? '0.52' : '0.28'
            }
          />
          <ellipse
            cx="165"
            cy="140"
            rx={effectiveMood === 'happy' ? '11' : '9'}
            ry={effectiveMood === 'happy' ? '6' : '5'}
            fill="#F4A8D4"
            fillOpacity={
              state === 'speaking' ? '0.48' : effectiveMood === 'happy' ? '0.52' : '0.28'
            }
          />

          {/* Expressive Eyes */}
          {state === 'happy' || (state === 'finished' && effectiveMood === 'happy') ? (
            <g>
              <path d="M100 123 Q108 112 116 123" stroke="#1D163E" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <path d="M144 123 Q152 112 160 123" stroke="#1D163E" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            </g>
          ) : isBlinking && state !== 'listening' ? (
            <g>
              <path d="M100 122 L116 122" stroke="#1D163E" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M144 122 L160 122" stroke="#1D163E" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          ) : state === 'thinking' ? (
            <g>
              <circle cx="109" cy="117" r="7.2" fill="#1D163E" />
              <circle cx="151" cy="117" r="7.2" fill="#1D163E" />
              <circle cx="111.5" cy="113.5" r="2.4" fill="#FFFFFF" />
              <circle cx="153.5" cy="113.5" r="2.4" fill="#FFFFFF" />
              <path d="M100 105 L117 103" stroke="#2D235C" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M143 102 L160 106" stroke="#2D235C" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : state === 'listening' ? (
            <g>
              <circle cx="108" cy="120" r="8.6" fill="#1D163E" />
              <circle cx="152" cy="120" r="8.6" fill="#1D163E" />
              <circle cx="111" cy="116.5" r="3" fill="#E0F2FE" />
              <circle cx="155" cy="116.5" r="3" fill="#E0F2FE" />
              <path d="M98 106 Q108 101 118 105" stroke="#2D235C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M142 105 Q152 101 162 106" stroke="#2D235C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </g>
          ) : effectiveMood === 'concerned' ? (
            <g>
              <circle cx="108" cy="122" r="7.4" fill="#1D163E" />
              <circle cx="152" cy="122" r="7.4" fill="#1D163E" />
              <circle cx="110.5" cy="119.2" r="2.5" fill="#FFFFFF" />
              <circle cx="154.5" cy="119.2" r="2.5" fill="#FFFFFF" />
              {/* Gentle caring brows */}
              <path d="M99 109 L116 105" stroke="#2D235C" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M144 105 L161 109" stroke="#2D235C" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ) : effectiveMood === 'explaining' ? (
            <g>
              <circle cx="108" cy="120" r="7.6" fill="#1D163E" />
              <circle cx="152" cy="120" r="7.6" fill="#1D163E" />
              <circle cx="110.5" cy="117.2" r="2.6" fill="#FFFFFF" />
              <circle cx="154.5" cy="117.2" r="2.6" fill="#FFFFFF" />
              <path d="M99 106 Q108 102 117 106" stroke="#2D235C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M143 106 Q152 102 161 106" stroke="#2D235C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </g>
          ) : (
            <g>
              <circle cx="108" cy="121" r="7.4" fill="#1D163E" />
              <circle cx="152" cy="121" r="7.4" fill="#1D163E" />
              <circle cx="110.5" cy="118.2" r="2.5" fill="#FFFFFF" />
              <circle cx="154.5" cy="118.2" r="2.5" fill="#FFFFFF" />
            </g>
          )}

          {/* Mouth — animated strictly by real audio amplitude ONLY during state === 'speaking' */}
          {state === 'speaking' ? (
            <g>
              <ellipse
                cx="130"
                cy="148"
                rx={10.5 + mouthOpen * 4.5}
                ry={2.8 + mouthOpen * 11}
                fill="#1D163E"
              />
              <ellipse
                cx="130"
                cy={148 + mouthOpen * 4.6}
                rx={Math.max(3.5, 6.2 + mouthOpen * 2.5)}
                ry={Math.max(1.2, mouthOpen * 3.8)}
                fill="#D87FA8"
                fillOpacity={mouthOpen > 0.22 ? 0.85 : 0}
              />
            </g>
          ) : state === 'thinking' ? (
            <path
              d="M120 148 Q130 146 140 148"
              stroke="#1D163E"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
          ) : state === 'listening' ? (
            <circle cx="130" cy="148" r={4 + clampedLevel * 3.8} fill="#1D163E" fillOpacity="0.92" />
          ) : effectiveMood === 'concerned' ? (
            <path
              d="M117 151 Q130 145 143 151"
              stroke="#1D163E"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
          ) : state === 'happy' || state === 'finished' ? (
            <path
              d="M110 142 C120 160, 140 160, 150 142"
              stroke="#1D163E"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d="M114 144 C122 154, 138 154, 146 144"
              stroke="#1D163E"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </svg>
      </div>

      {/* State caption & real audio bar visualization */}
      <div className="flex flex-col items-center gap-1.5 text-center min-h-[38px]">
        <span className="text-xs font-medium tracking-wide text-[#D7D2F5] flex items-center gap-2">
          {state === 'thinking' ? (
            <>
              <span>{label || 'Thinking…'}</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-think-dot" />
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-think-dot [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-think-dot [animation-delay:0.3s]" />
              </span>
            </>
          ) : (
            <span>{label || 'Ready when you are'}</span>
          )}
        </span>

        {(state === 'speaking' || state === 'listening') && (
          <div className="flex items-end justify-center gap-1 h-4" aria-hidden="true">
            {[0.45, 0.85, 1.0, 0.72, 0.9, 0.55, 0.35].map((weight, i) => {
              const h = Math.max(3, Math.round(clampedLevel * weight * 16));
              return (
                <span
                  key={i}
                  className={`w-1 rounded-full transition-all duration-75 ${
                    state === 'listening' ? 'bg-sky-400' : 'bg-[#9C82FF]'
                  }`}
                  style={{ height: `${h}px` }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
