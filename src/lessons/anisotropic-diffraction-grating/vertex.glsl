#include <common>
varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
void main() {
  vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorldNormal = transformDirectionByInverseViewMatrix(normalMatrix * normal, viewMatrix);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
