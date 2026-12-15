const es=require('esbuild'),assert=require('node:assert/strict')
global.location={href:'http://localhost/'}
global.localStorage={getItem:()=>null,setItem:()=>{}}
const js=es.buildSync({stdin:{contents:`
import {renderToStaticMarkup} from 'react-dom/server'
import {useGame} from './src/store/useGameStore'
import {SocialView} from './src/components/social/SocialView'
import {Create,Hub,Arena,Side} from './src/V5'
import {team,person} from './src/world'
export function test(){
 const s=useGame.getState();Object.assign(useGame.getInitialState(),{game:s.game});const refresh=()=>Object.assign(useGame.getInitialState(),useGame.getState())
 const render=renderToStaticMarkup
 for(const mode of ['Solo','Duo','Trio','Quad','Custom']){
 const t=team(mode,'Test',{members:mode==='Solo'?[]:[person('Chloe')]})
 s.save({squad:t});refresh()
 const social=render(<SocialView/>)
 if(!social.includes('Write a message')||!social.includes('Share to Chat')||!social.includes('Friends'))throw Error('Social '+mode)
 for(const dialog of ['lobby','lobbyMenu','capacity','pick','byID','group','mode','options','invite','leave','join','friends','player','privacy','discover','report']){
 s.set({dialog,player:dialog==='player'?'Chloe':''})
 refresh();if(!render(<Hub/>).length)throw Error(dialog)
 }
 s.set({page:'Studio',dialog:''});refresh()
 if(!render(<Side/>).includes('Play mode')) throw Error('Studio '+mode)
 s.set({page:'Map'});refresh()
 if(!render(<Side/>).includes('Open full race')) throw Error('Comparison '+mode)
 render(<Create/>);render(<Arena/>)
 }
 console.log('Rendered Social, Arena, sidebar and dialogs in five modes')
}`,loader:'tsx',resolveDir:process.cwd()},bundle:true,jsx:'automatic',format:'cjs',platform:'node',write:false,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
const mod={}
const source=js.replaceAll('window.setInterval(', '(()=>0)(')
new Function('module','require',source)(mod,require)
mod.exports.test()
process.exit(0)

