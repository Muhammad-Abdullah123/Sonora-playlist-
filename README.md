# SONORA — Interactive Music Player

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

## Development

```bash
npm install
npm run dev
```

To run the unit tests:

```bash
npx tsx --test src/utils/musicLogic.test.ts
```
