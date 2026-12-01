// ShaderMaterial 비교본. index.js 실행본에 자동 연결되지 않는다.
// vertex.glsl과 함께 사용하고 주석의 uniform을 호출 측에서 연결한다.
precision highp float;
varying vec2 vUv;
// heightMap: NoColorSpace, colorMap: sRGB。localView: 메시 로컬 시선.
// mode: 0=단일 샘플, 1=Steep, 2=POM. steps=4~32, strength=.05, showHeight=0/1.
uniform sampler2D uHeightMap, uColorMap;
uniform vec3 uLocalView;
uniform float uStrength, uMode, uSteps, uShowHeight;
float heightAt(vec2 p) { return texture2D(uHeightMap, clamp(p,0.0,1.0)).r; }
void main() {
    vec3 V = normalize(uLocalView);
    vec2 direction = V.xy / max(V.z, .2);
    vec2 p = vUv;
    if (uMode < .5) {
        p -= direction * uStrength * (1.0-heightAt(p));
    } else {
        float layer = 0.0;
        vec2 deltaUV = direction * uStrength / uSteps;
        vec2 previousUV = p;
        float previousGap = 0.0;
        float gap = 0.0;
        for (int i=0; i<32; i++) {
            if (float(i) >= uSteps) break;
            gap = 1.0-heightAt(p)-layer;
            if (gap <= 0.0) break;
            previousUV = p;
            previousGap = gap;
            p -= deltaUV;
            layer += 1.0/uSteps;
        }
        gap = 1.0-heightAt(p)-layer;
        if (uMode > 1.5 && gap <= 0.0 && previousGap > 0.0) {
            float w = clamp(previousGap / max(previousGap-gap,.00001),0.0,1.0);
            p = mix(previousUV,p,w);
        }
    }
    vec3 color = texture2D(uColorMap,clamp(p,0.0,1.0)).rgb;
    gl_FragColor = vec4(mix(color,vec3(heightAt(p)),uShowHeight),1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
