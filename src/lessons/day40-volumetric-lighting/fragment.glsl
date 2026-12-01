#define VOLUME_LIGHTING 1
// ShaderMaterial 비교본. vertex.glsl과 함께 사용하며 uniform은 직접 연결한다.
// densityScale=3, steps=100 (50/100/200), noiseAmount=0, time=0, noiseSpeed=.3.
// lightDirection=(-.6,.8,.5), lightSteps=8 (4/8/16), lightEnabled=1.
precision highp float;
varying vec2 vUv;
uniform float uDensityScale, uSteps, uNoiseAmount, uTime, uNoiseSpeed;
uniform float uLightSteps, uLightEnabled;
uniform vec3 uLightDirection;
float hash3(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float noise3D(vec3 p) {
    vec3 i=floor(p),f=fract(p),w=smoothstep(0.0,1.0,f);
    float a=mix(mix(hash3(i),hash3(i+vec3(1,0,0)),w.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),w.x),w.y);
    float b=mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),w.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),w.x),w.y);
    return mix(a,b,w.z)*2.0-1.0;
}
float densityField(vec3 p) {
    float density=max(1.0-length(p),0.0)*uDensityScale;
    if(uNoiseAmount>0.0) {
        float noise=noise3D(p*4.0+vec3(0,uTime*uNoiseSpeed,0))*.5+.5;
        density*=mix(1.0,noise,uNoiseAmount);
    }
    return density;
}
float lightMarch(vec3 p,vec3 light) {
    float opticalDepth=0.0;
    float stepSize=2.0/uLightSteps;
    for(int i=0;i<16;i++) {
        if(float(i)>=uLightSteps) break;
        float travel=(float(i)+.5)*stepSize;
        opticalDepth+=densityField(p+light*travel)*stepSize;
    }
    return exp(-opticalDepth);
}
void main() {
    vec3 origin=vec3(0,0,3);
    vec3 direction=normalize(vec3(vUv*2.0-1.0,-1));
    vec3 accumulated=vec3(0);
    float T=1.0;
    float stepSize=5.0/uSteps;
    for(int i=0;i<200;i++) {
        if(float(i)>=uSteps) break;
        float travel=(float(i)+.5)*stepSize;
        vec3 p=origin+direction*travel;
        float rho=densityField(p);
        if(rho>0.0) {
            float alpha=1.0-exp(-rho*stepSize);
            float illumination=1.0;
            #if VOLUME_LIGHTING == 1
            if(uLightEnabled>.5) illumination=.1+.9*lightMarch(p,normalize(uLightDirection));
            #endif
            accumulated+=vec3(.3,.7,1)*illumination*T*alpha;
            T*=1.0-alpha;
        }
        if(T<.01) break;
    }
    gl_FragColor=vec4(accumulated+vec3(.01,.02,.04)*T,1);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
