# QA report, 27 December 2026

Tested in real Chromium (the engine behind Chrome) with phone emulation, served from a `/preeti-vandan/` subfolder as GitHub Pages does. No physical phone was used.

## Passed
| Check | Result |
|---|---|
| 360x800, 390x844, 430x932, 768x1024, 1440x900, all nine scenes | No sideways scroll, cropped art, overlap, clipped text or button. Links are at least 44 px tall |
| Other window sizes from 320 to 1920 px wide | No text over the artwork |
| Scene order | 1 Entrance, 2 Blessings, 3 Families, 4 Ganesh Sthapna & Grahshanti, 5 Haldi, 6 Wedding, 7 Reception, 8 Thank You, 9 Directions |
| Touch swipes | One swipe moves one scene, forwards and back |
| Fast, random and backward scrolling | 20 revisits, each pixel-identical to the first visit |
| Opening doors | A guest can reverse halfway. The End key goes straight to the last scene |
| Resizing eight times | One scroll controller remains, no build-up |
| Layout shift | 0.0013 (under 0.1 is good) |
| Music | Silent on load, fades in and out, keeps playing while scrolling, stays off once stopped, survives five rapid taps |
| Calendar file | Downloads, with five events |
| India time conversion | All five correct: 8:00 AM, 1:00 PM, 3:00 PM on 10 Feb; 6:00 PM on 11 Feb; 7:00 PM on 12 Feb |
| Names, dates, venues, parents, phone numbers | Match the approved list, in the art and in the links |
| QR codes | All three read correctly from page screenshots at all five sizes |
| Map destinations | Each opened in Google Maps earlier today: Shreedhar Villa Bungalows; Star of the South Hall Banquet, Chandra Baug Lawn, Laxmivilas Palace; Satyanarayan Lawns |
| Reduced motion, and JavaScript switched off | All nine sections readable |
| Files | None missing, none unused, all paths relative. JavaScript syntax check clean |
| Browser console | No errors or warnings |
| Hidden photo data | None in the images |

## Artwork
Pages 2 to 8 match the supplied files in size and picture, apart from normal web compression. A thin blank white edge was trimmed from pages 6 and 7. Page 1 carries the newer logo on the wall, as requested on 27 December. The first version is in `extras/`.

## Failed
None outstanding.

## Not verified
- Physical Android phones and iPhones, and WhatsApp's own browser.
- Safari, Firefox and Samsung Internet. The iPhone music fix was tested only by imitating the iPhone's volume behaviour.
- How the music sounds.
- Calls and WhatsApp chats actually connecting. The numbers in the links are correct.
- Google Calendar's own page opening with the details filled in. The link contents were checked.
- The live GitHub Pages address and the WhatsApp preview picture, which need your username first.

## Known limits
- The smallest painted lines, such as the paragraph on page 8, are about 10 to 11 px tall on a 390 px phone. They are part of the artwork.
- Calendar end times are estimates, because the invitation gives only start times.
