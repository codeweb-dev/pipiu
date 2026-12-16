import { preset, texture, tone } from "../recipe"

export const openDef = /* @__PURE__ */ preset(
  "Navigation",
  "open",
  "Open",
  "A smooth, airy unfolding rise",
  ["expand", "panel"],
  165,
  0.78,
  [22, 36, 0.46, 88],
  [
    tone(0, 1, 0.135, [
      [0, 235],
      [0.28, 305],
      [0.7, 510],
      [1, 590],
    ]),
    texture(
      0.02,
      0.96,
      0.21,
      {
        bandpass: [
          [0, 620],
          [0.45, 1650],
          [1, 2900],
        ],
        q: 1.15,
      },
      "pink",
      901,
      [
        [0, 0],
        [0.36, 1],
        [0.74, 0.42],
        [1, 0],
      ],
    ),
    {
      ...tone(
        0.22,
        0.78,
        0.065,
        [
          [0, 470],
          [0.62, 940],
          [1, 1180],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 1400],
        [0.55, 3400],
        [1, 2200],
      ],
      amplitude: [
        [0, 0],
        [0.28, 1],
        [0.7, 0.4],
        [1, 0],
      ],
    },
    texture(
      0,
      0.65,
      0.085,
      {
        highpass: 180,
        lowpass: [
          [0, 600],
          [1, 1300],
        ],
      },
      "brown",
      902,
      [
        [0, 0],
        [0.32, 1],
        [0.72, 0.36],
        [1, 0],
      ],
    ),
  ],
  {
    label: "Airy unfold",
    depthBias: 0.02,
    room: 0.78,
    trajectory: [
      { t: 0, dx: -0.24, dy: -0.24, dz: 0.3 },
      { t: 0.56, dx: 0.04, dy: 0.14, dz: -0.06 },
      { t: 1, dx: 0.14, dy: 0.28, dz: -0.16 },
    ],
  },
)

export const closeDef = /* @__PURE__ */ preset(
  "Navigation",
  "close",
  "Close",
  "A soft, cushioned closing glide",
  ["collapse", "panel"],
  140,
  0.76,
  [10, 34, 0.3, 86],
  [
    {
      ...tone(0, 1, 0.165, [
        [0, 465],
        [0.28, 325],
        [0.66, 196],
        [1, 168],
      ]),
      lowpass: [
        [0, 1800],
        [1, 580],
      ],
    },
    texture(
      0,
      0.78,
      0.18,
      {
        bandpass: [
          [0, 2100],
          [0.5, 1050],
          [1, 480],
        ],
        q: 1.2,
      },
      "pink",
      1001,
      [
        [0, 0],
        [0.24, 1],
        [0.68, 0.38],
        [1, 0],
      ],
    ),
    texture(
      0.38,
      0.56,
      0.11,
      {
        bandpass: [
          [0, 560],
          [1, 240],
        ],
        q: 1.4,
      },
      "brown",
      1002,
      [
        [0, 0],
        [0.26, 1],
        [0.66, 0.3],
        [1, 0],
      ],
    ),
    {
      ...tone(
        0.06,
        0.64,
        0.048,
        [
          [0, 760],
          [0.5, 470],
          [1, 330],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 2000],
        [1, 680],
      ],
      amplitude: [
        [0, 0],
        [0.22, 1],
        [0.62, 0.3],
        [1, 0],
      ],
    },
  ],
  {
    label: "Cushioned tuck",
    depthBias: 0.04,
    room: 0.65,
    trajectory: [
      { t: 0, dx: 0.18, dy: 0.2, dz: -0.14 },
      { t: 0.55, dx: 0, dy: -0.08, dz: 0.12 },
      { t: 1, dx: -0.22, dy: -0.26, dz: 0.34 },
    ],
  },
)

export const backDef = /* @__PURE__ */ preset(
  "Navigation",
  "back",
  "Back",
  "A subtle reverse pull and soft settle",
  ["return", "undo"],
  130,
  0.76,
  [6, 26, 0.28, 72],
  [
    texture(
      0,
      0.42,
      0.13,
      {
        bandpass: [
          [0, 1950],
          [1, 780],
        ],
        q: 1.4,
      },
      "pink",
      1101,
      [
        [0, 0],
        [0.65, 1],
        [0.88, 0.4],
        [1, 0],
      ],
    ),
    {
      ...tone(
        0,
        0.26,
        0.07,
        [
          [0, 580],
          [1, 475],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 2200],
        [1, 950],
      ],
      amplitude: [
        [0, 0],
        [0.32, 1],
        [0.72, 0.35],
        [1, 0],
      ],
    },
    tone(0.18, 0.82, 0.195, [
      [0, 440],
      [0.42, 318],
      [0.7, 294],
      [1, 288],
    ]),
    {
      ...tone(0.18, 0.44, 0.055, [
        [0, 880],
        [0.55, 590],
        [1, 576],
      ]),
      lowpass: 1800,
      amplitude: [
        [0, 0],
        [0.18, 1],
        [0.58, 0.28],
        [1, 0],
      ],
    },
  ],
  {
    label: "Reverse glide",
    depthBias: 0,
    room: 0.55,
    trajectory: [
      { t: 0, dx: 0.28, dy: 0.08, dz: -0.08 },
      { t: 0.32, dx: 0.04, dy: 0.02, dz: 0 },
      { t: 1, dx: -0.4, dy: -0.12, dz: 0.2 },
    ],
  },
)

export const swipeDef = /* @__PURE__ */ preset(
  "Navigation",
  "swipe",
  "Swipe",
  "A silky, directional air sweep",
  ["move", "air"],
  155,
  0.85,
  [26, 28, 0.44, 86],
  [
    texture(
      0,
      0.9,
      0.23,
      {
        bandpass: [
          [0, 780],
          [0.42, 2650],
          [0.78, 1950],
          [1, 950],
        ],
        q: 1.35,
      },
      "pink",
      1201,
      [
        [0, 0],
        [0.38, 1],
        [0.72, 0.44],
        [1, 0],
      ],
    ),
    texture(
      0.08,
      0.76,
      0.13,
      {
        bandpass: [
          [0, 320],
          [0.5, 780],
          [1, 380],
        ],
        q: 1.0,
      },
      "brown",
      1202,
      [
        [0, 0],
        [0.34, 1],
        [0.7, 0.4],
        [1, 0],
      ],
    ),
    tone(0.36, 0.64, 0.09, [
      [0, 540],
      [0.52, 415],
      [1, 380],
    ]),
    {
      ...tone(0.4, 0.44, 0.024, [
        [0, 1080],
        [1, 790],
      ]),
      lowpass: 2600,
      amplitude: [
        [0, 0],
        [0.24, 1],
        [0.64, 0.3],
        [1, 0],
      ],
    },
  ],
  {
    label: "Silky sweep",
    depthBias: 0.02,
    room: 0.72,
    trajectory: [
      { t: 0, dx: -0.48, dy: -0.04, dz: 0.16 },
      { t: 0.5, dx: 0, dy: 0.06, dz: -0.12 },
      { t: 1, dx: 0.46, dy: 0.04, dz: 0.1 },
    ],
  },
)
