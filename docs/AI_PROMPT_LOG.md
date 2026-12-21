# AI use log • UIU Express

20 December 2026, Dhaka. ChatGPT / Codex generated the baseline. The conversation used an earlier AI-written Claude brief as a specification. The implementation was produced here. No Claude execution or human commits are claimed.

## Implementation request (verbatim)

> Bro, can you build the complete UIU Express frontend yourself based on this master prompt? Give me a working preview and the full source code in a downloadable ZIP so we can present it and upload it to GitHub. take images from googlr through live pricing and informatoion of these canteens

## Design revision (verbatim)

> I would prefer don't use the color pink. Instead of that, use the color of UIU orange color. Okay, you can use that type of color.

## Earlier planning context

Earlier prompts included “WRITE A CLUADE PROMPT” and the assignment requesting a frontend-only presentation, AI disclosure, GitHub history and five stakeholders. The earlier assistant-written master brief is summarized here. It proposed a campus marketplace with five outlets, student kitchens, runners, wallet, pickup tickets, simulated chat, PDFs, role switching, local data, team modules and viva preparation. That brief was a design input. This file records the direct build prompts and is not a transcript of every planning conversation.

## Decisions and evidence

- AI selected React JavaScript with Context and localStorage, state-based navigation and native charts to keep the app easy to trace. The original suggested stack included TypeScript and Zustand. The instructor permits any stack.
- AI searched for outlet details and meal photos. See SOURCES.md and PHOTOS.md. Menu items and prices are examples. No authenticated UIU pricing feed was found.
- AI generated the hero artwork and recolored it after the design revision. The rider, box and scooter use orange against a pale apricot background.
- AI created application source in src, tests in tests/orders.mjs and scripts for a Vite build and offline copy. The delivery rehearsal checked UE-042, the student balance, runner reward and admin PDF download. Further automated checks are listed in tests/orders.mjs.

## Team follow-up

For each subsequent prompt append its date, AI tool, author, exact text, generated output summary, affected paths, human corrections, test evidence, actual commit hash and what the contributor learned. Add earlier external Lovable or Claude sessions if used. Individual learning and human edits remain for each team member to document.

## Campus map revision • ChatGPT / Codex

> Yes bro, add the interactive UIU campus map with animated runner movement. Research the actual UIU campus layout and make the delivery tracking realistic. Give me the updated live preview and source code ZIP.

AI reviewed UIU facilities pages, drew an interactive diagram, implemented a shortest-time route graph and connected the runner marker to the order history. See campus.js, CampusMap.jsx, Tracking.jsx and campus.css. Browser checks covered destination selection, animated route playback, pause and resume. Automated tests cover eight starting zones by eight destinations, plus classroom suffixes. Human contributions remain to be recorded by the team.

## Campus motion update • user prompt excerpts

> use this architehture instead of this one,,, make dark and light mode as well and also give some interactivity such as trees and birds moving also the student running with scooty...make the UI design more interacvtive also the background..
>
> at the last you can add something like that in the 2nd image while attaching uiu id card, uploaded the id card design as well in the 3rd image...make ui more interactive, also add some animations....
>
> I would avoid installing five different animation libraries. Use one primary engine and add specialized tools only when necessary.

The brief also requested editorial photography, animated tracking and subtle interactions inspired by food delivery platforms. ChatGPT generated three illustrated layers from the visual direction. The campus follows the building photo, the helmeted rider travels independently, and the student group wears stylized navy and orange lanyards with fictitious badges. The original ID photo and identifying details are excluded. Codex integrated Motion for React, CSS keyframes, theme persistence, pause and reduced motion. Browser checks covered phone, tablet and desktop layouts, theme changes and the pause control.

## Cinematic opening • user request

> Based on that, I think the first view we have prepared, that feels too much, too much baggy ones. Too much feels faded. It too much feels fake. Instead of that, make some thing type of movie type. Okay? So generate it with Higgs Field AI, and based on that prepare it, and give me the live preview once again.

ChatGPT image generation created three 2.5:1 stills with the UIU facade, rider, food and student subjects. The first uses an earlier campus illustration as an architecture reference. The other two use the rider image for color continuity. The scenes are illustrative. Codex built the React sequence with CSS camera movement, pause, direct selection and reduced motion. The delivery and search controls stay in place across scenes. The first pass used only stills. The final build adds public/ride.mp4 as the first scene. Higgsfield quoted 35 credits for five seconds of generative video. The balance was zero. We instead used the connected Higgsfield media workspace and OpenCV with FFmpeg to composite eight seconds of camera travel, moving pavement, sunlight, shadows and droplets from the first still. No generative video job was submitted. The rider is part of the photograph. The React video element follows scene selection, pause and viewport visibility. The offline packager embeds the H.264 file as a data URI.

## Student community banner

> should i change this as well and make a realistic one while attaching the real id image in the neck, render the id cards from the 2nd image and put it in everyone's neck and generate it in the website ui with best design....understand it's concept, check best one and based on that use it....

ChatGPT generated a photorealistic group of seven fictional university students in three passes. The source screenshot informed the group composition. The ID reference informed the woven lanyard, silver clip, clear holder and orange stripe. The second pass corrected the building and portraits. The third added small UIU headings and placeholder lines. The final graphic is a promotional illustration. No original cardholder photo, signature, ID number or contact details were included in the project.

Codex changed Community in src/Experience.jsx and src/experience.css to keep all seven badges visible with the sign-up buttons above the picture. Browser checks covered mobile sizing and both application dialogs.

## Animated group selfie

> Bro, can you animate this student group as well? Like they're taking a selfie, smiling, blinking and their ID cards are moving naturally with the wind. Make it cinematic and give me the updated live preview. like they are talking as well

The previously generated fictional group is the source. Local rendering used MediaPipe Face Mesh for landmarks and the LivePortrait model (FasterLivePortrait ONNX weights) for expression poses. The composition uses per-person blink cues, jaw movement estimated from speech energy, head poses and a simulated camera shutter. The cards swing from seven individual spring-damped pivots. Bangla text-to-speech provides the two voices, with different pitch and timing. The shutter and field ambience were synthesized. All audio and visual assets play from the included MP4. The site sends no faces, voices or student credentials to any generation service at runtime.

Creative choices for the nine-second sequence:
- Student on the left asks “এই, সবাই ফ্রেমে আছিস তো?”
- Student in the center answers “আছি! তুই আগে হাস!”
- The first student counts “এক, দুই, তিন!” before the shutter clicks.

The dialogue is fictional. The animation approximates conversation from a single source image. Mouth poses follow the soundtrack and may not match each syllable exactly.

## Silent conversation revision

> Bro, the voices feel too robotic. don't need any sund.. just students talking and laughing together, improve the lip sync and facial expressions, and give me the updated live preview.

This version replaces the earlier voiced clip. The group is fictional. The render uses new LivePortrait eye and mouth poses, three individually timed speaking turns and two waves of laughter. Mouth openings follow a hand-timed sequence of closures and vowel shapes. The silent conversation does not have a word-for-word transcript. The students react with staggered blinks, changes of expression and small movements of their heads and shoulders. Their badges swing independently. The final nine-second loop was encoded at 30 frames per second without a soundtrack. The frontend uses a single pause and play button. The project includes the finished clip for local presentation. The offline animation tools and model weights are separate from the React app.

## Delivery tracker · 20 December 2026

Student request to ChatGPT, accompanied by a mobile food delivery design reference

> add a delivery tracker like this as well while connecting with google maps using their server, user needs to be i online to get live preview...check uber eats online ui as well, do live analysis...make this design for mobile as well so that mobile uders doesn't need any UI issues... DESIGN  COLOR AND THEME ARE OKAY AS PREVIOUS...

ChatGPT reviewed Uber Eats’ public order tracking guidance, the Google Maps URL reference and the UIU campus location. The design uses horizontal order selection, a map, four progress steps, an ETA and a contact card. It retains UIU Express orange and supports both themes. The guest demo allows a 23-second rehearsal without modifying student orders. The mobile review found that the navigation could cover part of the runner card. Moving the contact above the stop details and resizing the map made the contact easier to reach on compact screens.

Source changes cover src/main.jsx, src/Tracking.jsx, src/DeliveryTracker.jsx, src/DeliveryMap.jsx, src/delivery.js, src/delivery.css and tests/delivery.mjs. The browser check covered the Google map, changing runner coordinates, order switching and phone layouts down to 320 CSS pixels. The automated checks cover routes, pins, order eligibility and the distinction between estimated arrival and confirmation. See README.md for a reproducible demo. This is a frontend estimate. The app does not receive GPS telemetry from a runner.

## Final presentation changes · 21 December 2026 · ChatGPT / Codex

Student prompts, verbatim excerpts

> In the end, add this image as well with the UI UID card I have given it to you, okay? So add this one. This one looks much great. No animations at the last, like people are talking or something like that.

> And give me the basically express zip file, HTML and one MP4 video that is basically very much a good human-generated video that should make understand with talking, Bangla talking, and overall that should be much realistic. I have given you audio file before, so use that audio file, same to same use this voice to make this MP4 video overall, okay?

> So another one can be like that, some delivery man just giving and holding over to the person for YU Express, like on time, পোঁছাইছে.

> I would prefer remove the pause button or resume button. Just make it, like it's going running, auto. Okay? So remove that one.

Image editing preserved the illustrated seven-person composition and gave each character a fictional student badge on a navy and orange lanyard. AI-generated photography added a fourth sunset scene showing a courier handing a paper bag to a student. ChatGPT edited src/Experience.jsx, src/experience.css and offline.mjs. The old end video, playback controls and embedded copy were removed. The hero loops through four scenes. The campus planner retains its separate route replay controls.

The separate demo film uses the sample order from Khan’s Kitchen and a new Bangla script. The voice is synthetic, using the supplied documentary as a vocal reference. The actor did not record this specific walkthrough. The personal recording and ID card photos are excluded from the project. Demo prices, positions, messages and delivery times are illustrative.

Browser checks included both forms, a search, a demo cart total of ৳165, the tracker and chat. The final group and fourth hero scene were inspected at widths of 320, 390 and 570 pixels and on desktop. The fourth scene automatically cycled to the rider.

## Campus delivery and animated story, 21 December 2026

> এখানে খানস কিচেন, ওলিম্পিয়া, নেপচিউন, কিংবা তাওয়াস কিচেন, এগুলো অ্যাকচুয়ালি ভার্সিটির ভেতরের ক্যান্টিন যেখান থেকে খাবার অর্ডার দিলে কোনো ডেলিভারি চার্জ লাগবে না।
>
> একটু রিসার্চ করে আশেপাশেরগুলো, সেগুলো থেকে খাবার অর্ডার করলে একটা কিলোমিটার অনুযায়ী একটু ভাড়া লাগবে না । ঠিক আছে? সেটা রেস্টুরেন্টের জন্য একটু কম যাতে হয় আরকি আশেপাশের হিসেবে ।
>
> I need interactive videos যেখানে conversation হবে, কথা বলবে, কার্টুন টাইপের হইতে পারে । তুমি লাস্টে যে কার্টুনটা ইউজ করছ না, ওই কার্টুন টাইপের image দিয়ে তুমি ভিডিওটা render করো । ঠিক আছে? Make it interactive, 3D illustration, and with after effects and overall.

AI checked public restaurant listings, added a shared price calculation, migrated old demo data and added tests. The new rules supersede the earlier flat canteen fee. The film features two fictional students and an original Bangla conversation using two synthetic voices. One voice uses the supplied audio as a reference. The original audio is not redistributed here. A custom 3D renderer animated the students using audio timing, eye and brow movement, hand poses, a phone and a food bag. Compositing and encoding used Cairo, Pango and FFmpeg. The earlier version included an embedded film player. No customer review is presented as spoken testimony.

## Separate presentation and website, 21 December 2026

> give me the zip file without this option, remove this, give me the source zip file...

The screenshot identified the homepage film control. The presenter requested the revised film as a separate file with no song or lyrics. AI removed the film control, player, chapters, caption assets and offline film embedding, preserved the delivery calculator and silent rider banner, and rebuilt the standalone HTML. The reference recording and dialogue are excluded from the website package.
