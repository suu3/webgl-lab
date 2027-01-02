// GLSL ES 3.00 companion functions. Coordinates are bottom-up UV.
// 44 / 52: sample the history at the departure point, then apply the brush.
float advect(sampler2D history, vec2 p, vec2 v, float dt, float decay,
             vec2 texel, float diffusion, float brush) {
  vec2 q = clamp(p - v * dt, 0., 1.);
  vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y);
  float avg = (texture(history,q+x).r + texture(history,q-x).r
             + texture(history,q+y).r + texture(history,q-y).r) * 0.25;
  return max(mix(texture(history,q).r, avg, diffusion) * decay, brush);
}

// 45: values of the scalar field one epsilon away from the center.
vec2 curl(float left, float right, float down, float up, float epsilon) {
  return vec2(up - down, left - right) / (2. * epsilon);
}

// 46: lap = left + right + up + down - 4 * state.
vec2 grayScott(vec2 state, vec2 lap, vec2 diffusion, float feed, float kill) {
  float reaction = state.x * state.y * state.y;
  vec2 change = vec2(feed * (1. - state.x) - reaction, reaction - (feed + kill) * state.y);
  return clamp(state + diffusion * lap + change, 0., 1.);
}

// 47: count the eight wrapped neighbors before updating.
vec2 life(vec2 state, int count, bool highLife) {
  bool birth = count == 3 || (highLife && state.r == 0. && count == 6);
  bool survive = state.r == 1. && count == 2;
  return vec2(birth || survive ? 1. : 0., max(state.r, state.g * .88));
}

// 48: iterate with stride 256, 128, ..., 1 and nearest sampling.
vec3 jumpFlood(sampler2D seeds, vec2 p, float stride) {
  vec3 best = vec3(0.);
  float nearest = 3.;
  for (int i = -1; i <= 1; ++i) {
    for (int j = -1; j <= 1; ++j) {
      vec3 candidate = texture(seeds, p + vec2(i, j) * stride / 512.).rgb;
      vec2 d = p - candidate.xy;
      if (candidate.z > .5 && dot(d,d) < nearest) {
        best = candidate;
        nearest = dot(d,d);
      }
    }
  }
  return best;
}

// 49: apply jumpFlood to both the mask and its inverse.
float signedPixels(vec2 p, vec2 insideSeed, vec2 outsideSeed, float radius) {
  return 512. * (distance(p, insideSeed) - distance(p, outsideSeed)) - radius;
}

// 50 / 51: compare two nested warps with an analytic flow field.
vec2 warp(vec2 p, float t) { return vec2(sin(12.*p.y+t), cos(9.*p.x-t)); }
vec2 nested(vec2 p, float t, float a) {
  vec2 q = p + a * warp(p,t);
  return q + .5 * a * warp(q,t);
}
vec2 velocity(vec2 p, vec2 mouse, float t) {
  vec2 q = 6. * p + vec2(t,-t), d = p - mouse;
  return vec2(sin(q.x)*cos(q.y), -cos(q.x)*sin(q.y))
       + 4. * vec2(d.y,-d.x) * exp(-20.*dot(d,d));
}

// 53: finite differences in texel units.
vec3 emboss(float left, float right, float down, float up, float depth) {
  return normalize(vec3(.5 * depth * vec2(left-right, down-up), 1.));
}

// 54 / 55: tangent and bitangent projections versus wavelength selection.
float brushed(vec3 H, vec2 T, vec2 widths) {
  vec2 q = vec2(dot(H.xy,T), dot(H.xy,vec2(-T.y,T.x))) / widths;
  return exp(-dot(q,q));
}
vec3 foil(vec3 V, vec2 T, float spacing, float bandwidth) {
  float nm = spacing * abs(dot(V.xy,T));
  vec3 z = (nm - vec3(620.,530.,460.)) / bandwidth;
  return exp(-z*z);
}

// 56 / 57 / 59: differentiate the continuous phase before wrapping it.
float logPhase(vec2 d, float t) { return log2(max(length(d), .0001)) + .5*t; }
float adaptiveLine(float q, float halfWidth) {
  float f = max(fwidth(q), .0001);
  float d = abs(fract(q + .5) - .5);
  float line = 1. - smoothstep(halfWidth-.5*f, halfWidth+.5*f, d);
  return mix(line, 2.*halfWidth, smoothstep(.25,.75,f));
}
vec2 portal(vec2 d, float scale) { return scale * vec2(d.x,-d.y) / max(dot(d,d), .0001); }

// 58: cumulative area works for negative coordinates as well.
float area(float q, float a) { return floor(q)*a + min(fract(q),a); }
float pulse(float q, float duty) {
  float w = max(fwidth(q), .0001);
  return clamp((area(q+.5*w,duty) - area(q-.5*w,duty))/w, 0., 1.);
}

// 60 / 61: contour coordinate and signed wave amplitude.
float lame(vec2 d, float n) {
  vec2 powers = pow(abs(d), vec2(n));
  return pow(powers.x + powers.y, 1./n);
}
float packet(float r, float radius, float sigma, float k, float phase) {
  float d = r - radius;
  return exp(-.5*d*d/(sigma*sigma)) * cos(k*d + phase);
}

// 12.29: directional Gaussian and cosine palette in the plane.
vec3 directional(vec2 p, vec2 mouse, float angle, float anisotropy, float frequency, float strength) {
  vec2 T = vec2(cos(angle), sin(angle)), d = p - mouse;
  float u = dot(d,T), v = dot(d,vec2(-T.y,T.x));
  float highlight = exp(-u*u*anisotropy*anisotropy - 2.*v*v);
  vec3 spectrum = .5 + .5*cos(u*frequency + 2.*v + vec3(0.,2.094395,4.18879));
  return .045 + highlight*(.15 + strength*spectrum);
}

// 12.30: compare tangential × radial scale with a centered difference.
vec2 membrane(vec2 d, float k, float r2) {
  return d * (1. - k * exp(-dot(d,d) / r2));
}
float membraneGrid(vec2 p) {
  vec2 lines = abs(cos(70. * p));
  return pow(max(lines.x, lines.y), 24.);
}
vec3 jacobianView(vec2 p, vec2 mouse, float k, float radius, float h,
                  float spread, bool numerical, int mode) {
  vec2 d = p - mouse, x = vec2(h, 0.), y = x.yx;
  float r2 = radius * radius, t = dot(d,d) / r2;
  float e = exp(-t), s = 1. - k * e;
  float analytic = s * (s + 2. * k * e * t);
  vec2 dx = (membrane(d+x,k,r2) - membrane(d-x,k,r2)) / (2.*h);
  vec2 dy = (membrane(d+y,k,r2) - membrane(d-y,k,r2)) / (2.*h);
  float estimate = dx.x * dy.y - dx.y * dy.x;
  float detJ = numerical ? estimate : analytic;
  float glow = clamp((1. / max(abs(detJ), .1) - 1.) * .6, 0., 1.);
  vec3 base = vec3(.025,.035,.07);
  vec2 q = mouse + d*s, shift = d*e*spread;
  float g = membraneGrid(q);
  vec3 surface = base + g * vec3(.09,.13,.19);
  if (mode == 1) return surface;
  if (mode == 2) {
    if (detJ < 0.) return vec3(1.,.04,.46);
    vec3 tint = detJ < 1. ? vec3(.08,.75,1.) : vec3(1.,.37,.06);
    return mix(base, tint, min(3.*abs(1.-detJ), 1.));
  }
  if (mode == 3) return base + .85*vec3(membraneGrid(q+shift),g,membraneGrid(q-shift));
  if (mode == 4) return vec3(min(100.*abs(estimate-analytic), 1.));
  return surface + glow * vec3(.55,.76,.85);
}

// Day 62. Use pulse = 1 for a static wire or 1 + .4*sin(3*t).
vec3 crystal(vec2 uv, vec2 mouse, float density, float width, float glow,
             float pulse, bool pixels, bool debugRGB) {
  vec2 tiled = uv*density, p = fract(tiled);
  float sum = p.x+p.y, side = step(1.,sum);
  vec3 bary = mix(vec3(1.-sum,p),vec3(sum-1.,1.-p),side);
  vec3 aa = max(fwidth(vec3(tiled.x+tiled.y,tiled)),vec3(.00001))*width*pulse/.04;
  vec3 edges = smoothstep(.5*aa,1.5*aa,bary);
  float edge = pixels ? 1.-min(edges.x,min(edges.y,edges.z))
                      : 1.-smoothstep(0.,width*pulse,min(bary.x,min(bary.y,bary.z)));
  float shade = .04 + .04*sin(dot(floor(tiled),vec2(1.8,2.3))+side*2.);
  return debugRGB ? bary : vec3(.025,.035,.08)+bary*vec3(.13,.19,.24)
         + shade + edge*exp(-5.*distance(uv,mouse))*glow*pulse;
}

// 01.01. Automatic mode uses n = vec2(2.5 + 2*sin(t)), angle = .15*t.
vec3 organicSurface(vec2 uv, vec2 mouse, vec2 n, float angle, float aspect, float softness, bool pixels) {
  float c = cos(angle), s = sin(angle);
  vec2 q = mat2(c,-s,s,c)*((uv-.5)*3.);
  q.x /= aspect;
  vec2 powers = pow(abs(q),n);
  float f = powers.x+powers.y-1., d = f/max(fwidth(f),.00001);
  float mask = 1.-(pixels ? smoothstep(-.5,.5,d) : smoothstep(-softness,softness,f));
  float edge = pixels ? 1.-smoothstep(1.,2.,abs(d)) : exp(-15.*abs(f));
  vec3 fill = vec3(.10,.16,.27)+vec3(.36,.39,.42)*exp(-4.*distance(uv,mouse));
  return vec3(.018,.025,.045)+mask*fill+edge*vec3(.18,.24,.30);
}

// 01.02. Pass (mouse - .5)*2 or vec2(cos(time),sin(time)) as direction.
// Use a bottom-up sampler and select clamp or repeat on the texture.
vec3 mobiusView(vec2 uv, vec2 direction, float strength, float density,
                int pattern, sampler2D illustration) {
  vec2 z = (uv - .5)*3., c = direction*strength;
  vec2 b = vec2(1. + c.x*z.x - c.y*z.y, c.x*z.y + c.y*z.x);
  float norm2 = dot(b,b);
  vec2 w = vec2(dot(z,b), z.y*b.x - z.x*b.y) / max(norm2,.0001);
  float fade = smoothstep(0.,.25,norm2);
  if (pattern == 2) return texture(illustration, w/3. + .5).rgb * fade;
  float k = 3.14159265*density;
  vec2 lines = abs(cos(w*k));
  float shape = pattern == 1 ? abs(cos(length(w)*k)) : max(lines.x,lines.y);
  return (vec3(.025,.035,.065) + vec3(.44,.64,.78)*pow(shape,18.))*fade;
}
