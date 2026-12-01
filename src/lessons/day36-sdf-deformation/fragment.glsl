// ShaderMaterial 비교본. index.js 실행본에 자동 연결되지 않는다.
// vertex.glsl과 함께 사용하고 주석의 uniform을 호출 측에서 연결한다.
precision highp float;
varying vec2 vUv;
float sdSphere(vec3 p, float r) { return length(p)-r; }
float sdBox(vec3 p, vec3 size) {
    vec3 q=abs(p)-size;
    return length(max(q,0.0))+min(max(max(q.x,q.y),q.z),0.0);
}
// twist=1.5, bend=0, order=0, animate=0, time=0, steps=128, lighting=1.
uniform float uTwist, uBend, uOrder, uAnimate, uTime;
vec3 twist(vec3 p) {
    float k=mix(uTwist,sin(uTime*.8)*uTwist,uAnimate);
    float a=p.y*k,c=cos(a),s=sin(a);
    return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);
}
vec3 bend(vec3 p) { return vec3(p.x-uBend*p.y*p.y,p.y,p.z); }
float sceneSDF(vec3 p) {
    vec3 q=uOrder<.5 ? twist(bend(p)) : bend(twist(p));
    float bound=(1.0+abs(uTwist)*.57)*(1.0+abs(uBend)*2.4);
    return sdBox(q,vec3(.4,1.2,.4))/bound;
}
vec3 getNormal(vec3 p) {
    vec3 x=vec3(.001,0,0),y=vec3(0,.001,0),z=vec3(0,0,.001);
    return normalize(vec3(sceneSDF(p+x)-sceneSDF(p-x),sceneSDF(p+y)-sceneSDF(p-y),sceneSDF(p+z)-sceneSDF(p-z)));
}
uniform float uSteps, uLighting;
void main() {
    vec3 ro=vec3(0,0,3.5);
    vec3 rd=normalize(vec3(vUv*2.0-1.0,-2.0));
    float t=0.0;
    bool hit=false;
    for (int i=0;i<128;i++) {
        if (float(i)>=uSteps) break;
        float d=sceneSDF(ro+rd*t);
        if (d<.001) { hit=true; break; }
        t+=d*1.0;
        if (t>20.0) break;
    }
    vec3 background=vec3(.03,.04,.06);
    vec3 color=background;
    if (hit) {
        vec3 p=ro+rd*t;
        vec3 n=getNormal(p);
        float diffuse=max(dot(n,normalize(vec3(-.5,.8,1))),0.0);
        vec3 tint=vec3(.16,.68,.82);
        
        vec3 surface=mix(vec3(1),tint*(diffuse*.8+.2),uLighting);
        color=surface;
    }
    gl_FragColor=vec4(color,1);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
