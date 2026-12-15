import type {XYPosition,Edge} from '@xyflow/react'
export type Kind='Phase'|'Quest'|'Boss'
export type Category='Tech'|'Fitness'|'Academics'|'Creative'
export interface SkillNode {id:string;kind:Kind;title:string;position:XYPosition;mobile?:XYPosition;xp:number;due:number;done:boolean;prompt:string;steps:string[];checked:boolean[]}
export interface Roadmap {id:string;title:string;category:Category;days:number;nodes:SkillNode[];edges:Edge[];current:string;level:string;hours:number}
export interface CatState {idleDays:number}
export interface Member extends CatState{name:string;xp:number;spot:number}
export interface Squad {name:string;members:Member[]}
export interface Proof {time?:number;road?:string;gain?:number;name:string;title:string;detail:string;image?:string;respect:number}
export interface Season {xp:number;daily:number;day:number;streak:number;sprint:boolean}
export interface Game extends CatState,Season {social?:import('../data/social').Social;maps:Roadmap[];active:number;squad:Squad;proofs:Proof[];stats:Record<Category,number>;lastDay:number;messages:Record<string,string[]>}
export type Page='Map'|'Arena'|'Studio'|'Social'|'Profile'|'Squad'|'Quests'
