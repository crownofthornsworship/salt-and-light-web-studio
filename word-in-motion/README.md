# Word in Motion

A free, family-friendly Scripture viewing app. Initial release: three complete selected passages (Mark 4:35–41, Luke 15:1–7, Genesis 1:1–13), 27 narrated verses, 12 original illustrated shots. No advertising, accounts, child data collection, or paid access.

## Current edition
- Berean Standard Bible (BSB): [public domain terms](https://berean.bible/terms.htm).
- Bob Souer human narration: [BSB Audio Bible](https://bereanbible.com/audio/), CC0. The three local MP3s are trimmed from the corresponding [OpenBible](https://openbible.com/) BSB chapter audio. Source file and timing URLs are in episodes.js. The Scripture wording is the BSB narration text; timestamps are the provider's verse boundaries adjusted to the clips. No copyrighted music or external audio calls.
- ERV is linked for reading on an authorized external Bible site. The pilot does not reproduce or narrate ERV. Only enable an ERV edition after written permission covers website hosting, narration, captions, illustrations, and scope. See [Bible League International's license](https://www.bibleleague.org/license-agreement/).
- The visuals are newly created motion illustrations, with camera motion, environmental effects and scene transitions tied to audio playback. They are artistic interpretations, not full character-lip-synced animation or historical recordings.

## Extend the collection
1. Select a complete, coherent passage and confirm permission for the translation and narration.
2. Verify verse text and timestamps against its audio (no invented Scripture words); trim the precise clip and confirm beginning/end, duration and absence of clipping.
3. Create coherent, original illustrations for the passage's important beats, with historically thoughtful details, no graphic/explicit visuals or sensationalization. Note intense or mature subjects honestly. Do not claim an official movie rating. If a future passage needs sensitive imagery, use non-graphic symbolism and caregiver notes; never change Scripture silently.
4. Add an episode record to episodes.js: id, title, passage reference, section, description and rating, book/chapter, duration, audio/source, timing source, external ERV reading link, sequential scenes with timestamps and imagery, complete verse cues. Caption and scene changes are derived from the media clock, not independent timers.
5. Test actual audio, seeking, captions, play/pause, replay and completion, stored per-episode positions, deep links, filters, small screens and desktop, reduced motion, and error handling before publishing.
6. Publish via GitHub Pages. This release lives in the studio repository's dedicated word-in-motion directory; maintain stable direct links if moved to its own repository later. Update the educational app portfolio, not the gaming hub.

## Run
Serve this directory as static files (for example, python3 -m http.server 8000). No backend or paid API. Playback progress and preferences are stored locally in word-in-motion-v1.
