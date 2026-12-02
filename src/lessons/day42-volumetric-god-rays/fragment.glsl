// ShaderMaterial 비교본: vertex.glsl과 사용하고 아래 uniform을 직접 연결한다.
// densityScale=.8, steps=100 (50/100/200), noiseAmount=.35, time=0, noiseSpeed=.3.
// lightDirection=(-.6,.35,1), lightSteps=8 (4/8/16), lightEnabled=1.
// anisotropy=.5, windowWidth=.3, windowHeight=.5 (반크기),
// frameEnabled=0, visibilityEnabled=1. 벽 z=1.5, 안개 |xyz|<(1.5,1.5,1).
// 가상 카메라 (0,0,-3), +Z 시선. 광원 탐색 거리 5, 시선 거리 6.
precision highp float;
varying vec2 vUv;
uniform float uDensityScale, uSteps, uNoiseAmount, uTime, uNoiseSpeed;
uniform float uLightSteps, uLightEnabled;
uniform float uAnisotropy, uWindowWidth, uWindowHeight, uFrameEnabled, uVisibilityEnabled;
uniform vec3 uLightDirection;
float phaseHG(float cosTheta, float g) {
    float g2=g*g;
    float denom=max(1.0+g2-2.0*g*cosTheta,.0001);
    return (1.0-g2)/pow(denom,1.5);
}
float hash3(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float noise3D(vec3 p) {
    vec3 i=floor(p),f=fract(p),w=smoothstep(0.0,1.0,f);
    float a=mix(mix(hash3(i),hash3(i+vec3(1,0,0)),w.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),w.x),w.y);
    float b=mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),w.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),w.x),w.y);
    return mix(a,b,w.z)*2.0-1.0;
}
float densityField(vec3 p) {
    vec3 q=abs(p);
    float d=max(max(q.x-1.5,q.y-1.5),q.z-1.0);
    float density=(1.0-smoothstep(-.1,0.0,d))*uDensityScale;
    if(uNoiseAmount>0.0) {
        float noise=noise3D(p*4.0+vec3(0,uTime*uNoiseSpeed,0))*.5+.5;
        density*=mix(1.0,noise,uNoiseAmount);
    }
    return density;
}
float windowVisibility(vec3 p,vec3 light) {
    if(light.z<=.0001) return 0.0;
    float t=(1.5-p.z)/light.z;
    if(t<=0.0) return 0.0;
    vec3 q=p+light*t;
    float maskX=1.0-smoothstep(uWindowWidth-.02,uWindowWidth,abs(q.x));
    float maskY=1.0-smoothstep(uWindowHeight-.02,uWindowHeight,abs(q.y));
    float frame=smoothstep(.02,.03,abs(q.x))*smoothstep(.02,.03,abs(q.y));
    return maskX*maskY*mix(1.0,frame,uFrameEnabled);
}
float lightMarch(vec3 p,vec3 light) {
    float opticalDepth=0.0;
    float stepSize=5.0/uLightSteps;
    for(int i=0;i<16;i++) {
        if(float(i)>=uLightSteps) break;
        float travel=(float(i)+.5)*stepSize;
        opticalDepth+=densityField(p+light*travel)*stepSize;
    }
    return exp(-opticalDepth);
}
void main() {
    vec2 screen=vUv*2.0-1.0;
    vec3 origin=vec3(0,0,-3);
    vec3 direction=normalize(vec3(screen,1));
    vec3 light=normalize(uLightDirection);
    float phase=min(phaseHG(clamp(dot(direction,light),-1.0,1.0),uAnisotropy),5.0);
    vec3 accumulated=vec3(0);
    float T=1.0;
    float stepSize=6.0/uSteps;
    for(int i=0;i<200;i++) {
        if(float(i)>=uSteps) break;
        float travel=(float(i)+.5)*stepSize;
        vec3 p=origin+direction*travel;
        float rho=densityField(p);
        if(rho>0.0) {
            float alpha=1.0-exp(-rho*stepSize);
            float lightT=1.0;
            if(uLightEnabled>.5) lightT=lightMarch(p,light);
            float visibility=1.0;
            if(uVisibilityEnabled>.5) visibility=windowVisibility(p,light);
            float illumination=.02+.5*lightT*phase*visibility;
            accumulated+=vec3(1,.82,.55)*illumination*T*alpha;
            T*=1.0-alpha;
        }
        if(T<.01) break;
    }
    gl_FragColor=vec4(accumulated+vec3(.003,.004,.008)*T,1);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
