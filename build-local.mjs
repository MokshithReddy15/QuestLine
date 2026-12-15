import {build} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import {Script} from 'node:vm'
const asset=name=>'data:'+ (name.endsWith('.ttf')?'font/ttf':'image/'+name.split('.').pop())+';base64,'+fs.readFileSync('public/'+name).toString('base64')
const sprites=[0,1,2,3].map(i=>asset('cat-'+i+'.webp'))
const portable={name:'inline-public-assets',enforce:'pre',transform(source,id){
if(!/\.[jt]sx$/.test(id)||id.includes('node_modules'))return
if(id.endsWith('CatAvatar.tsx'))source=source.replace(/src=\{[^}]*cat-[^ ]+ /,'src={'+JSON.stringify(sprites)+'[sprite]} ')
return source.replaceAll('/face.png',asset('face.png')).replaceAll('/laurel.png',asset('laurel.png'))
}}
const result=await build({configFile:false,plugins:[portable,react(),tailwind()],resolve:{alias:{'@':process.cwd()}},logLevel:'error',build:{write:false,assetsInlineLimit:2000000,cssCodeSplit:false,modulePreload:false,rollupOptions:{output:{inlineDynamicImports:true,format:'iife',name:'Questline'}}}})
const code=result.output.find(f=>f.isEntry).code
new Script(code)
const css=result.output.find(f=>f.fileName.endsWith('.css')).source.replaceAll('/wordmark.ttf',asset('wordmark.ttf')).replaceAll('/summit.webp',asset('summit.webp'))
const html=fs.readFileSync('index.html','utf8').replace(/<link rel="manifest"[^>]+>/,'').replace('/face.png',asset('face.png')).replace('</head>',()=>'<style>'+css+'</style></head>').replace(/<script [^>]+><\/script>/,()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
if(css.includes('/assets/')||code.includes('/cat-')||!code.includes('Open Fullscreen Chat'))throw Error('Check assets')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/Questline-V5.1.html',html)
console.log('Standalone ready', html.length)
