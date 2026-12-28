// The recorder normally estimates the lower hull of a bent course using
// spheres along the fingers. During a measured hold we know the actual
// skin contacts. Substitute only that course. Outside the hold fade back
// to the estimated hull over three samples, keeping all other courses.
export function install(KEZ) {
  const update=KEZ.atvesz, dent=KEZ.horpad;
  let sample=0;
  KEZ.atvesz=function(hands,S,song){
    update.call(this,hands,S,song);
    sample=song?.t*60;
  };
  KEZ.horpad=function(h,S,P,L){
    const base=dent.call(this,h,S,P,L);
    const pins=this.mozgas?.padKnots;
    if(!pins || !Number.isFinite(sample))return base;
    const all={...base?.all};
    for(const [key,spans] of Object.entries(pins)){
      const s=Number(key), x0=.09+L[s], x1=1.59;
      const span=spans.find(([a,pts])=>sample>a-4 && sample<a+pts.length+3);
      if(!span)continue;
      const [a,points]=span;
      const u=Math.max(0,Math.min(points.length-1,sample-a)),i=Math.floor(u);
      const old=[P(s,x0),...all[s]??[],P(s,x1)];
      const w=Math.min(1,Math.max(0,1-Math.abs(sample-a-u)/4));
      const knots=points[i].map(([x,z],k)=>{
        const next=points[i+1]?.[k];
        if(next){x+=(next[0]-x)*(u-i);z+=(next[1]-z)*(u-i);}
        const p=P(s,x);
        const j=old.findIndex(q=>q[0]>x),b=old[j],c=old[j-1];
        const from=c[2]+(x-c[0])*(b[2]-c[2])/(b[0]-c[0]);
        return [x,p[1],from+w*(Math.min(z,p[2])-from)];
      });
      all[s]=knots;
    }
    const keys=Object.keys(all).map(Number);
    return keys.length?{s:keys[0],at:all[keys[0]],all}:null;
  };
}
