export const patterns = [
  "fade",
  "cercle",
  "side",
  "horizontal",
  "vertical",
  "triangle",
  "square",
  "plasma",
  "plasma2",
  "plasma3",
  "snail",
  "snail2",
  "snail3",
  "arrow",
  "corner",
  "curtain",
  "donuts",
  "linesvertical",
  "patches",
  "stars",
  "zoom",
];
export const mixShader = `
precision highp float;
in vec2 original;
out vec4 color;
uniform sampler2D layerA,layerB,previous;
uniform float amount,direction,blend,hue;
uniform int pattern;
uniform sampler2D overlay;
uniform float overlayAspect;uniform float overlayOpacity;
uniform vec4 seed;
void main(){
 vec2 uv=vec2(original.x,1.-original.y),p=uv-.5;
 float r=length(p),a=atan(p.y,p.x),d=.5;
 float plasma=sin(11.*uv.x+seed.x*6.)*cos(9.*uv.y+seed.y*6.)+sin(19.*r+seed.z*5.)*.4;
 if(pattern==1)d=r*1.6;
 if(pattern==2)d=dot(p,vec2(cos(seed.x*6.28),sin(seed.x*6.28)))+.5;
 if(pattern==3)d=uv.y;
 if(pattern==4)d=uv.x;
 if(pattern==5)d=max(abs(p.x)*1.73+p.y,-2.*p.y);
 if(pattern==6)d=max(abs(p.x),abs(p.y))*2.;
 if(pattern==7)d=.5+.32*plasma;
 if(pattern==8)d=.5+.32*plasma+p.y*.7;
 if(pattern==9)d=r*1.5+plasma*.2;
 if(pattern>=10&&pattern<=12)d=.5+.5*sin(a*float(pattern-9)+r*16.);
 if(pattern==13)d=uv.x*.65+abs(p.y)*.7;
 if(pattern==14)d=(uv.x+uv.y)*.5;
 if(pattern==15)d=2.*abs(p.x);
 if(pattern==16)d=.5+.5*cos(r*30.);
 if(pattern==17)d=.5+.5*cos(p.x*32.);
 if(pattern==18)d=.5+.5*sin(p.x*23.)*sin(p.y*23.);
 if(pattern==19)d=r*1.65+.18*cos(a*5.);
 if(pattern==20)d=1.-1.6*r;
 if(direction<0.)d=1.-d;
 float m=pattern==0?amount:smoothstep(clamp(d,.09,.91)-.09,clamp(d,.09,.91)+.09,amount);
 vec3 c=mix(texture(layerA,uv).rgb,texture(layerB,uv).rgb,m);
 vec3 axis=normalize(vec3(1.));
 c=c*cos(hue)+cross(axis,c)*sin(hue)+axis*dot(axis,c)*(1.-cos(hue));
 if(overlayOpacity>0.){
 vec2 coord=(original-.5)*vec2(max(1.,overlayAspect),max(1.,1./overlayAspect))+.5;
 if(all(greaterThanEqual(coord,vec2(0.)))&&all(lessThanEqual(coord,vec2(1.)))){
 vec4 pixel=texture(overlay,coord);c=mix(c,pixel.rgb,pixel.a*overlayOpacity);
 }}
 color=vec4(mix(texture(previous,uv).rgb,c,blend),1.);
}`;
