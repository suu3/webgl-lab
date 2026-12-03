// Feedback 패스용 ShaderMaterial 비교본. uPrevious=read.texture, 출력 대상은 별도의 write.
// uMouse=(-10,-10), uDrawing=0, uDecay=.98, uRadius=.04,
// uOffsetY=0, uRotation=0 (rad/60FPS frame), uFrameScale=deltaTime*60.
// 두 타깃을 검은색으로 초기화하고 매 프레임 출력 후 read/write를 교환한다.
precision highp float;
varying vec2 vUv;
uniform sampler2D uPrevious;
uniform vec2 uMouse;
uniform float uDrawing, uDecay, uRadius, uOffsetY, uRotation, uFrameScale;
void main() {
    vec2 p=vUv-.5;
    float a=uRotation*uFrameScale, c=cos(a), s=sin(a);
    vec2 historyUV=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+.5+vec2(0,uOffsetY*uFrameScale);
    float inside=step(0.0,historyUV.x)*step(historyUV.x,1.0)*step(0.0,historyUV.y)*step(historyUV.y,1.0);
    vec3 previous=texture2D(uPrevious,historyUV).rgb*inside;
    float brush=1.0-smoothstep(uRadius*.25,uRadius,distance(vUv,uMouse));
    vec3 ink=vec3(.2,.5,1)*brush*uDrawing*uFrameScale;
    gl_FragColor=vec4(min(previous*pow(uDecay,uFrameScale)+ink,vec3(8)),1);
    // Feedback storage stays linear; color-space conversion belongs to display only.
}
