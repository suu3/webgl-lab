// ShaderMaterial 비교본. vertex.glsl과 함께 사용하며 uniform은 직접 연결한다.
// densityScale=3, steps=100 (50/100/200), noiseAmount=0, time=0, noiseSpeed=.3.
// lightSteps=8 (4/8/16), lightEnabled=1. Relative HG, capped at 5 for display.
// anisotropy=.5 [-.8,.8], backwardMix=0 [0,1], lightAngle=0 (degrees),
// lightHeight=.2, lightOrbit=1 (0/1), viewAngle=0 (degrees).
precision highp float;
varying vec2 vUv;
uniform float uDensityScale, uSteps, uNoiseAmount, uTime, uNoiseSpeed;
uniform float uLightSteps, uLightEnabled;
uniform float uAnisotropy, uBackwardMix, uLightAngle, uLightHeight, uLightOrbit, uViewAngle;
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
    vec2 screen=vUv*2.0-1.0;
    float yaw=radians(uViewAngle), c=cos(yaw), s=sin(yaw);
    vec3 origin=vec3(s*3.0,0,c*3.0);
    vec3 direction=normalize(vec3(screen.x*c-s,screen.y,-screen.x*s-c));
    float angle=radians(uLightAngle+uTime*uLightOrbit*25.0);
    vec3 light=normalize(vec3(sin(angle),uLightHeight,-cos(angle)));
    // Both rd and lightDir reverse the physical propagation vectors: the dot is unchanged.
    float cosTheta=clamp(dot(direction,light),-1.0,1.0);
    float phase=min(mix(phaseHG(cosTheta,uAnisotropy),phaseHG(cosTheta,-.3),uBackwardMix),5.0);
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
            float lightT=1.0;
            if(uLightEnabled>.5) lightT=lightMarch(p,light);
            float illumination=.08+.5*lightT*phase;
            accumulated+=vec3(.3,.7,1)*illumination*T*alpha;
            T*=1.0-alpha;
        }
        if(T<.01) break;
    }
    gl_FragColor=vec4(accumulated+vec3(.01,.02,.04)*T,1);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
