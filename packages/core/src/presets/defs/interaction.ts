import { preset, texture, tone } from "../recipe"

export const clickDef = /* @__PURE__ */ preset(
  "Interaction",
  "click",
  "Click",
  "A soft, crisp mechanical switch click",
  ["button", "dry"],
  55,
  0.56,
  [1, 14, 0.12, 36],
  [
    {
      ...tone(0, 1, 0.155, [
        [0, 440],
        [0.24, 235],
        [1, 185],
      ]),
      lowpass: [
        [0, 1600],
        [1, 650],
      ],
    },
    {
      ...tone(
        0,
        0.34,
        0.11,
        [
          [0, 1680],
          [0.32, 960],
          [1, 720],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 3800],
        [1, 1200],
      ],
      amplitude: [
        [0, 0],
        [0.08, 1],
        [0.42, 0.28],
        [1, 0],
      ],
    },
    texture(
      0,
      0.16,
      0.115,
      {
        bandpass: [
          [0, 3200],
          [1, 1900],
        ],
        q: 2.2,
      },
      "white",
      101,
      [
        [0, 0],
        [0.12, 1],
        [0.5, 0.22],
        [1, 0],
      ],
    ),
    texture(0.24, 0.52, 0.045, { bandpass: 1450, q: 1.6 }, "pink", 102, [
      [0, 0],
      [0.18, 1],
      [0.62, 0.3],
      [1, 0],
    ]),
  ],
  {
    label: "Close switch",
    depthBias: -0.22,
    room: 0.25,
    trajectory: [
      { t: 0, dx: 0, dy: 0.05, dz: -0.14 },
      { t: 0.36, dx: 0.06, dy: -0.06, dz: -0.22 },
      { t: 1, dx: 0, dy: -0.02, dz: -0.08 },
    ],
  },
)

export const tapDef = /* @__PURE__ */ preset(
  "Interaction",
  "tap",
  "Tap",
  "A soft, cushioned silicone tap",
  ["touch", "soft"],
  75,
  0.54,
  [3, 20, 0.18, 48],
  [
    {
      ...tone(0, 1, 0.22, [
        [0, 310],
        [0.18, 192],
        [0.5, 148],
        [1, 136],
      ]),
      lowpass: [
        [0, 950],
        [1, 420],
      ],
    },
    {
      ...tone(
        0,
        0.45,
        0.065,
        [
          [0, 580],
          [0.34, 340],
          [1, 285],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 1400],
        [1, 580],
      ],
      amplitude: [
        [0, 0],
        [0.14, 1],
        [0.54, 0.26],
        [1, 0],
      ],
    },
    texture(
      0,
      0.36,
      0.14,
      {
        bandpass: [
          [0, 780],
          [1, 320],
        ],
        q: 1.3,
      },
      "brown",
      201,
      [
        [0, 0],
        [0.16, 1],
        [0.55, 0.28],
        [1, 0],
      ],
    ),
    texture(0, 0.22, 0.055, { bandpass: 1650, q: 1.5 }, "pink", 202, [
      [0, 0],
      [0.15, 1],
      [0.5, 0.24],
      [1, 0],
    ]),
  ],
  {
    label: "Soft touch",
    depthBias: -0.18,
    room: 0.3,
    trajectory: [
      { t: 0, dx: -0.04, dy: 0.12, dz: -0.1 },
      { t: 0.44, dx: 0.03, dy: -0.12, dz: -0.18 },
      { t: 1, dx: 0, dy: -0.18, dz: -0.04 },
    ],
  },
)

export const hoverDef = {
  .../* @__PURE__ */ preset(
    "Interaction",
    "hover",
    "Hover",
    "A delicate, barely audible tactile tick",
    ["focus", "light"],
    42,
    0.5,
    [2, 11, 0.14, 24],
    [
      {
        ...tone(0, 1, 0.13, [
          [0, 980],
          [0.38, 720],
          [1, 640],
        ]),
        lowpass: [
          [0, 2200],
          [1, 980],
        ],
      },
      texture(
        0,
        0.48,
        0.14,
        {
          bandpass: [
            [0, 2600],
            [1, 1600],
          ],
          q: 2.0,
        },
        "pink",
        301,
        [
          [0, 0],
          [0.2, 1],
          [0.58, 0.22],
          [1, 0],
        ],
      ),
      texture(0, 0.65, 0.055, { highpass: 240, lowpass: 900 }, "brown", 302, [
        [0, 0],
        [0.24, 1],
        [0.64, 0.28],
        [1, 0],
      ]),
    ],
    {
      label: "Intimate tick",
      depthBias: -0.08,
      room: 0.2,
      trajectory: [
        { t: 0, dx: -0.06, dy: -0.03, dz: 0.02 },
        { t: 0.45, dx: 0.02, dy: 0.06, dz: -0.08 },
        { t: 1, dx: 0.06, dy: 0.08, dz: 0 },
      ],
    },
  ),
  maxVoices: 1,
}

export const popDef = /* @__PURE__ */ preset(
  "Interaction",
  "pop",
  "Pop",
  "A rounded, buoyant bubble pop",
  ["reveal", "bounce"],
  105,
  0.72,
  [5, 24, 0.28, 66],
  [
    tone(0, 1, 0.235, [
      [0, 225],
      [0.11, 182],
      [0.38, 485],
      [0.56, 590],
      [1, 530],
    ]),
    {
      ...tone(0, 0.48, 0.075, [
        [0, 135],
        [0.5, 240],
        [1, 265],
      ]),
      lowpass: 620,
    },
    {
      ...tone(
        0.1,
        0.46,
        0.055,
        [
          [0, 490],
          [0.54, 1120],
          [1, 1060],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 2800],
        [1, 1400],
      ],
      amplitude: [
        [0, 0],
        [0.24, 1],
        [0.66, 0.3],
        [1, 0],
      ],
    },
    texture(
      0.08,
      0.24,
      0.068,
      {
        bandpass: [
          [0, 1500],
          [1, 2900],
        ],
        q: 1.8,
      },
      "pink",
      401,
      [
        [0, 0],
        [0.24, 1],
        [0.64, 0.26],
        [1, 0],
      ],
    ),
  ],
  {
    label: "Buoyant pop",
    depthBias: -0.1,
    room: 0.45,
    trajectory: [
      { t: 0, dx: -0.1, dy: -0.18, dz: 0.12 },
      { t: 0.45, dx: 0.12, dy: 0.26, dz: -0.2 },
      { t: 1, dx: 0.04, dy: 0.18, dz: -0.06 },
    ],
  },
)
