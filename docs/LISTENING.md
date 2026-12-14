# Listening review · Phase 7

The owner approved the complete catalog on 2026-12-14. Local checkmarks in this harness record review feedback. The same approved recipes power the production previews.

## Start

1. Use the [workspace prerequisites](../README.md#run-locally) and run `pnpm audio` at the repository root. Open [Sound review](http://127.0.0.1:4174/catalog.html). The separate [diagnostics](http://127.0.0.1:4174/) still test the engine. Stop the server with Ctrl+C before browser tests.
2. Set your device volume low and leave **Preview volume** at 30% to start. **Stop** cancels the current voice and remaining queue. **Mute** also stops playback. Unmuting stays silent. No cue plays on load or hover.
3. Select a name to inspect it silently. **Play** or **Replay** starts it from zero. **Inspect signal** renders the current recipe without listening gain. The 80 bars show absolute sample peaks scaled to the cue’s own maximum for shape comparison. Use the numeric readings to compare levels. See [measurements](CATALOG.md#measured-signals--2026-12-14).

## Three passes

- **Recognition.** With defaults, press **Play results** once for all 24. Then select a category and repeat. Search intersects the category. Clear both filters for the full sequence. Each cue finishes before a 600 ms gap. Listen for consistent character, priority and warmth. Stop on anything that sounds harsh or out of place. Starting a review, changing a filter or hiding the tab stops the sequence.
- **Pairs.** Select A and B, play both, then reverse them. Try Open/Close, Select/Deselect, Toggle On/Off, Send/Receive, Success/Message, Heart/Warning and Bubble/Pop. Ask someone to vary the order while you look away. Can you tell the direction or intent without watching? Compare Bubble, Pop, Sparkle and Success for a family resemblance without confusion.
- **Comfort.** Start with three repeats. If comfortable, try five, then 20 for Click, Tap, Hover, Select and each toggle. Stop early for fatigue, clicks or masking. Compare on laptop speakers and headphones at a modest fixed level. For phone listening, use a development machine on the device or a separately approved local preview. The loopback URL only works on the host. Desktop WebKit results do not establish iOS behavior.

## Report

Choose **Approved** or **Needs refinement** for each cue. Tick any combination of issues. An issue marks the sound for refinement. Approving clears issues. In Notes, identify browser, device, output, monitor level, repeat count, comparison ID and the moment that needs attention. For example, “On laptop speakers at 30%, the second note of Message sounds like Success. Try a shorter tail.”

Try changes only after judging defaults. Each sound keeps independent edits for this tab session. Reset affects only that sound. **Copy code** uses the current sound overrides and assumes an existing button in the importing module. If copying is blocked, select the displayed text.

Verdicts, issues, notes and the overrides at the last review edit save in local storage for this browser and origin. Reloading resets listening controls and sound edits. A storage warning means you should copy results before leaving. **Copy review JSON** includes unreviewed IDs and provides selectable JSON on clipboard failure. Save it privately and send it back with the decision or requested changes. No reviews upload automatically.
