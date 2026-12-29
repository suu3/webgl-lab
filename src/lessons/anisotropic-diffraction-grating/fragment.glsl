uniform float uAngle, uSpacing, uAnisotropy, uStrength, uLightAngle;
varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPosition);
  float azimuth = radians(uLightAngle);
  vec3 L = normalize(vec3(sin(azimuth), 0.35, cos(azimuth)));
  vec3 east = cross(vec3(0, 1, 0), N);
  float radius = length(east);
  vec3 T = east / max(radius, 0.0001);
  float a = radians(uAngle);
  vec3 across = cos(a) * T + sin(a) * cross(N, T);
  vec3 along = cross(N, across);
  float path = abs(dot(L + V, across)) * uSpacing;
  vec3 cycles = path / vec3(650.0, 530.0, 460.0);
  vec3 bands = pow(0.5 + 0.5 * cos(cycles * 6.28318530718), vec3(5.0));
  float deviation = dot(L + V, along);
  float envelope = exp(-12.0 * uAnisotropy * deviation * deviation);
  float light = max(dot(N, L), 0.0);
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  vec3 metal = vec3(0.012, 0.022, 0.045) * (light + 0.25) + vec3(0.14, 0.22, 0.32) * rim;
  gl_FragColor = vec4(metal + bands * light * envelope * uStrength * smoothstep(0.0, 0.08, radius), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
