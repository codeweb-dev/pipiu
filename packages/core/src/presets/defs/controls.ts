import { preset, texture, tone } from "../recipe"

export const toggleOnDef = /* @__PURE__ */ preset(
  "Controls",
  "toggle-on",
  "Toggle On",
  "A crisp, springy mechanical snap on",
  ["switch", "enable"],
  95,
  0.62,
  [3, 20, 0.24, 64],
  [
    tone(0, 1, 0.18, [
      [0, 320],
      [0.14, 355],
      [0.36, 660],
      [0.58, 618],
      [1, 624],
    ]),
    {
      ...tone(
        0.2,
        0.28,
        0.095,
        [
          [0, 1620],
          [0.45, 1120],
          [1, 960],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 3600],
        [1, 1300],
      ],
      amplitude: [
        [0, 0],
        [0.12, 1],
        [0.48, 0.26],
        [1, 0],
      ],
    },
    texture(
      0.2,
      0.18,
      0.105,
      {
        bandpass: [
          [0, 3100],
          [1, 1850],
        ],
        q: 2.3,
      },
      "white",
      1301,
      [
        [0, 0],
        [0.14, 1],
        [0.52, 0.24],
        [1, 0],
      ],
    ),
    texture(0, 0.24, 0.055, { bandpass: 1200, q: 1.5 }, "pink", 1302, [
      [0, 0],
      [0.24, 1],
      [0.64, 0.28],
      [1, 0],
    ]),
    {
      ...tone(0.22, 0.58, 0.034, 1248),
      amplitude: [
        [0, 0],
        [0.16, 1],
        [0.56, 0.3],
        [1, 0],
      ],
    },
  ],
  {
    label: "Rightward snap",
    depthBias: -0.14,
    room: 0.32,
    trajectory: [
      { t: 0, dx: -0.28, dy: -0.1, dz: 0.04 },
      { t: 0.4, dx: 0.24, dy: 0.16, dz: -0.14 },
      { t: 1, dx: 0.28, dy: 0.18, dz: -0.06 },
    ],
  },
)

export const toggleOffDef = /* @__PURE__ */ preset(
  "Controls",
  "toggle-off",
  "Toggle Off",
  "A soft, cushioned mechanical release off",
  ["switch", "disable"],
  90,
  0.6,
  [4, 20, 0.22, 62],
  [
    {
      ...tone(0, 1, 0.195, [
        [0, 590],
        [0.14, 535],
        [0.4, 305],
        [0.58, 340],
        [1, 322],
      ]),
      lowpass: [
        [0, 1800],
        [1, 780],
      ],
    },
    {
      ...tone(
        0.22,
        0.28,
        0.075,
        [
          [0, 880],
          [1, 560],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 2100],
        [1, 820],
      ],
      amplitude: [
        [0, 0],
        [0.14, 1],
        [0.52, 0.26],
        [1, 0],
      ],
    },
    texture(
      0.2,
      0.24,
      0.095,
      {
        bandpass: [
          [0, 1450],
          [1, 680],
        ],
        q: 1.8,
      },
      "pink",
      1401,
      [
        [0, 0],
        [0.18, 1],
        [0.56, 0.26],
        [1, 0],
      ],
    ),
    texture(0.26, 0.34, 0.075, { bandpass: 460, q: 1.3 }, "brown", 1402, [
      [0, 0],
      [0.2, 1],
      [0.6, 0.28],
      [1, 0],
    ]),
  ],
  {
    label: "Leftward release",
    depthBias: -0.1,
    room: 0.32,
    trajectory: [
      { t: 0, dx: 0.28, dy: 0.12, dz: -0.06 },
      { t: 0.4, dx: -0.24, dy: -0.14, dz: 0.06 },
      { t: 1, dx: -0.28, dy: -0.16, dz: 0.12 },
    ],
  },
)

export const selectDef = /* @__PURE__ */ preset(
  "Controls",
  "select",
  "Select",
  "A delicate, crystalline selection tick",
  ["choose", "check"],
  82,
  0.56,
  [3, 20, 0.22, 54],
  [
    tone(0, 1, 0.185, [
      [0, 690],
      [0.16, 755],
      [0.38, 740],
      [1, 740],
    ]),
    {
      ...tone(0, 0.56, 0.055, 1480),
      amplitude: [
        [0, 0],
        [0.12, 1],
        [0.54, 0.26],
        [1, 0],
      ],
    },
    texture(0, 0.16, 0.075, { bandpass: 3400, q: 2.8 }, "white", 1501, [
      [0, 0],
      [0.14, 1],
      [0.5, 0.22],
      [1, 0],
    ]),
    {
      ...tone(0, 0.34, 0.026, [
        [0, 2960],
        [1, 2952],
      ]),
      amplitude: [
        [0, 0],
        [0.14, 1],
        [0.52, 0.24],
        [1, 0],
      ],
    },
  ],
  {
    label: "Precision tick",
    depthBias: -0.12,
    room: 0.38,
    trajectory: [
      { t: 0, dx: -0.05, dy: -0.08, dz: 0 },
      { t: 0.38, dx: 0.06, dy: 0.22, dz: -0.14 },
      { t: 1, dx: 0.04, dy: 0.18, dz: -0.06 },
    ],
  },
)

export const deselectDef = /* @__PURE__ */ preset(
  "Controls",
  "deselect",
  "Deselect",
  "A gentle, soft release tick",
  ["clear", "uncheck"],
  75,
  0.56,
  [4, 18, 0.18, 50],
  [
    {
      ...tone(0, 1, 0.185, [
        [0, 520],
        [0.32, 442],
        [1, 408],
      ]),
      lowpass: [
        [0, 1600],
        [1, 680],
      ],
    },
    {
      ...tone(
        0,
        0.42,
        0.048,
        [
          [0, 1040],
          [1, 840],
        ],
        "triangle",
      ),
      lowpass: [
        [0, 1900],
        [1, 740],
      ],
      amplitude: [
        [0, 0],
        [0.14, 1],
        [0.52, 0.24],
        [1, 0],
      ],
    },
    texture(
      0,
      0.34,
      0.082,
      {
        bandpass: [
          [0, 1600],
          [1, 720],
        ],
        q: 1.5,
      },
      "pink",
      1601,
      [
        [0, 0],
        [0.18, 1],
        [0.58, 0.26],
        [1, 0],
      ],
    ),
    texture(0.1, 0.45, 0.055, { highpass: 180, lowpass: 720 }, "brown", 1602, [
      [0, 0],
      [0.24, 1],
      [0.64, 0.28],
      [1, 0],
    ]),
  ],
  {
    label: "Gentle release",
    depthBias: -0.04,
    room: 0.36,
    trajectory: [
      { t: 0, dx: 0.06, dy: 0.08, dz: -0.08 },
      { t: 1, dx: -0.1, dy: -0.2, dz: 0.2 },
    ],
  },
)
