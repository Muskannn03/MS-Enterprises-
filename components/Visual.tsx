import Image from "next/image";
import type { Product } from "@/data/products";
const stripe=(deg:number,a:string,b:string,w:number)=>`repeating-linear-gradient(${deg}deg,${a} 0 ${w}px,${b} ${w}px ${w+4}px)`;
export const textures={Roller:stripe(90,"#d9cdbb","#d2c5b1",3),Zebra:stripe(180,"#a8937a","#f1ebe0",26),Wooden:stripe(180,"#8a6446","#4b3426",22),Venetian:stripe(180,"#9b8a78","#49392F",14),Bamboo:stripe(180,"#c2a06a","#80602f",7),PVC:stripe(180,"#e8e6e0","#aaa59b",18),Vertical:stripe(90,"#cbbba4","#8f7c65",30),Motorised:stripe(180,"#b8a58f","#e5d8c8",20),Roman:stripe(180,"#dfd5c5","#c4b39b",32),Pleated:stripe(180,"#e6dfd3","#b5a48e",10), "Panel Track":stripe(90,"#d5cab8","#9e8b74",42),Outdoor:stripe(180,"#6e5a49","#3d3026",16),"Curtain Tracks":stripe(90,"#e5dfd5","#8c7b6b",24),Skylight:stripe(135,"#c8d2d6","#95a4aa",16),"Insect Screen":stripe(45,"#d8d8d4","#9e9e98",6),Sheer:stripe(90,"#f5f1ea","#dfd6c7",12),Monsoon:stripe(180,"#dde4e6","#9fb0b6",14)};
/* Texture swatch until a real photo is supplied */
export default function Visual({p,className=""}:{p:Product;className?:string}){
const bg=p.name.includes("White")?"#f6f5f1":p.name.includes("Yellow")?stripe(90,"#d8b24a","#a8842c",30):textures[p.category];
return <div className={`relative overflow-hidden ${className}`}>{p.image?<Image src={p.image} alt={p.name} fill sizes="(max-width:768px) 100vw,33vw" className="object-cover"/>:<div role="img" aria-label={`${p.name} texture illustration`} className="absolute inset-0 transition-transform duration-700 group-hover:scale-110" style={{background:bg}}/>}</div>}
