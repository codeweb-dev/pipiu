import { preset, tone, air } from "./recipe"

export const communication = [
  preset(
    "Communication",
    "notification",
    "Notification",
    "A mellow chime with a slight wobble",
    ["alert", "ping"],
    275,
    0.6,
    [10, 62, 0.3, 196],
    [
      tone(0, 1, 0.195, [
        [0, 535],
        [0.09, 558],
        [0.32, 550],
        [0.58, 557],
        [0.82, 552],
        [1, 554],
      ]),
      tone(0, 0.58, 0.065, [
        [0, 1108],
        [0.4, 1116],
        [1, 1106],
      ]),
      tone(0.02, 0.88, 0.072, 277),
      {
        ...tone(0.04, 0.6, 0.045, [
          [0, 1662],
          [0.45, 1666],
          [1, 1658],
        ]),
        amplitude: [
          [0, 0],
          [0.16, 1],
          [0.58, 0.28],
          [1, 0],
        ],
      },
      air(0, 0.14, 0.045, 1200, 4400),
    ],
    {
      label: "Floating chime",
      depthBias: 0.06,
      trajectory: [
        { t: 0, dx: -0.28, dy: 0.22, dz: 0.08 },
        { t: 0.42, dx: 0.32, dy: 0.32, dz: -0.06 },
        { t: 0.76, dx: -0.12, dy: 0.26, dz: 0.04 },
        { t: 1, dx: 0.04, dy: 0.22, dz: 0.1 },
      ],
    },
  ),
  preset(
    "Communication",
    "send",
    "Send",
    "A quick rise with an airy finish",
    ["outgoing", "lift"],
    165,
    0.6,
    [10, 34, 0.4, 114],
    [
      tone(0, 0.8, 0.165, [
        [0, 400],
        [0.18, 435],
        [0.44, 585],
        [0.78, 885],
        [1, 990],
      ]),
      {
        ...air(0.14, 0.86, 0.24, 880, 5200),
        amplitude: [
          [0, 0],
          [0.42, 1],
          [0.72, 0.52],
          [1, 0],
        ],
      },
      tone(0, 0.44, 0.055, [
        [0, 200],
        [1, 320],
      ]),
      {
        ...tone(
          0.18,
          0.7,
          0.05,
          [
            [0, 960],
            [1, 1960],
          ],
          "triangle",
        ),
        lowpass: 4200,
      },
    ],
    {
      label: "Soaring launch",
      depthBias: 0.04,
      trajectory: [
        { t: 0, dx: -0.28, dy: -0.22, dz: -0.18 },
        { t: 0.45, dx: 0.16, dy: 0.18, dz: 0.08 },
        { t: 1, dx: 0.52, dy: 0.44, dz: 0.46 },
      ],
    },
  ),
  preset(
    "Communication",
    "receive",
    "Receive",
    "A falling drop that lands softly",
    ["incoming", "inbox"],
    180,
    0.61,
    [7, 30, 0.44, 112],
    [
      tone(0, 0.76, 0.165, [
        [0, 810],
        [0.15, 725],
        [0.46, 435],
        [0.66, 390],
        [1, 415],
      ]),
      tone(0.3, 0.7, 0.12, [
        [0, 295],
        [0.34, 208],
        [1, 208],
      ]),
      {
        ...tone(
          0.34,
          0.4,
          0.068,
          [
            [0, 820],
            [0.42, 1245],
            [1, 1220],
          ],
          "triangle",
        ),
        lowpass: 3600,
      },
      air(0.2, 0.44, 0.1, 620, 3400),
    ],
    {
      label: "Incoming landing",
      depthBias: 0,
      trajectory: [
        { t: 0, dx: -0.42, dy: 0.42, dz: 0.44 },
        { t: 0.52, dx: -0.04, dy: 0.06, dz: -0.02 },
        { t: 1, dx: 0.06, dy: -0.12, dz: -0.18 },
      ],
    },
  ),
  preset(
    "Communication",
    "message",
    "Message",
    "Two notes a step apart",
    ["chat", "reply"],
    220,
    0.62,
    [8, 28, 0.4, 92],
    [
      tone(0, 0.46, 0.175, [
        [0, 398],
        [0.22, 416],
        [1, 413],
      ]),
      tone(0.42, 0.58, 0.19, [
        [0, 436],
        [0.22, 475],
        [0.46, 466],
        [1, 466],
      ]),
      {
        ...tone(
          0,
          0.34,
          0.055,
          [
            [0, 830],
            [1, 826],
          ],
          "triangle",
        ),
        lowpass: 3200,
      },
      tone(0.43, 0.49, 0.055, 233),
      {
        ...tone(0.43, 0.41, 0.042, 1398),
        amplitude: [
          [0, 0],
          [0.18, 1],
          [0.6, 0.28],
          [1, 0],
        ],
      },
    ],
    {
      label: "Conversational step",
      depthBias: 0,
      trajectory: [
        { t: 0, dx: -0.3, dy: 0, dz: 0.08 },
        { t: 0.42, dx: -0.18, dy: 0.04, dz: 0.02 },
        { t: 0.56, dx: 0.32, dy: 0.2, dz: -0.1 },
        { t: 1, dx: 0.2, dy: 0.16, dz: -0.02 },
      ],
    },
  ),
]
