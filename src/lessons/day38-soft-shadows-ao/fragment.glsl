// ShaderMaterial 비교본. index.js 실행본에 자동 연결되지 않는다.
// vertex.glsl과 함께 사용하고 주석의 uniform을 호출 측에서 연결한다.
precision highp float;
varying vec2 vUv;
float sdSphere(vec3 p, float r) { return length(p)-r; }
float sdBox(vec3 p, vec3 size) {
    vec3 q=abs(p)-size;
    return length(max(q,0.0))+min(max(max(q.x,q.y),q.z),0.0);
}
// Day 38: shadowHardness=8, shadowEnabled=1, aoEnabled=1, lightDirection=(-.6,.8,.4).
// spacing=2.5, fog=.08, repetition=0, variation=0, speed=0,
// time=0, steps=128, lighting=1. repetition: 0=XZ 기둥, 1=XYZ 구체.
uniform float uSpacing, uFog, uRepetition, uVariation, uSpeed, uTime;
vec3 repeatSpace(vec3 p) { return p-uSpacing*floor(p/uSpacing+.5); }
float sceneSDF(vec3 p) {
    if (uRepetition>.5) return sdSphere(repeatSpace(p),.4);
    vec2 q=p.xz-uSpacing*floor(p.xz/uSpacing+.5);
    vec2 id=floor(p.xz/uSpacing+.5);
    float random=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
    float h=mix(2.0,random*1.3+.7,uVariation);
    float pillar=sdBox(vec3(q.x,p.y,q.y)-vec3(0,h-2.0,0),vec3(.25,h,.25));
    return min(pillar,p.y+2.0);
}
vec3 getNormal(vec3 p) {
    vec3 x=vec3(.001,0,0),y=vec3(0,.001,0),z=vec3(0,0,.001);
    return normalize(vec3(sceneSDF(p+x)-sceneSDF(p-x),sceneSDF(p+y)-sceneSDF(p-y),sceneSDF(p+z)-sceneSDF(p-z)));
}
uniform float uSteps, uLighting;
uniform float uShadowHardness, uShadowEnabled, uAoEnabled;
uniform vec3 uLightDirection;
float softShadow(vec3 origin, vec3 direction) {
    float visibility=1.0, travel=.02;
    for(int i=0;i<32;i++) {
        float h=sceneSDF(origin+direction*travel);
        if(h<.001) return 0.0;
        visibility=min(visibility,uShadowHardness*h/travel);
        travel+=clamp(h,.01,.5);
        if(travel>10.0) break;
    }
    return clamp(visibility,0.0,1.0);
}
float ambientOcclusion(vec3 p,vec3 n) {
    float loss=0.0,weight=1.0;
    for(int i=0;i<5;i++) {
        float h=(float(i)+1.0)*.05;
        loss+=max(h-sceneSDF(p+n*h),0.0)*weight;
        weight*=.6;
    }
    return clamp(1.0-loss*3.0,0.0,1.0);
}
void main() {
    vec3 ro=vec3(uSpacing*.5,0,-uTime*uSpeed);
    vec3 rd=normalize(vec3(vUv*2.0-1.0,-1.0));
    float t=0.0;
    bool hit=false;
    for (int i=0;i<128;i++) {
        if (float(i)>=uSteps) break;
        float d=sceneSDF(ro+rd*t);
        if (d<.001) { hit=true; break; }
        t+=d*1.0;
        if (t>50.0) break;
    }
    vec3 background=vec3(.03,.04,.06);
    vec3 color=background;
    if (hit) {
        vec3 p=ro+rd*t;
        vec3 n=getNormal(p);
        float diffuse=max(dot(n,normalize(uLightDirection)),0.0);
        vec3 tint=vec3(.16,.68,.82);
        vec2 id=floor(p.xz/uSpacing+.5);
        float cell=sin(dot(id,vec2(1.7,9.2)))*.5+.5;
        // Day 38은 기본 청록 표면을 사용한다.
        float shadow=uShadowEnabled>.5 ? softShadow(p+n*.01,normalize(uLightDirection)) : 1.0;
        float ao=uAoEnabled>.5 ? ambientOcclusion(p,n) : 1.0;
        vec3 surface=mix(vec3(1),tint*(diffuse*shadow+ao*.15),uLighting);
        color=mix(surface,background,1.0-exp(-t*uFog));
    }
    gl_FragColor=vec4(color,1);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
