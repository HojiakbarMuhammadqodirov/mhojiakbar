import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2020',
    // The 683 KB chunk is three.js, deliberately split out and lazily loaded.
    chunkSizeWarningLimit: 800,
    assetsInlineLimit: 2048,
    // Naming three and react-three as manual chunks keeps them cleanly
    // separated, but Vite then advertises them in index.html as
    // <link rel="modulepreload"> — which downloads ~280 KB on every visit and
    // quietly undoes the lazy loading in src/three/Lazy.tsx. Strip them from
    // the HTML hints only; the JS-side preload that fires when a scene is
    // actually imported is left alone.
    modulePreload: {
      resolveDependencies: (_filename, deps, { hostType }) =>
        hostType === 'html' ? deps.filter((d) => !/\/(three|r3f)-/.test(d)) : deps,
    },
    rollupOptions: {
      output: {
        // Listed by package name, react-three's own transitive deps
        // (react-reconciler and friends) leak back into the entry chunk. The
        // function form keeps everything the 3D scenes need together, so the
        // entry stays small and none of it loads until a scene is imported.
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (/[\/]node_modules[\/]three[\/]/.test(id)) return 'three'
          if (/@react-three|[\/]postprocessing[\/]|react-reconciler|its-fine|suspend-react|zustand/.test(id)) return 'r3f'
          if (/[\/]lenis[\/]/.test(id)) return 'motion'
          return undefined
        },
      },
    },
  },
})
