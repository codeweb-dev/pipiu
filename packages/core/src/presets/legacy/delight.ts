import { air, preset, tone } from "../recipe"

export const sparkleLegacyDef = /* @__PURE__ */ preset(
  "Delight",
  "sparkle",
  "Sparkle",
  "Three delicate chimes in sequence",
  ["shimmer", "magic"],
  310,
  0.76,
  [7, 42, 0.38, 150],
  [
    tone(0, 0.56, 0.135, [
      [0, 595],
      [0.12, 624],
      [1, 622],
    ]),
    tone(0.2, 0.52, 0.12, [
      [0, 905],
      [0.15, 936],
      [1, 932],
    ]),
    tone(0.44, 0.56, 0.145, [
      [0, 812],
      [0.12, 836],
      [1, 831],
    ]),
    {
      ...tone(0.02, 0.36, 0.042, 1868),
      amplitude: [
        [0, 0],
        [0.18, 1],
        [0.6, 0.3],
        [1, 0],
      ],
    },
    {
      ...tone(0.22, 0.36, 0.036, 2796),
      amplitude: [
        [0, 0],
        [0.18, 1],
        [0.6, 0.28],
        [1, 0],
      ],
    },
    {
      ...tone(0.46, 0.44, 0.038, 2493),
      amplitude: [
        [0, 0],
        [0.18, 1],
        [0.6, 0.3],
        [1, 0],
      ],
    },
    tone(0.45, 0.55, 0.034, 415),
  ],
  {
    label: "Dancing shimmer",
    depthBias: 0.06,
    trajectory: [
      { t: 0, dx: -0.46, dy: 0.14, dz: 0.12 },
      { t: 0.28, dx: 0.48, dy: 0.38, dz: -0.08 },
      { t: 0.56, dx: -0.24, dy: 0.34, dz: 0.02 },
      { t: 0.8, dx: 0.3, dy: 0.28, dz: -0.06 },
      { t: 1, dx: 0.12, dy: 0.22, dz: 0.08 },
    ],
  },
)

export const bubbleLegacyDef = /* @__PURE__ */ preset(
  "Delight",
  "bubble",
  "Bubble",
  "A droplet that rises and falls",
  ["water", "playful"],
  150,
  0.62,
  [8, 36, 0.28, 86],
  [
    tone(0, 1, 0.215, [
      [0, 315],
      [0.14, 252],
      [0.32, 435],
      [0.52, 845],
      [0.64, 910],
      [0.84, 680],
      [1, 630],
    ]),
    tone(0.04, 0.68, 0.078, [
      [0, 158],
      [0.22, 165],
      [0.58, 420],
      [0.78, 455],
      [1, 395],
    ]),
    {
      ...tone(
        0.22,
        0.6,
        0.072,
        [
          [0, 740],
          [0.46, 1780],
          [0.68, 1920],
          [1, 1480],
        ],
        "triangle",
      ),
      lowpass: 3600,
      amplitude: [
        [0, 0],
        [0.32, 1],
        [0.66, 0.38],
        [1, 0],
      ],
    },
    {
      ...tone(0.36, 0.44, 0.038, [
        [0, 2180],
        [0.48, 2880],
        [1, 2440],
      ]),
      amplitude: [
        [0, 0],
        [0.24, 1],
        [0.6, 0.22],
        [1, 0],
      ],
    },
    air(0, 0.34, 0.085, 900, 4200),
  ],
  {
    label: "Buoyant spiral",
    depthBias: -0.04,
    trajectory: [
      { t: 0, dx: -0.28, dy: -0.32, dz: 0.18 },
      { t: 0.42, dx: 0.32, dy: 0.34, dz: -0.18 },
      { t: 0.74, dx: -0.12, dy: 0.42, dz: -0.1 },
      { t: 1, dx: 0.06, dy: 0.18, dz: 0 },
    ],
  },
)

export const heartLegacyDef = /* @__PURE__ */ preset(
  "Delight",
  "heart",
  "Heart",
  "Two soft, uneven beats",
  ["like", "love"],
  245,
  0.78,
  [12, 30, 0.34, 90],
  [
    tone(0, 0.44, 0.215, [
      [0, 265],
      [0.32, 162],
      [1, 138],
    ]),
    tone(0.36, 0.64, 0.17, [
      [0, 290],
      [0.34, 195],
      [1, 162],
    ]),
    {
      ...tone(
        0,
        0.34,
        0.065,
        [
          [0, 530],
          [0.42, 335],
          [1, 285],
        ],
        "triangle",
      ),
      lowpass: 1800,
    },
    {
      ...tone(
        0.36,
        0.42,
        0.055,
        [
          [0, 580],
          [0.46, 395],
          [1, 335],
        ],
        "triangle",
      ),
      lowpass: 2100,
    },
    tone(0.38, 0.4, 0.025, [
      [0, 1140],
      [1, 960],
    ]),
  ],
  {
    label: "Intimate pulse",
    depthBias: -0.14,
    trajectory: [
      { t: 0, dx: -0.1, dy: -0.08, dz: -0.06 },
      { t: 0.22, dx: 0, dy: 0.02, dz: -0.22 },
      { t: 0.38, dx: 0.08, dy: -0.04, dz: 0.04 },
      { t: 0.58, dx: 0, dy: 0.12, dz: -0.26 },
      { t: 1, dx: 0, dy: 0, dz: 0.04 },
    ],
  },
)

export const achievementLegacyDef = /* @__PURE__ */ preset(
  "Delight",
  "achievement",
  "Achievement",
  "A rising chord with a warm finish",
  ["reward", "win"],
  460,
  0.95,
  [9, 54, 0.54, 174],
  [
    tone(0, 0.35, 0.105, [
      [0, 300],
      [0.16, 311],
      [1, 311],
    ]),
    {
      ...tone(
        0.138,
        0.362,
        0.11,
        [
          [0, 446],
          [0.16, 466],
          [1, 466],
        ],
        "triangle",
      ),
      lowpass: 3200,
    },
    tone(0.315, 0.405, 0.12, [
      [0, 534],
      [0.15, 554],
      [1, 554],
    ]),
    tone(0.525, 0.475, 0.135, [
      [0, 698],
      [0.11, 754],
      [0.26, 740],
      [1, 740],
    ]),
    tone(0.535, 0.465, 0.05, 370),
    {
      ...tone(0.54, 0.42, 0.028, 1480),
      amplitude: [
        [0, 0],
        [0.24, 1],
        [0.64, 0.34],
        [1, 0],
      ],
    },
  ],
  {
    label: "Cinematic swell",
    depthBias: 0.04,
    trajectory: [
      { t: 0, dx: -0.44, dy: -0.18, dz: 0.2 },
      { t: 0.24, dx: 0.38, dy: 0.04, dz: 0.06 },
      { t: 0.48, dx: -0.3, dy: 0.24, dz: -0.06 },
      { t: 0.72, dx: 0.26, dy: 0.34, dz: -0.16 },
      { t: 1, dx: 0, dy: 0.24, dz: -0.06 },
    ],
  },
)

export const legacyDelight = [
  sparkleLegacyDef,
  bubbleLegacyDef,
  heartLegacyDef,
  achievementLegacyDef,
]
