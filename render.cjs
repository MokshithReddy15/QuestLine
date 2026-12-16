const es=require('esbuild'),assert=require('node:assert/strict')
global.location={href:'http://localhost/'}
global.localStorage={getItem:()=>null,setItem:()=>{}}
const js=es.buildSync({stdin:{contents:`
import {renderToStaticMarkup} from 'react-dom/server'
import {useGame} from './src/store/useGameStore'
import {ProfileView} from './src/components/profile/ProfileView'
import {ShareToChat} from './src/components/social/ShareToChat'
import {SocialView} from './src/components/social/SocialView'
import {Create,Hub,Arena,Side} from './src/V5'
import {team,person} from './src/world'
export function test(){
 useGame.getState().switchMode(true)
 const s=useGame.getState();Object.assign(useGame.getInitialState(),{game:s.game});const refresh=()=>Object.assign(useGame.getInitialState(),useGame.getState())
 const render=renderToStaticMarkup
 for(const profileTab of ['Overview','Friends','Inbox','Cat Studio']){
   s.set({page:'Profile',profileTab})
   refresh()
   const profile=render(<ProfileView/>)
   if(!profile.includes('Settings')||profile.includes('Weight'))throw Error('Profile '+profileTab)
   if(profileTab==='Overview' && (profile.match(/class="activity-cell"/g)||[]).length!==365)throw Error('Activity calendar')
   if(profileTab==='Cat Studio'){
     for(const coat of ['Tuxedo','Tabby','Panda','Ginger']){
       if(!profile.includes('data-coat="'+coat+'"'))throw Error('Missing preview for '+coat)
     }
     if(!profile.includes('Pet Mochi') || !profile.includes('pet-tail'))throw Error('Missing live cat preview')
   }
 }
 for(const mode of ['Solo','Duo','Trio','Quad','Custom']){
 const t=team(mode,'Test',{members:mode==='Solo'?[]:[person('Chloe')]})
 s.save({squad:t});refresh()
 const picker=render(<ShareToChat post={s.game.social.posts[0]} close={()=>{}}/>)
 if(!picker.includes('Search people and groups') || !picker.includes('aria-label="Alex"') ||
    picker.includes('aria-pressed="true"') || !picker.includes('disabled=""')) throw Error('Share picker '+mode)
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

