// ShaderMaterial 비교본. index.js 실행본에 자동 연결되지 않는다.
// vertex.glsl과 함께 사용하고 주석의 uniform을 호출 측에서 연결한다.
precision highp float;
varying vec2 vUv;
// colorMap: sRGB 색상 이미지. localView: 메시 중심→카메라, 메시 로컬 공간.
// strength=.08, depth=.6, mode=0 (한 겹) / 1 (세 겹).
uniform sampler2D uColorMap;
uniform vec3 uLocalView;
uniform float uStrength, uDepth, uMode;
vec3 sampleColor(vec2 p) { return texture2D(uColorMap, clamp(p, 0.0, 1.0)).rgb; }
void main() {
    vec3 V = normalize(uLocalView);
    // Plane의 TBN은 identity. V 역시 같은 로컬 공간에 있어야 한다.
    vec3 viewTS = vec3(dot(V, vec3(1,0,0)), dot(V, vec3(0,1,0)), dot(V, vec3(0,0,1)));
    vec2 offset = viewTS.xy / max(viewTS.z, .2) * uStrength;
    vec3 a = sampleColor(vUv + offset * .2);
    vec3 b = sampleColor(vUv + offset * uDepth) * vec3(.6,1,.9);
    vec3 c = sampleColor(vUv + offset) * vec3(1,.55,.9);
    vec3 singleLayer = sampleColor(vUv + offset * uDepth);
    gl_FragColor = vec4(mix(singleLayer, mix(mix(a,b,.4),c,.25), uMode), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
