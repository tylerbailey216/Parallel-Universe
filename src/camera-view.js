// A centered horizontal orbit: the two peeks use exactly mirrored eye/target
// positions at every zoom level. The camera stays outside the physical frame.
export const MAX_PEEK_DEGREES=35;
export function frameView({angle=0,vertical=0,zoom=1,panX=0,panY=0,aspect=1,mobile=false}){
 const distance=Math.max(mobile?18:20,5.25/(Math.tan(18.5*Math.PI/180)*aspect)+1.5),yaw=angle*MAX_PEEK_DEGREES*Math.PI/180,radius=distance/zoom+.8;
 return {eye:[panX+Math.sin(yaw)*radius,(mobile?2.1:2)+vertical*1.5+panY,-.8+Math.cos(yaw)*radius],target:[panX,1+vertical*.7+panY,-.8],yaw};
}
