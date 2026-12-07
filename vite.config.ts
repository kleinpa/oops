import { defineConfig } from 'vite';
import type { Plugin, ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';

const coepPlugin = (): Plugin => {
  return {
    name: "coep-plugin",
    configureServer: (server: ViteDevServer) => {
      server.middlewares.use((_req, res, next) => {
        res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
        res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
        next();
      });
    },
  };
};

const stripUnusedOnnxWasmPlugin = (): Plugin => {
  return {
    name: "strip-unused-onnx-wasm",
    // @huggingface/transformers loads ONNX Runtime WASM from jsDelivr via
    // env.backends.onnx.wasm.wasmPaths, so onnxruntime-web's static fallback
    // .wasm asset (~27 MB) is unused and exceeds Cloudflare Pages' 25 MiB limit.
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (fileName.includes("ort-wasm") && fileName.endsWith(".wasm")) {
          delete bundle[fileName];
        }
      }
    },
  };
};

export default defineConfig({
  plugins: [vue(), coepPlugin(), stripUnusedOnnxWasmPlugin()],
  build: {
    target: 'esnext',
  },
  worker: {
    format: 'es',
  },
  server: {
    watch: {
      usePolling: true,
    },
  }
});
