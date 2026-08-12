export interface InspectedImage { contentType: "image/png"|"image/jpeg"|"image/webp"; width:number; height:number; extension:"png"|"jpg"|"webp"; }
const u16be=(b:Uint8Array,o:number)=>(b[o]!<<8)|b[o+1]!;
const u24le=(b:Uint8Array,o:number)=>b[o]!|(b[o+1]!<<8)|(b[o+2]!<<16);
const u32be=(b:Uint8Array,o:number)=>(b[o]!*0x1000000)+((b[o+1]!<<16)|(b[o+2]!<<8)|b[o+3]!);
function ascii(b:Uint8Array,o:number,n:number){return String.fromCharCode(...b.slice(o,o+n));}
export function inspectImageBytes(bytes:Uint8Array):InspectedImage{
  if(bytes.length>=24&&bytes[0]===0x89&&ascii(bytes,1,3)==="PNG"&&ascii(bytes,12,4)==="IHDR"){
    const width=u32be(bytes,16),height=u32be(bytes,20);if(width&&height)return{contentType:"image/png",width,height,extension:"png"};
  }
  if(bytes.length>=12&&bytes[0]===0xff&&bytes[1]===0xd8){
    let offset=2;while(offset+9<bytes.length){if(bytes[offset]!==0xff){offset++;continue;}const marker=bytes[offset+1]!;offset+=2;if(marker===0xd8||marker===0xd9)continue;if(offset+2>bytes.length)break;const length=u16be(bytes,offset);if(length<2||offset+length>bytes.length)break;if((marker>=0xc0&&marker<=0xc3)||(marker>=0xc5&&marker<=0xc7)||(marker>=0xc9&&marker<=0xcb)||(marker>=0xcd&&marker<=0xcf)){const height=u16be(bytes,offset+3),width=u16be(bytes,offset+5);if(width&&height)return{contentType:"image/jpeg",width,height,extension:"jpg"};}offset+=length;}
  }
  if(bytes.length>=30&&ascii(bytes,0,4)==="RIFF"&&ascii(bytes,8,4)==="WEBP"){
    const kind=ascii(bytes,12,4);if(kind==="VP8X"){const width=1+u24le(bytes,24),height=1+u24le(bytes,27);return{contentType:"image/webp",width,height,extension:"webp"};}
    if(kind==="VP8 "&&bytes[23]===0x9d&&bytes[24]===0x01&&bytes[25]===0x2a){const width=u16be(new Uint8Array([bytes[27]!,bytes[26]!]),0)&0x3fff,height=u16be(new Uint8Array([bytes[29]!,bytes[28]!]),0)&0x3fff;if(width&&height)return{contentType:"image/webp",width,height,extension:"webp"};}
    if(kind==="VP8L"&&bytes[20]===0x2f){const bits=bytes[21]!|(bytes[22]!<<8)|(bytes[23]!<<16)|(bytes[24]!<<24);return{contentType:"image/webp",width:(bits&0x3fff)+1,height:((bits>>14)&0x3fff)+1,extension:"webp"};}
  }
  throw new Error("The uploaded file is not a supported PNG, JPEG, or WebP image.");
}
