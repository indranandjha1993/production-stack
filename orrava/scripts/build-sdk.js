import { build } from 'vite'
import { resolve } from 'path'

async function buildSDK() {
  try {
    // Build standalone SDK
    await build({
      build: {
        lib: {
          entry: resolve('src/sdk/chat-sdk.js'),
          name: 'OrravaChat',
          fileName: 'chat-sdk',
          formats: ['umd', 'es']
        },
        rollupOptions: {
          output: {
            globals: {}
          }
        },
        outDir: 'dist/sdk',
        minify: 'terser',
        sourcemap: false
      },
      configFile: false // Don't use main vite config
    })

    console.log('✅ SDK built successfully!')
    console.log('📦 Files generated:')
    console.log('  - dist/sdk/chat-sdk.umd.js (Universal)')
    console.log('  - dist/sdk/chat-sdk.es.js (ES Modules)')
    
  } catch (error) {
    console.error('❌ Build failed:', error)
    process.exit(1)
  }
}

buildSDK()
