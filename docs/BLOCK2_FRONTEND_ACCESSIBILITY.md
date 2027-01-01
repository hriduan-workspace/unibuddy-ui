# Uni108 Block 2 frontend remaining 6 percent

Audit evidence 2026-12-29: Playwright probe 390 and 1440, light and dark, routes home academic courses universities faculties library ai community. Overflow zero everywhere. Faults found and fixed:

- Carousel dots were 5x5 px on phone and 6x6 px desktop. Hit area now 28x28 px desktop and 26x26 px phone with the same small visual pill.
- Carousel buttons 34 px phone and 38 px desktop, now 40 px phone and 44 px desktop. Slide link minimum height 44 px.
- Mobile slide body text was 0.65 to 0.68 rem. Now 0.78 to 0.80 rem, title about 1 rem, scope label 0.65 rem, frame height raised so copy does not clip. Desktop composition kept.
- Dots used role tablist without tabs. Now role group. Inactive dots no longer carry aria-current false.
- Auto advance announced every slide through aria-live. Only manual navigation announces now.
- Hover or focus pause flipped the pause button to Play even though the user had not paused. Hover and focus now suspend silently; the button label and aria-pressed reflect only the user pause choice. Home and End keys added.
- Academic catalogue hierarchy container was one large aria-live region, so screen readers could be flooded when it rendered. Live region removed, labelled region kept.
- Faculties search input was 28 px tall. Now 48 px with 16 px text, which also stops iOS focus zoom.

Preserved: header and dock sequence Home UniStudio UniChat UniVerse Buddy UniScholar UniDrive Courses, Pulse Sparks Waves Signals, catalogue counts 14 75 213 396 5,844 276, robots, sitemap 25, legal pages, backend flags off.

Still owed: checker retest uni107 and uni108, founder real-phone visual acceptance, keyboard contrast and screen-reader evidence on a real device. NO-GO unchanged, backend disabled, 35 isolation cases NOT TESTED.
