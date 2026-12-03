# Raga Audio Files

Place your individual raga audio recordings in this directory (`/public/audio/`).

### How to use:
1. Save your individual MP3 recording in this directory:
   - For example: `/public/audio/yaman.mp3`, `/public/audio/darbari.mp3`, or with descriptive names.

2. Vite serves files placed in the `/public` directory from the root URL path:
   - File location on disk: `/public/audio/yaman.mp3`
   - URL accessible in the browser: `/audio/yaman.mp3`

3. Assign the audio URL to its corresponding raga in `src/data/ragas.ts`:
   ```ts
   audioUrl: resolveAudioUrl('/audio/yaman.mp3')
   ```

4. If a raga has no individual recording assigned, the application automatically displays "Audio coming soon" and disables the Play button until its recording is provided.
