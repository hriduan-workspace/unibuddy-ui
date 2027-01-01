# UniBuddy image animation / GIF audit (2026-12-27)

Rule: CSS animation preferred over GIF everywhere. GIFs are heavy, cannot pause for reduced-motion users, and loop forever. No existing UniBuddy image is recommended as a GIF.

Better with subtle CSS animation (integrated):
- Notifications bell: gentle sway. Saved/Search empty states: slow float. Upload success: one-time pop-in. Welcome campus gate: very slow zoom. Help desk, event RSVP, creator studio: slow float.
- Already animated and kept: floating Buddy pet (bob/blink/wave/sparkle), homepage events carousel (Ken Burns + fade), directory/pillar hover zoom.

Keep static (animation would distract or hurt reading):
- Home hero, library, course detail, alumni mentors, study video, Mid/Final folders: reading/decision pages.
- Find your space directory thumbnails: ten moving images at once is eye disturbance; hover zoom only.
- Platform/Buddy icons in header/footer/nav: identity marks stay still except floating Buddy.

All animations: slow (6-14s), small movement, fully disabled under prefers-reduced-motion.
