// Original GPU effects for MD31 and MD32 references whose implementation
// is absent from the plain-text preset. Kept separate from translated shaders.
const effects = [
  [
    /Bokeh|Spores/,
    `
 for(int i=0;i<24;i++){
 float f=float(i),s=hash(vec2(f,2.));
 vec2 center=vec2(2.*sin(f*42.+t*.15),1.3-2.6*fract(s+t*(.04+.05*s)));
 float d=length(p-center)/(.08+.27*s);
 c+=pal(s*4.)*(.34*glow(d-1.,14.)+.16*glow(d,1.5))*(.3+.7*bass);
 }`,
  ],
  [
    /Equalizer/,
    `
 float bin=floor(96.*(a/6.283+.5));
 float level=texture(sampler_fft,vec2((bin+.5)/96.,.5)).r;
 float spacing=abs(fract(96.*a/6.283)-.5);
 c=pal(bin*.09+t)*smoothstep(.05,.1,spacing)*step(.35,r)*step(r,.4+level*.7);
 c+=glow(r-.35,80.)*pal(a);`,
  ],
  [
    /Ferrofluid|Rocaille|Claude/,
    `
 float d=r-.58-.06*sin(18.*a+t*3.)-.08*cos(7.*a-t+bass);
 float w=sin(21.*p.x+sin(17.*p.y+t))+cos(22.*p.y+sin(22.*p.x-t));
 c=pal(w+3.*r+t*.4)*glow(d,7.)+vec3(.75,.88,1.)*glow(d+.025*w,110.);
 c+=glow(w+7.*d,8.)*glow(d,3.);`,
  ],
  [
    /Traffic|Starship|Corridor|walls/,
    `
 float z=1./max(.04,length(p));
 vec2 grid=vec2(a*5.093,z*2.-t*(3.+bass));
 float lane=floor(grid.x);
 grid.y+=hash(vec2(lane,4.))*42.;
 vec2 d=abs(fract(grid)-.5);
 c=pal(lane*.41)*glow(d.x,24.)*glow(d.y,2.)*min(1.,r);
 c+=pal(z*.7+t)*glow(.5-d.y,40.)*min(1.,r)*.34;`,
  ],
  [
    /NEON LOVE/,
    `
 vec2 h=p*(1.35+.08*bass);h.y=-h.y+.12;
 h.y-=.62*pow(abs(h.x),.65);
 float d=length(h)-.65;
 c=vec3(1.,.055,.41)*(glow(d,11.)+glow(d,112.));
 c+=pal(d*6.-t)*.28*glow(sin(d*18.-t*3.),10.);`,
  ],
  [
    /Drop of Milk|Drip/,
    `
 float d=length(p-vec2(.15*sin(t),-.25*cos(t)));
 float w=sin(33.*d-5.*t+sin(12.*a)*.4);
 c=pal(d*2.+w*.5+3.)*(glow(w,8.)+.13)*glow(d-.4,1.3);
 c+=vec3(.8,.94,1.)*glow(d-.22-.02*bass,64.);`,
  ],
  [
    /Conway/,
    `
 vec2 g=vec2(160.,90.),cell=(floor(original*g)+.5)/g;
 float n=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
 if(i!=0||j!=0)n+=step(.4,texture(sampler_main,fract(cell+vec2(i,j)/g)).r);
 float alive=step(.4,texture(sampler_main,cell).r);
 float state=n==3.?1.:n==2.?alive:0.;
 if(frame<2.||hash(cell+t)>.994)state=step(.72,hash(cell+fract(t)));
 c=state*vec3(1.,pal(a+t).gb);`,
  ],
  [
    /Lasers from/,
    `
 for(int i=0;i<8;i++){
 float f=float(i),d=p.x-(.8+p.y)*sin(f*2.52+t*.4);
 c+=pal(f+t*.4)*glow(d,89.)*(.35+bass*.55);
 }`,
  ],
  [
    /Butterfly|Cthulhu|Sandworm/,
    `
 float path=.49+.24*cos(4.*a+t*.5)+.09*sin(17.*a-t);
 float d=r-path-.04*bass;
 c=pal(a*3.+t+r*6.)*(glow(d,22.)+.42*glow(sin(36.*d),7.)*glow(d,3.));
 c+=pal(a+t)*glow(d+.08*cos(10.*a+t),55.);`,
  ],
  [
    /Lines|Strings|Wave|Tri Wave|Refactoring/,
    `
 for(int i=0;i<13;i++){
 float f=float(i),d=p.y-.33*sin(p.x*(2.+f*.13)+t+f*.24)-.26*cos(3.*p.x-t*.7+f*.35)-.09*(bass-1.);
 c+=pal(f*.31+t*.32)*glow(d,105.)*.66;
 }`,
  ],
];
export function interpretation(p) {
  const name = p.interpret;
  let code = effects.find(([pattern]) => pattern.test(name))?.[1];
  if (!p.missingWarp)
    code =
      "c=texture(sampler_main,original).rgb*(1.+.42*pal(a+t));c+=.1*pal(a+t)*glow(r-.5-.13*sin(a*8.+t),12.);";
  if (!code) code = "c=pal(r+a+t)*glow(r-.6-.14*sin(a*5.+t),20.);";
  const phase =
    (Array.from(name).reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0) >>>
      0) %
    1000;
  return `precision highp float;
 in vec2 original;
 in vec2 uv;
 out vec4 color;
 uniform float time;uniform float bass;uniform float frame;
 uniform vec4 aspect;uniform sampler2D sampler_main;uniform sampler2D sampler_fft;
 float hash(vec2 p){return fract(sin(dot(p,vec2(243.12,63.73)))*43758.53);}
 vec3 pal(float x){return .5+.5*cos(x+vec3(0.,2.,4.)+${phase}.0);}
 float glow(float x,float k){return 1./(1.+x*x*k*k);}
 void main(){
 vec2 p=(original-.5)*2.*aspect.xy/min(aspect.x,aspect.y);
 float t=time*(.65+${phase}.0*.0009)+${phase}.0*.1;
 float a=atan(p.y,p.x),r=length(p);
 vec3 c=vec3(0.);
 ${code}
 color=vec4(c${p.missingWarp && !name.includes("Conway") ? "+.57*texture(sampler_main,uv).rgb" : ""},1.);
 }`;
}
