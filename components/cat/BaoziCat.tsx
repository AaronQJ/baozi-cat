'use client'

import { CatState } from '@/types'

interface BaoziCatProps {
  state: CatState
  size?: number
}

const expressions = {
  happy: {
    eyes: 'M 68 72 Q 75 65 82 72 M 118 72 Q 125 65 132 72',
    mouth: 'M 85 100 Q 100 115 115 100',
    eyebrows: 'M 65 62 Q 75 56 85 62 M 115 62 Q 125 56 135 62',
    blush: true,
  },
  thinking: {
    eyes: 'M 68 74 Q 75 70 82 74 M 118 74 Q 125 70 132 74',
    mouth: 'M 88 102 Q 100 108 112 102',
    eyebrows: 'M 65 62 Q 75 58 82 64 M 118 64 Q 125 58 135 62',
    blush: false,
  },
  concerned: {
    eyes: 'M 68 76 Q 75 72 82 76 M 118 76 Q 125 72 132 76',
    mouth: 'M 88 108 Q 100 100 112 108',
    eyebrows: 'M 65 66 Q 75 60 82 66 M 118 60 Q 125 66 135 66',
    blush: false,
  },
  sleepy: {
    eyes: 'M 68 76 Q 75 78 82 76 M 118 76 Q 125 78 132 76',
    mouth: 'M 90 104 Q 100 108 110 104',
    eyebrows: 'M 65 64 Q 75 62 85 64 M 115 64 Q 125 62 135 64',
    blush: false,
  },
  excited: {
    eyes: 'M 68 70 Q 75 62 82 70 M 118 70 Q 125 62 132 70',
    mouth: 'M 82 98 Q 100 118 118 98',
    eyebrows: 'M 63 58 Q 75 50 85 58 M 115 58 Q 125 50 137 58',
    blush: true,
  },
}

export default function BaoziCat({ state, size = 200 }: BaoziCatProps) {
  const expr = expressions[state.expression] || expressions.thinking

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 220"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
        aria-label="包子 - 加菲猫心理治疗师"
        role="img"
      >
        {/* Body */}
        <ellipse cx="100" cy="175" rx="55" ry="45" fill="#E8A87C" />

        {/* Belly */}
        <ellipse cx="100" cy="182" rx="32" ry="28" fill="#F5C9A0" />

        {/* Tail */}
        <path d="M 148 185 Q 175 170 170 150 Q 165 135 155 145 Q 160 155 150 165 Z"
          fill="#E8A87C" stroke="#D4956A" strokeWidth="1" />

        {/* Head */}
        <ellipse cx="100" cy="95" rx="62" ry="58" fill="#E8A87C" />

        {/* Ear left */}
        <path d="M 48 55 L 38 20 L 72 45 Z" fill="#E8A87C" />
        <path d="M 50 52 L 43 28 L 66 46 Z" fill="#F0A0A0" />

        {/* Ear right */}
        <path d="M 152 55 L 162 20 L 128 45 Z" fill="#E8A87C" />
        <path d="M 150 52 L 157 28 L 134 46 Z" fill="#F0A0A0" />

        {/* Forehead stripes (Garfield style) */}
        <path d="M 78 42 Q 82 35 86 42" stroke="#D4956A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M 90 38 Q 94 30 98 38" stroke="#D4956A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M 102 38 Q 106 30 110 38" stroke="#D4956A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M 114 42 Q 118 35 122 42" stroke="#D4956A" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Side stripes */}
        <path d="M 42 80 Q 48 85 42 92" stroke="#D4956A" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M 38 95 Q 44 100 38 107" stroke="#D4956A" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M 158 80 Q 152 85 158 92" stroke="#D4956A" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M 162 95 Q 156 100 162 107" stroke="#D4956A" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Eyebrows */}
        <path d={expr.eyebrows} stroke="#8B5E3C" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Eyes */}
        <path d={expr.eyes} stroke="#4A3728" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Eye shine */}
        <circle cx="76" cy="70" r="2" fill="white" opacity="0.8" />
        <circle cx="126" cy="70" r="2" fill="white" opacity="0.8" />

        {/* Nose */}
        <ellipse cx="100" cy="90" rx="5" ry="3.5" fill="#E87070" />

        {/* Whiskers left */}
        <line x1="40" y1="88" x2="88" y2="92" stroke="#8B5E3C" strokeWidth="1.2" opacity="0.7" />
        <line x1="38" y1="95" x2="88" y2="95" stroke="#8B5E3C" strokeWidth="1.2" opacity="0.7" />
        <line x1="40" y1="102" x2="88" y2="98" stroke="#8B5E3C" strokeWidth="1.2" opacity="0.7" />

        {/* Whiskers right */}
        <line x1="160" y1="88" x2="112" y2="92" stroke="#8B5E3C" strokeWidth="1.2" opacity="0.7" />
        <line x1="162" y1="95" x2="112" y2="95" stroke="#8B5E3C" strokeWidth="1.2" opacity="0.7" />
        <line x1="160" y1="102" x2="112" y2="98" stroke="#8B5E3C" strokeWidth="1.2" opacity="0.7" />

        {/* Mouth */}
        <path d={expr.mouth} stroke="#8B5E3C" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Blush */}
        {expr.blush && (
          <>
            <ellipse cx="68" cy="100" rx="12" ry="7" fill="#FFB3B3" opacity="0.5" />
            <ellipse cx="132" cy="100" rx="12" ry="7" fill="#FFB3B3" opacity="0.5" />
          </>
        )}

        {/* Paws */}
        <ellipse cx="68" cy="215" rx="18" ry="10" fill="#E8A87C" />
        <ellipse cx="132" cy="215" rx="18" ry="10" fill="#E8A87C" />

        {/* Paw toes */}
        <ellipse cx="58" cy="213" rx="5" ry="4" fill="#D4956A" />
        <ellipse cx="68" cy="211" rx="5" ry="4" fill="#D4956A" />
        <ellipse cx="78" cy="213" rx="5" ry="4" fill="#D4956A" />
        <ellipse cx="122" cy="213" rx="5" ry="4" fill="#D4956A" />
        <ellipse cx="132" cy="211" rx="5" ry="4" fill="#D4956A" />
        <ellipse cx="142" cy="213" rx="5" ry="4" fill="#D4956A" />

        {/* Tiny bow tie (therapist style) */}
        <path d="M 88 148 L 100 155 L 112 148 L 100 141 Z" fill="#7B68EE" />
        <circle cx="100" cy="148" r="4" fill="#9B88FF" />
      </svg>

      {state.message && (
        <div className="bg-white rounded-2xl px-4 py-2 shadow-md text-sm text-gray-600 max-w-48 text-center">
          {state.message}
        </div>
      )}
    </div>
  )
}
