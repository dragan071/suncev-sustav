import { build } from 'vite'
import { readFile, writeFile, mkdir } from 'node:fs/promises'

// One distributable document, no web server, CDNs or network requests needed.
const {output}=await build({
  base:'./',
  build:{
    write:false,assetsInlineLimit:()=>true,cssCodeSplit:false,modulePreload:false,
    target:'es2020',chunkSizeWarningLimit:24000
  }
})
const css=output.find(item=>item.fileName.endsWith('.css')).source
const js=output.find(item=>item.type==='chunk').code
const page=await readFile('index.html','utf8')
const licenses=await Promise.all(['three/LICENSE','lucide/LICENSE','@fontsource-variable/manrope/LICENSE']
  .map(file=>readFile('node_modules/'+file,'utf8')))
const credits=await readFile('IZVORI.md','utf8')
const file=page.replace('</head>',()=>`<style>${css}</style>\n</head>`)
  .replace('<script type="module" src="/src/main.js"></script>',
    ()=>`<script type="module">\n${js.replace(/<\/script/gi,'<\\/script')}\n</script>`)
  .replace('</body>',()=>`<!--\n${[credits,...licenses].join('\n\n').replaceAll('--','—')}\n-->\n</body>`)
await mkdir('dist',{recursive:true})
await writeFile('dist/Suncev-sistem.html',file)
await writeFile('dist/IZVORI.md',credits)
console.log('dist/Suncev-sistem.html', Math.round(Buffer.byteLength(file)/1048576)+' MiB')
