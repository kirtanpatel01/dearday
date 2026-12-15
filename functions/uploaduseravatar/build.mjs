import { buildSync } from 'esbuild'

buildSync({
  entryPoints: ['functions/uploaduseravatar/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node24',
  external: ['sharp'],
  footer: {
    js: 'module.exports = module.exports.default;',
  },
  outfile: 'functions/uploaduseravatar/dist/index.js',
})
