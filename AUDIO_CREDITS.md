# Audio Credits

APEX GARAGE plays **vehicle-specific** engine and exhaust recordings only. Each recording comes from Wikimedia Commons under **Creative Commons Attribution 3.0** (`https://creativecommons.org/licenses/by/3.0/`), which permits commercial reuse with attribution and without a NonCommercial restriction. No recording is ever assigned to a different car and no engine audio is synthesised, pitch-shifted or simulated.

- **6 of 9 cars** have a licensed recording (36 cue excerpts).
- **3 of 9 cars** have no qualifying recording and display **“Authentic recording currently unavailable.”** on every audio surface.
- A well-known CC0 recording of a 2018 Maserati GranTurismo (Freesound sound **585215** by `myeclecticself`) was located during research and **deliberately not assigned** to any car, because it is a Maserati recording and APEX GARAGE does not list a Maserati.
- Other Freesound CC0 candidates (e.g. 564373, a Lamborghini Huracán EVO Spyder; 112075 / 112076, a Murciélago LP670-4 SV) were also judged non-matching for the listed vehicles and not used.

All sources were accessed and licences verified on **16 December 2026**. The same data is exposed live by `GET /api/cars/:id/audio` and shown on every audio console and on `/credits`.

---

## Cue model

Every available recording is presented as six labelled cue excerpts:

| Cue id | Button label | Description |
| --- | --- | --- |
| `start` | **Start engine** | Start-up excerpt |
| `idle` | **Idle** | Low-load idle excerpt |
| `rev` | **Rev engine** | Stationary rev excerpt |
| `acceleration` | **Acceleration** | On-load acceleration excerpt |
| `exhaust` | **Exhaust** | Exhaust / overrun excerpt |
| `racing` | **Racing sound** | Sustained high-rpm excerpt |

**Edits made by APEX GARAGE (disclosed in the UI):** from one continuous source recording, six short excerpts were trimmed exactly to their source windows (`sourceStart`–`sourceEnd`), faded in/out, loudness-normalised with ffmpeg `loudnorm` to **−16 LUFS**, and encoded as **MP3 112 kbps, stereo, 44.1 kHz** in `client/public/audio/<carId>/<cue>.mp3`. A 72-point peak envelope is computed per cue for the waveform display. No pitch correction, looping, layering, synthesis or engine simulation is applied. Cues are approximate slices of one continuous recording, not isolated studio samples — stated in the console notice.

---

## Available recordings

### Ferrari 458 Italia — *aftermarket exhaust disclosed*

> “Ferrari 458 Italia with Valvetronic exhaust - engine and exhaust sound” by FiExhaust (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.

| | |
| --- | --- |
| Performer / recordist | FiExhaust (YouTube) |
| Source | Wikimedia Commons — [File page](https://commons.wikimedia.org/wiki/File:Ferrari_458_Italia_with_Valvetronic_exhaust_-_engine_and_exhaust_sound_(YouTube_Wp-jyaRhL4E).opus) |
| Original upload | <https://www.youtube.com/watch?v=Wp-jyaRhL4E> |
| Source file | `Ferrari_458_Italia_with_Valvetronic_exhaust_-_engine_and_exhaust_sound_(YouTube_Wp-jyaRhL4E).opus` |
| Source duration | 120 s |
| Licence | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> |
| Local cues | `/audio/ferrari-458-italia/{start,idle,rev,acceleration,exhaust,racing}.mp3` |
| Excerpt windows (s) | start 0.8–6.3 · idle 32.5–39.5 · rev 14–20.5 · acceleration 49.5–57.5 · exhaust 59.5–67.5 · racing 89–97.5 |
| Cue lengths (s) | 5.5 · 7 · 6.5 · 8 · 8 · 8.5 |
| Modification note | Recorded on a 458 Italia fitted with an aftermarket FiExhaust Valvetronic exhaust. Six short excerpts were trimmed, faded and loudness-normalised (−16 LUFS); no pitch correction, synthesis or engine simulation was applied. |

### Lamborghini Aventador LP 700-4

> “Lamborghini Aventador - engine and exhaust sound” by Super Cars for you (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.

| | |
| --- | --- |
| Performer / recordist | Super Cars for you (YouTube) |
| Source | Wikimedia Commons — [File page](https://commons.wikimedia.org/wiki/File:Lamborghini_Aventador_-_engine_and_exhaust_sound_(YouTube_oMKxhIcSmZs).opus) |
| Original upload | <https://www.youtube.com/watch?v=oMKxhIcSmZs> |
| Source file | `Lamborghini_Aventador_-_engine_and_exhaust_sound_(YouTube_oMKxhIcSmZs).opus` |
| Source duration | 600 s |
| Licence | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> |
| Local cues | `/audio/lamborghini-aventador/{start,idle,rev,acceleration,exhaust,racing}.mp3` |
| Excerpt windows (s) | start 0–6 · idle 146–154 · rev 326–334 · acceleration 431–440 · exhaust 203–211 · racing 337–347 |
| Cue lengths (s) | 6 · 8 · 8 · 9 · 8 · 10 |
| Modification note | Vehicle-specific Aventador recording (start-up, revving, acceleration). Six short excerpts were trimmed, faded and loudness-normalised (−16 LUFS); no pitch correction, synthesis or engine simulation was applied. |

### Lamborghini Temerario — *aftermarket exhaust disclosed*

> “Lamborghini Temerario - engine and exhaust sound” by NOVITEC (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.

| | |
| --- | --- |
| Performer / recordist | NOVITEC (YouTube) |
| Source | Wikimedia Commons — [File page](https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_-_engine_and_exhaust_sound_(YouTube_qfVsWkJnOJg).opus) |
| Original upload | <https://www.youtube.com/watch?v=qfVsWkJnOJg> |
| Source file | `Lamborghini_Temerario_-_engine_and_exhaust_sound_(YouTube_qfVsWkJnOJg).opus` |
| Source duration | 301.8 s |
| Licence | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> |
| Local cues | `/audio/lamborghini-temerario/{start,idle,rev,acceleration,exhaust,racing}.mp3` |
| Excerpt windows (s) | start 14–21.5 · idle 77.5–86 · rev 37.5–45.5 · acceleration 113–123.5 · exhaust 195–203.5 · racing 205.5–217 |
| Cue lengths (s) | 7.5 · 8.5 · 8 · 10.5 · 8.5 · 11.5 |
| Modification note | Recorded on a Lamborghini Temerario equipped with NOVITEC sport catalysts and exhaust system, as stated in the source video title. Six short excerpts were trimmed, faded and loudness-normalised (−16 LUFS); no pitch correction or synthesis was applied. |

### McLaren 570S Coupé — *aftermarket exhaust disclosed*

> “McLaren 570S - engine and exhaust sound” by FiExhaust (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.

| | |
| --- | --- |
| Performer / recordist | FiExhaust (YouTube) |
| Source | Wikimedia Commons — [File page](https://commons.wikimedia.org/wiki/File:McLaren_570S_-_engine_and_exhaust_sound_(YouTube_OZhcN7hCVtw).opus) |
| Original upload | <https://www.youtube.com/watch?v=OZhcN7hCVtw> |
| Source file | `McLaren_570S_-_engine_and_exhaust_sound_(YouTube_OZhcN7hCVtw).opus` |
| Source duration | 49 s |
| Licence | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> |
| Local cues | `/audio/mclaren-570s/{start,idle,rev,acceleration,exhaust,racing}.mp3` |
| Excerpt windows (s) | start 0–5.5 · idle 35.8–41.8 · rev 10–15.5 · acceleration 24–32 · exhaust 32–39 · racing 15.5–24 |
| Cue lengths (s) | 5.5 · 6 · 5.5 · 8 · 7 · 8.5 |
| Modification note | Recorded on a McLaren 570S with a full catless FiExhaust system and tuning, as stated in the source video title. Six short excerpts were trimmed, faded and loudness-normalised (−16 LUFS); no pitch correction, synthesis or engine simulation was applied. |

### BMW M4 Competition (G82)

> “BMW M4 Competition - engine and exhaust sound” by LA VLOGS (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.

| | |
| --- | --- |
| Performer / recordist | LA VLOGS (YouTube) |
| Source | Wikimedia Commons — [File page](https://commons.wikimedia.org/wiki/File:BMW_M4_Competition_-_engine_and_exhaust_sound_(YouTube_cURoZmhp53c).opus) |
| Original upload | <https://www.youtube.com/watch?v=cURoZmhp53c> |
| Source file | `BMW_M4_Competition_-_engine_and_exhaust_sound_(YouTube_cURoZmhp53c).opus` |
| Source duration | 43 s |
| Licence | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> |
| Local cues | `/audio/bmw-m4-competition/{start,idle,rev,acceleration,exhaust,racing}.mp3` |
| Excerpt windows (s) | start 0–6 · idle 2.2–8 · rev 8.5–14.5 · acceleration 15–23 · exhaust 25–32 · racing 33–41.5 |
| Cue lengths (s) | 6 · 5.8 · 6 · 8 · 7 · 8.5 |
| Modification note | Vehicle-specific M4 Competition recording. Six short excerpts were trimmed, faded and loudness-normalised (−16 LUFS); no pitch correction, synthesis or engine simulation was applied. |

### BMW M3 Competition (G80, 2025) — *aftermarket exhaust disclosed*

> “BMW M3 (G80) Competition with Fi Exhaust - engine and exhaust sound” by FiExhaust (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.

| | |
| --- | --- |
| Performer / recordist | FiExhaust (YouTube) |
| Source | Wikimedia Commons — [File page](https://commons.wikimedia.org/wiki/File:BMW_M3_(G80)_Competition_with_Fi_Exhaust_-_engine_and_exhaust_sound_(YouTube_qv_a5bJeFPg).opus) |
| Original upload | <https://www.youtube.com/watch?v=qv_a5bJeFPg> |
| Source file | `BMW_M3_(G80)_Competition_with_Fi_Exhaust_-_engine_and_exhaust_sound_(YouTube_qv_a5bJeFPg).opus` |
| Source duration | 80.7 s |
| Licence | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> |
| Local cues | `/audio/bmw-m3-g80/{start,idle,rev,acceleration,exhaust,racing}.mp3` |
| Excerpt windows (s) | start 0–6 · idle 6.5–13 · rev 23.5–31 · acceleration 37–45 · exhaust 53.5–61.5 · racing 62.5–74 |
| Cue lengths (s) | 6 · 6.5 · 7.5 · 8 · 8 · 11.5 |
| Modification note | Recorded on a BMW M3 (G80) Competition with a FiExhaust cat-back system, as stated in the source video title. Six short excerpts were trimmed, faded and loudness-normalised (−16 LUFS); no pitch correction, synthesis or engine simulation was applied. |

**Disclosure.** Four source videos feature aftermarket exhaust hardware (FiExhaust Valvetronic on the 458 Italia, NOVITEC sport catalysts and exhaust on the Temerario, catless FiExhaust on the 570S, FiExhaust cat-back on the M3 G80). The sound therefore reflects the modified car in the recording, not necessarily a factory-standard example; this is stated in the attribution/modification note shown on every console and on the Credits page.

---

## Unavailable recordings

For these vehicles no recording met every criterion (exact model, commercial-use licence with attribution, traceable source) as of 16 December 2026. They are shown as unavailable rather than borrowing another car's sound or synthesising one.

| Vehicle | Message shown | Recorded reason | Cue state |
| --- | --- | --- | --- |
| Ferrari SF90 XX Stradale | “Authentic recording currently unavailable.” | No vehicle-specific SF90 XX Stradale recording with a verified, commercially compatible license was located as of 2026-12-16. | Six cues listed, all disabled (`available: false`, `file: null`) |
| Ferrari 12Cilindri | “Authentic recording currently unavailable.” | No vehicle-specific 12Cilindri recording with a verified, commercially compatible license was located as of 2026-12-16. | Six cues listed, all disabled |
| McLaren Artura | “Authentic recording currently unavailable.” | No vehicle-specific Artura recording with a verified, commercially compatible license was located as of 2026-12-16. | Six cues listed, all disabled |

The API returns `available: false`, the `unavailableMessage`, a `reason` and six disabled cue descriptors for each of these cars. Adding a recording later requires only a new source entry in `scripts/data/audio.mjs`, rendering the cue files, and `npm run data:build`.

---

## Audio policy

1. **Vehicle-specific only.** The recording must be of the exact model listed (generation/trim where identifiable). A recording of a different car is never relabelled.
2. **Licence.** CC0 or CC BY (3.0 / 4.0) permitted; CC BY-NC is rejected. Attribution and licence URL are stored with the recording and displayed in the console.
3. **Traceability.** Source page, original upload URL, performer and source file are recorded. Where a source video is from YouTube and mirrored on Wikimedia Commons under CC BY, the Commons file page is the canonical licence evidence.
4. **Disclosure.** Edits (excerpting, fades, loudness normalisation) and any aftermarket hardware in the source recording are disclosed wherever the audio plays.
5. **User gesture.** Audio never autoplays. Playback begins only when the visitor presses a cue; the console offers Start engine, Idle, Rev engine, Acceleration, Exhaust and Racing sound, plus Stop, volume, mute, seek and elapsed/total time.
6. **Optional Freesound search.** `GET /api/audio/search` is a server-side proxy for finding candidate recordings only. A Freesound result is never added to the archive automatically and NonCommercial licences are flagged (`commercialUse: false`).
