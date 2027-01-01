import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const distDir = path.resolve('dist');
const assetsDir = path.join(distDir, 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

console.log('1. Building Tailwind CSS...');
execSync('npx tailwindcss -i src/index.css -o dist/assets/index.css --minify', { stdio: 'inherit' });

console.log('2. Bundling React application with esbuild...');
execSync(
  'npx esbuild src/main.jsx --bundle --jsx=automatic --loader:.js=jsx --loader:.css=empty --outfile=dist/assets/index.js --minify --define:process.env.NODE_ENV=\\"production\\"',
  { stdio: 'inherit' }
);

console.log('3. Generating dist/index.html...');
let html = fs.readFileSync('index.html', 'utf-8');
html = html.replace(
  '<script type="module" src="/src/main.jsx"></script>',
  '<link rel="stylesheet" href="/assets/index.css" />\n    <script type="module" src="/assets/index.js"></script>'
);
fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf-8');

console.log('Build complete -> dist/');
