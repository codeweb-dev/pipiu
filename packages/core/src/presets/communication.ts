import { preset, tone, air } from "./recipe"

export const communication = [
  preset(
    "Communication",
    "notification",
    "Notification",
    "Single mellow chime with subtle modulation",
    ["alert", "ping"],
    275,
    0.59,
    [13, 65, 0.34, 197],
    [
      tone(0, 1, 0.205, [
        [0, 540],
        [0.08, 557],
        [0.32, 552],
        [0.59, 556],
        [1, 553],
      ]),
      tone(0, 0.49, 0.054, 1115),
      tone(0.02, 0.89, 0.074, 277),
      tone(0.05, 0.52, 0.035, 834),
    ],
  ),
  preset(
    "Communication",
    "send",
    "Send",
    "Quick lift into a breathy release",
    ["outgoing", "lift"],
    165,
    0.59,
    [12, 37, 0.46, 116],
    [
      tone(0, 0.78, 0.169, [
        [0, 413],
        [0.17, 428],
        [0.43, 556],
        [0.78, 843],
        [1, 931],
      ]),
      {
        ...air(0.18, 0.82, 0.28, 638, 2630),
        amplitude: [
          [0, 0],
          [0.48, 1],
          [0.7, 0.66],
          [1, 0],
        ],
      },
      tone(0, 0.4, 0.042, [
        [0, 206],
        [1, 301],
      ]),
    ],
  ),
  preset(
    "Communication",
    "receive",
    "Receive",
    "Falling droplet with a cushioned stop",
    ["incoming", "inbox"],
    180,
    0.6,
    [8, 31, 0.51, 115],
    [
      tone(0, 0.75, 0.17, [
        [0, 776],
        [0.14, 714],
        [0.45, 430],
        [0.63, 390],
        [1, 415],
      ]),
      tone(0.31, 0.69, 0.117, [
        [0, 287],
        [0.3, 206],
        [1, 208],
      ]),
      tone(
        0.35,
        0.31,
        0.046,
        [
          [0, 760],
          [0.4, 840],
          [1, 811],
        ],
        "triangle",
      ),
      air(0.23, 0.41, 0.122, 211, 1620),
    ],
  ),
  preset(
    "Communication",
    "message",
    "Message",
    "Two conversational notes a step apart",
    ["chat", "reply"],
    220,
    0.61,
    [9, 30, 0.46, 90],
    [
      tone(0, 0.44, 0.189, [
        [0, 400],
        [0.21, 415],
        [1, 411],
      ]),
      tone(0.433, 0.567, 0.204, [
        [0, 435],
        [0.2, 473],
        [0.44, 466],
        [1, 466],
      ]),
      tone(0, 0.25, 0.047, 831),
      tone(0.44, 0.46, 0.054, 233),
    ],
  ),
]
