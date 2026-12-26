<!-- SONORA README | crafted for a clear, visual GitHub project overview -->

<div align="center">

# ◈ SONORA

### Your sound. Your space. Your rhythm.

**A crystal-glass music experience with a real audio engine, expressive playlists, and a beautifully focused listening interface.**

<p>
  <a href="https://github.com/Muhammad-Abdullah123/Sonora-playlist-"><img src="https://img.shields.io/badge/Project-SONORA-39FF14?style=for-the-badge&labelColor=07100B" alt="SONORA project" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=07100B" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-Powered-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

<p>
  <a href="#-experience-sonora">Explore features</a> ·
  <a href="#-get-started">Get started</a> ·
  <a href="#-project-architecture">Architecture</a> ·
  <a href="#-keyboard-controls">Keyboard controls</a>
</p>

</div>

---

## ✦ The experience

SONORA is a modern browser-based music player designed around one simple idea: listening should feel immersive, personal, and effortless.

Move between curated moods, build your own playlists, import audio from your device, tune the sound with a live equalizer, and keep playback under control from a persistent mini-player. The interface pairs a dark crystal-glass visual system with a locally generated audio catalogue and browser-native playback.

> **Designed to feel like a listening space — not just another playlist page.**

## ◈ Experience SONORA

| Discover | Personalize | Control |
|:---:|:---:|:---:|
| Browse mood-led collections and search the catalogue. | Like tracks, create playlists, and revisit listening history. | Shape playback with queue, shuffle, repeat, volume, and EQ. |

### What you can do

<details open>
<summary><strong>♫ Playback & listening controls</strong></summary>

- Play, pause, skip forward, and return to the previous track.
- Scrub through a track with the interactive progress timeline.
- Control volume and mute without leaving the player.
- Use shuffle and repeat modes: off, repeat all, or repeat one.
- Open the queue or expand into the fullscreen player.
- Keep playback accessible through the persistent mini-player.

</details>

<details>
<summary><strong>▦ Playlists, discovery & library</strong></summary>

- Explore five built-in collections: **Chill Vibes**, **Electronic Energy**, **Lo-Fi Sessions**, **Focus Mode**, and **Acoustic Collection**.
- Create, populate, and delete custom playlists.
- Search by track, artist, album, or category.
- Sort the library by title, artist, or duration.
- Save favorite tracks and browse recently played music.

</details>

<details>
<summary><strong>◉ Audio engine & sound shaping</strong></summary>

- Native `HTMLAudioElement` playback.
- Web Audio API processing with a three-band bass, mid, and treble equalizer.
- Frequency analysis for live visualizer effects.
- Built-in tracks generated locally as stereo WAV audio.
- Import supported audio files from your device: `.mp3`, `.wav`, `.ogg`, and `.m4a`.

</details>

<details>
<summary><strong>⌁ Personal preferences</strong></summary>

SONORA stores supported preferences in browser `localStorage), including favorites, custom playlists, listening history, volume, mute, shuffle, repeat mode, equalizer settings, and the last played track.

Local audio imports are temporary browser object URLs. They are not uploaded to a server and must be imported again after a page refresh.

</details>

## ✧ Built with

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=flat-square&logo=tailwindcss&logoColor=07100B" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Web_Audio_API-1B1B1B?style=flat-square&logo=webaudio&logoColor=39FF14" alt="Web Audio API" />
</p>

| Technology | Role |
|---|---|
| React 19 | Component-driven interface and application state |
| TypeScript | Typed application models and safer development |
| Vite | Development server and production bundling |
| Tailwind CSS | Responsive styling and visual system |
| HTML5 Audio | Browser-native audio playback |
| Web Audio API | Equalizer filters and frequency analysis |
| LocalStorage | Persistence for supported user preferences |
| Node.js test runner + tsx | Automated music-logic tests |

## ⌘ How it works

The interface, playback engine, and pure music utilities are separated so each part has a focused responsibility.

```mermaid
flowchart TD
    A["SONORA React Interface"] --> B["Application State"]
    B --> C["Library & Playlist Logic"]
    B --> D["Playback Controls"]
    C --> E["Track Catalogue"]
    C --> F["LocalStorage"]
    D --> G["Audio Engine"]
    G --> H["HTMLAudioElement"]
    G --> I["Web Audio API"]
    I --> J["3-Band EQ"]
    I --> K["Frequency Analyser"]
    L["Imported Local Audio"] --> G
```

## ⌁ Project architecture

```text
src/
├── audio/
│   ├── audioPlayer.ts          # HTML5 Audio, EQ filters & analyser
│   └── synthEngine.ts          # Local stereo WAV generation
├── components/
│   ├── AlbumArtwork.tsx        # Generative album artwork
│   ├── BottomMiniBar.tsx       # Persistent mini-player
│   ├── CrystalPlayerHero.tsx   # Main listening experience
│   ├── EqualizerPanel.tsx      # Sound controls
│   ├── FullscreenPlayer.tsx    # Expanded player
│   ├── PlaylistGrid.tsx        # Playlist discovery
│   ├── PlaylistModal.tsx       # Custom playlist creation
│   ├── QueuePanel.tsx          # Up-next queue
│   ├── Sidebar.tsx             # Main navigation
│   └── TrackList.tsx           # Track browsing and actions
├── data/
│   └── catalog.ts              # Built-in music catalogue
├── types/
│   └── music.ts                # Shared TypeScript models
├── utils/
│   ├── musicLogic.ts            # Filtering, sorting & queue helpers
│   ├── musicLogic.test.ts       # Music-logic tests
│   └── storage.ts               # Local preference persistence
├── App.tsx
└── index.css
```

## 🚀 Get started

### Prerequisites

- **Node.js:** 20.19.0 or newer
- **npm:** included with Node.js
- A modern browser with HTML5 Audio and Web Audio API support

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Muhammad-Abdullah123/Sonora-playlist-.git
cd Sonora-playlist-
npm install
```

### Run locally

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

## ⚡ Available commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Runs the music-logic test suite |
| `npm run lint` | Runs the TypeScript no-emit check |
| `npm run clean` | Removes generated build output and the optional server file |

### Before you commit

Run the quality checks:

```bash
npm test
npm run lint
npm run build
```

## ⌨ Keyboard controls

| Key | Action |
|---|---|
| `Space` | Play / pause |
| `←` | Seek backward 5 seconds |
| `→` | Seek forward 5 seconds |
| `M` | Mute / unmute |
| `Esc` | Close an open dialog or fullscreen player |

Keyboard shortcuts are ignored while typing in form fields or interacting with focused controls.

## ◌ Audio & browser notes

- Built-in tracks are generated locally as WAV audio; they are not commercial recordings.
- Imported audio is processed in the browser. Supported formats depend on browser and operating-system decoding support.
- Imported files use temporary object URLs. They are not uploaded or persisted as audio files; re-import them after refreshing the page.
- Some browsers require a user gesture before audio playback can begin. If playback does not start automatically, press **Play**.
- SONORA is intended for current versions of Chrome, Edge, Firefox, and Safari.

## 🧭 Development notes

1. Keep UI components focused and reusable.
2. Keep music and queue transformations in `src/utils/musicLogic.ts`.
3. Add or update tests in `src/utils/musicLogic.test.ts` when changing music logic.
4. Preserve the separation between UI state and the audio engine.
5. Run tests, type checks, and a production build before opening a pull request.

## 🤝 Contributing

Contributions and thoughtful feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make a focused change.
4. Run the quality checks listed above.
5. Open a pull request with a clear description and test notes.

For bugs or feature ideas, [open an issue](https://github.com/Muhammad-Abdullah123/Sonora-playlist-/issues).

## 📄 License

No license file is currently included in this repository. Until a license is added, reuse and redistribution are not automatically permitted.

---

<div align="center">

### Made to make every session sound a little better.

**SONORA · A modern music player experience**

<a href="https://github.com/Muhammad-Abdullah123/Sonora-playlist-">View repository</a>

</div>
