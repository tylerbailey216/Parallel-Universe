import * as T from '../assets/three.module.js';
export function inscription(text,width,height,color='#cdbf8f',background='#263f34'){
 const canvas=document.createElement('canvas');canvas.height=256;canvas.width=Math.round(256*width/height);const ctx=canvas.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,canvas.width,256);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(12,12,canvas.width-24,232);ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${text.length<=2?174:132}px Georgia, serif`;ctx.fillText(text,canvas.width/2,138,canvas.width-40);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map:texture,roughness:.9}));return mesh;
}
