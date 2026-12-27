# Preeti & Vandan: Our Wedding Story

A scroll-driven wedding invitation. No build step, no server, no paid service.

## Put it online with GitHub Pages (free)

1. Sign in at github.com and create a new **public** repository named `preeti-vandan`.
2. Unzip this package. On the repository page choose **Add file > Upload files**, then drag in everything *inside* the `preeti-vandan` folder of this ZIP. Leave out this README, the reports and `extras/` (`index.html` must end up at the top level of the repository). Commit.
3. Open **Settings > Pages**. Under *Build and deployment* pick **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/preeti-vandan/`.
5. **For the WhatsApp preview picture:** open `index.html` on GitHub, press the pencil, and replace `YOUR-USERNAME` with your GitHub username (3 places near the top). Commit. (Search for `YOUR-USERNAME`; all three are in the first 25 lines.) Do this *before* sharing the link, because WhatsApp remembers the first preview it sees.

A public repository means anyone with the address can see the site, including the phone numbers, family names and home location.

## Look at it on your own computer

Run `python -m http.server` inside the `preeti-vandan` folder, then open http://localhost:8000.

## Change something

| What | Where |
|---|---|
| Family names | `index.html`, look for `EDIT: family names` |
| Date, time or venue text | `index.html`, inside that ceremony's `<section>` |
| Google Calendar links | the `calendar.google.com` link in the same section |
| Calendar file with all five events | `calendar/preeti-vandan-wedding.ics` (times are in UTC: India time minus 5:30) |
| Directions | the `maps.google.com/?cid=` links, and the matching QR pictures `img/way-*.webp` and `img/way-*-card.webp` in the last scene |
| Search engines | the site asks not to be listed (`noindex` in `index.html`), because it shows phone numbers and a home map. Delete that line if you want it found on Google |
| Opening page logo | the wall shows your newer logo. For the page exactly as first painted, copy `extras/1-art.webp` over `img/1-art.webp` |
| Music | replace `audio/wedding-theme.mp3`, keeping the file name |
| Pace of the film | `IN` and `STEP` in `js/film.js` |

The dates, times and venues guests read are painted into the artwork and are not repeated as text. If one changes, `img/N-art.webp`, `img/N-panel.webp` and `img/N-blank.webp` all need new versions, as do the calendar link, the `.ics` file and the picture's `alt` text.

End times in the calendar entries are estimates, because the invitation gives only start times.

## Folders

    index.html    css/    js/    img/    audio/    fonts/    calendar/

In `img/`, `N-art.webp` is the complete approved painting for scene N. `N-back`, `N-couple`, `N-panel` and `N-blank` are cut from that same painting and move only while a scene is arriving; every scene comes to rest on the complete painting.

## Credits and licences

- Paintings and logo: Preeti & Vandan. On the opening page the newer logo has replaced the one first painted there.
- QR codes: they hold Google Maps links directly, so they have no expiry and need no QR service.
- Music: an original synthesised santoor, flute and tanpura piece composed for this site. Free for you to use here.
- GSAP and ScrollTrigger: GSAP Standard "no charge" licence, https://gsap.com/standard-license
- Playball, Tiro: SIL Open Font License.
