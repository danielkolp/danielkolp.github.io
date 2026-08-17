import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Windows file locks were killing the dev server outright. Chokidar opens
      // a native fs.watch handle per file; if a file is still being written or
      // is held open by another program (a PDF viewer, an image tool, a
      // download finishing), that handle throws EBUSY, and the unhandled
      // 'error' event on FSWatcher takes the whole Node process down — not just
      // the watcher. Happened twice on freshly-added assets.
      //
      // Polling uses fs.stat instead of a per-file watch handle, so a locked
      // file is simply retried on the next tick. Chosen over ignoring the asset
      // globs because that would stop new/changed images from triggering a
      // reload, which is exactly the loop being worked in right now.
      usePolling: true,
      interval: 300,
      binaryInterval: 1000,
    },
  },
})
