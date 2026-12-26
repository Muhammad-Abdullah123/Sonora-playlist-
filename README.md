# SONORA — Interactive Music Player

<p align="center">
  <strong>A premium crystal-glass music experience built with React, TypeScript, and the Web Audio API.</strong>
</p>

<p align="center">
  <a href="https://github.com/Muhammad-Abdullah123/Sonora-playlist-">Repository</a> ·
  <a href="https://github.com/Muhammad-Abdullah123/Sonora-playlist-/issues">Report an issue</a>
</p>

SONORA is a dark crystal-glass music player inspired by modern streaming web apps. It features real HTML5 audio playback, curated and custom playlists, a live 3-band Web Audio equalizer, frequency visualizer, local audio file import, and persistent preferences via `localStorage`.

## Features

- **Crystal Glass Now Playing Hero**: Atmospheric blurred artwork backdrop, responsive album sleeve, live visualizer bars, interactive seek timeline, shuffle, repeat (`off` / `all` / `one`), volume/mute pill, equalizer, queue, and fullscreen mode.
- **Five Built-in Playlists + Custom Playlists**: Chill Vibes, Electronic Energy, Lo-Fi Sessions, Focus Mode, and Acoustic Collection—plus create, populate, and delete your own custom playlists.
- **Real Audio Engine**: Built on `HTMLAudioElement` paired with a Web Audio API `BiquadFilterNode` 3-band equalizer and `AnalyserNode`. Every included track is synthesized on demand into a real stereo WAV `Blob` so playback, seeking, volume, and autoplay work natively without external audio URL dependencies.
- **Import Local Audio**: Click **Import Audio** in the header to play your own `.mp3`, `.wav`, `.ogg`, or `.m4a` files right inside SONORA.
- **Search, Sorting & Favorites**: Filter by song, artist, album, or category; sort by title, artist, or duration; save liked songs and review listening history.
- **Persistence**: Favorites, custom playlists, listening history, volume, mute, shuffle, repeat mode, EQ settings, and last played track persist across reloads in `localStorage`.

## Keyboard Shortcuts

- `Space`: Play / Pause
- `Left Arrow` / `Right Arrow`: Seek backward / forward 5 seconds
- `M`: Mute / Unmute
- `Esc`: Close open dialogs or fullscreen player

## Project Structure

```
src/
├── audio/
│   ├── audioPlayer.ts     # HTML5 Audio + Web Audio EQ & Analyser engine
│   └── synthEngine.ts     # Stereo WAV music synthesizer for built-in tracks
├── components/
│   ├── AlbumArtwork.tsx   # Generative atmospheric album cover art
│   ├── BottomMiniBar.tsx  # Persistent mini playback bar
│   ├── CrystalPlayerHero.tsx
│   ├── EqualizerPanel.tsx
│   ├── FullscreenPlayer.tsx
│   ├── PlaylistGrid.tsx
│   ├── PlaylistModal.tsx
│   ├── QueuePanel.tsx
│   ├── Sidebar.tsx
│   └── TrackList.tsx
├── data/
│   └── catalog.ts         # 45 tracks (9 per playlist, 1:30–1:52 each)
├── types/
│   └── music.ts
├── utils/
│   ├── musicLogic.ts      # Pure filtering, sorting, queue & playlist helpers
│   ├── musicLogic.test.ts # node:test unit tests
│   └── storage.ts         # localStorage persistence
├── App.tsx
└── index.css
```

## Requirements

- Node.js **20.19.0 or newer**
- npm (included with Node.js)
- A modern browser with HTML5 Audio and Web Audio API support

## Getting Started

```bash
git clone https://github.com/Muhammad-Abdullah123/Sonora-playlist-.git
cd Sonora-playlist-
npm install
npm run dev
```

Vite serves the development app at `http://localhost:3000`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the music logic and catalog tests |
| `npm run lint` | Run the TypeScript compiler checks |
| `npm run clean` | Remove generated build output and the optional server file |

## Quality Checks

Run the checks before submitting changes:

```bash
npm test
npm run lint
npm run build
```

The test suite uses Node's test runner through `tsx`. The lint script runs TypeScript's no-emit check.

## Audio Notes

- Built-in tracks are generated locally as WAV audio using the Web Audio API; they are not recordings of commercial songs.
- Use **Import Audio** to play supported audio files from your device.
- Imported files are held as temporary browser object URLs. Import them again after refreshing the page; the actual audio files are not uploaded to a server or stored in LocalStorage.
- Browsers may block playback until the user interacts with the page. Start playback with the Play control when needed.

## Browser Support

Use a current version of Chrome, Edge, Firefox, or Safari. Audio decoding and available formats can vary by browser and operating system.

## Contributing

1. Fork the repository.
2. Create a focused feature or fix branch.
3. Run `npm test`, `npm run lint`, and `npm run build`.
4. Open a pull request with a clear summary and test notes.

## License

No license file is currently included. Unless a license is added, the repository's source code is not automatically granted an open-source reuse license.
