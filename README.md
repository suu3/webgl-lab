# WebGL Lab

```sh
npm install
npm run dev
```

상단 메뉴에서 레슨을 선택한다. 기본 화면은 Week 02 · Breathing Halo다.

| Day | 학습 내용 |
| --- | --- |
| 1 · UV | UV 좌표를 색상으로 표현하며 `0~1` 좌표계와 픽셀 색상 출력을 이해한다. |
| 2 · Distance | `distance()`로 중심까지의 거리를 구하고 방사형 그라데이션을 만든다. |
| 3 · Smoothstep | 거리 값에 `smoothstep()`을 적용해 경계가 부드러운 원을 만든다. |
| 4 · SDF Rings | `abs(length(p) - radius)`로 링을 만들고 두께·경계·발광을 조절한다. |
| 5 · Time | `sin`, `cos`, `time`으로 두 링을 맥동시킨다. 속도와 진폭의 차이를 익힌다. |
| 6 · Patterns | `fract`로 UV를 타일링하고 `mod`로 시간을 반복한다. 타일 수와 링·채운 원을 바꿔 본다. |
| 7 · Rotation | 중심을 원점으로 옮기고 `rotateUV()`로 사각형을 회전한다. 세로 비율과 회전 방향을 바꿔 본다. |
| 8 · Polar | `length`와 `atan`으로 거리·각도를 구해 꽃잎을 만든다. 꽃잎 수·회전·`pow`로 날카로움을 조절한다. |
| 9 · Noise | `floor`, `fract`, `mix`, `smoothstep`으로 3D Value Noise를 만들고 링을 변형한다. 강도·공간 주파수·속도를 바꿔 본다. |
| 10 · UV Distortion | 노이즈로 UV 좌표를 움직여 수직 줄무늬를 일렁이게 한다. 강도·방향·속도와 노이즈·물결·혼합 방식을 비교한다. |
| 11 · Vertex Deformation | `positionLocal`과 `positionNode`로 80×80 격자의 실제 정점을 움직인다. 진폭·주파수·속도·방향과 파도·Value Noise·혼합을 비교한다. |
| 12 · Texture & Mouse | 이미지 텍스처를 샘플링하고 포인터 주변 UV를 물결처럼 왜곡한다. 범위·강도·주파수·속도, 방사형·수평 방향과 이동 속도 반응을 비교한다. |
| 13 · Chromatic Aberration | RGB 채널을 서로 다른 UV에서 샘플링해 색수차를 만든다. 강도·범위·방향과 가장자리·마우스 주변 적용을 비교한다. |
| 14 · Refraction Distortion | 원형 렌즈 마스크로 배경 UV를 이동한다. 확대·축소, 반지름·경계 부드러움, 마우스 이동과 테두리를 비교한다. |
| 15 · Liquid Morphing | 원형 Noise 좌표로 액체 윤곽을 움직이고 내부 왜곡·색상·두 마스크 합성을 비교한다. |
| 16 · Ripple Propagation | 클릭 지점에서 시간 기반 파동을 전파한다. 속도·수명·최근 두 파동을 비교한다. |
| 17 · Glitch & Digital Corruption | 가로줄과 시간을 양자화해 UV를 불연속적으로 이동한다. 밀도·빈도·RGB 분리를 비교한다. |
| 18 · Layered Noise & fBM | 1~4 Octave Noise를 합산하고 진폭 정규화·밀도·Turbulence를 비교한다. |
| 19 · Domain Warping | 서로 다른 두 fBM으로 입력 좌표를 뒤틀고 강도·방향·q 성분을 비교한다. |
| 20 · Flow Field | Noise를 각도로 바꿔 격자별 방향과 짧은 선의 이동을 시각화한다. |
| 21 · Curl Noise | 중앙 차분 기울기를 90도 회전하고 Gradient·Curl·흐름 강도를 비교한다. |
| 22 · Particle Advection | 200개 위치를 CPU에서 갱신한다. 속도·경계 순환·랜덤 재생성을 비교한다. |
| 23 · GPU Particle Simulation | 1,000개 위치를 TSL Compute로 초기화·갱신하고 같은 버퍼로 렌더링한다. |
| 24 · Particle Trails & Feedback | 이전 프레임을 Ping-Pong으로 누적한다. 유지율·Additive·Max·RGB 감쇠를 비교한다. |
| 25 · Bloom & Light Scattering | HDR 입자 궤적에 Bloom 후처리를 적용하고 강도·반경·밝기 임계값을 비교한다. |
| 26 · Chromatic Aberration Postprocessing | 렌더링된 장면 전체에 RGB Shift를 적용한다. 포인터 속도 반응·감쇠와 Bloom 순서를 비교한다. |
| 27 · Heat Haze & Refraction | 원형 마스크 안에서 배경 UV를 물결로 왜곡한다. 강도·속도·주파수·방향·경계를 비교한다. |
| 28 · Liquid Lens & Edge Highlight | 원형 SDF 경계에 하이라이트를 합성한다. 두께·맥동·비대칭 조명·경계 마스크를 비교한다. |
| 29 · Fresnel & Fake Glass | 3D 구체의 법선과 시선 내적으로 테두리를 밝히고 Fresnel 지수·투명도·이중 색상 하이라이트를 비교한다. |
| 30 · Thin-Film Iridescence | 시선 각도와 RGB 위상으로 무지갯빛을 만들고 가상 막 두께와 Fresnel 지수를 조절한다. |
| 31 · Layered Iridescence & Parallax | 청록·보라·분홍 UV 레이어를 합성하고 가상 깊이·시차 강도·패턴 주파수·표면 반사를 비교한다. |
| 32 · Tangent-Space Parallax Mapping | 평면 로컬 시선과 TBN을 맞춰 시차를 계산한다. 카메라·평면 회전·단일/세 레이어를 비교한다. |
| 33 · Height Map & Parallax Occlusion | 선형 높이 맵으로 단일 샘플·Steep 반복 탐색·교차점 보간 POM을 비교한다. |
| 34 · SDF Ray Marching | 가상 광선을 SDF 거리만큼 전진시켜 구체를 그리고 실루엣·Lambert 조명을 비교한다. |
| 35 · SDF Boolean & Smooth Union | 두 구체의 합집합·교집합·차집합·Smooth Union을 비교하고 포인터로 간격을 바꾼다. |
| 36 · SDF Domain Deformation | 직육면체의 샘플 좌표에 Twist·포물선 Bend를 적용하고 합성 순서·애니메이션을 비교한다. |
| 37 · Infinite Space & Domain Repetition | XZ 기둥·XYZ 구체를 반복하고 가상 카메라 전진·Fog·셀별 높이와 색상을 조절한다. |
| 38 · Soft Shadows & Ambient Occlusion | 광원 방향의 32단계 추가 광선으로 그림자를, 법선 방향 5개 샘플로 접촉 음영을 계산한다. |
| 39 · Volumetric Ray Marching | 밀도장에서 Beer-Lambert 투과율과 색상을 누적하고 50/100/200단계·Noise를 비교한다. |
| 40 · Volumetric Lighting & Light Scattering | 각 밀도 샘플에서 광원을 향해 추가 탐색하며 내부 음영·광원 방향·4/8/16단계 품질을 비교한다. |
| 41 · Phase Function & Anisotropic Scattering | HG 위상 함수로 관찰 방향별 산란을 계산한다. g·광원 회전·시점·전방/후방 혼합을 비교한다. |
| 42 · Volumetric God Rays & Light Shafts | 박스 안개에 창문 가시성을 곱해 빛기둥을 만든다. 창문 크기·십자 창틀·광원 방향·움직이는 먼지를 비교한다. |
| 43 · Temporal Feedback & Ping-Pong Buffer | 두 Render Target에 이전 색상을 저장하고 잉크·Decay·UV 이동·회전을 누적한다. |
| Day 44 · Diffusion & Advection | 주변 네 픽셀을 섞고 속도장을 거슬러 잉크를 읽습니다. 흐름을 끈 뒤 확산만 비교해 보세요. `?lesson=day44-diffusion-advection` |
| Day 45 · Curl Noise & Divergence-Free Flow | 스칼라장의 중앙차분을 90° 돌립니다. 속도장 색을 확인하고 주파수를 바꿔 연기 크기를 비교하세요. `?lesson=day45-curl-noise` |
| Day 46 · Reaction-Diffusion & Gray-Scott Model | A와 B의 반응과 확산을 반복합니다. 드래그로 B를 심고 공급률과 제거율에 따라 성장하는 무늬를 관찰하세요. `?lesson=day46-reaction-diffusion` |
| Day 47 · Cellular Automata & Conway’s Game of Life | 여덟 이웃 중 3개가 살아 있으면 탄생하고 2~3개면 생존합니다. 셀을 찍고 한 세대씩 진행해 보세요. `?lesson=day47-game-of-life` |
| Day 48 · Jump Flooding Algorithm & Dynamic Voronoi | 클릭해 시드를 추가하세요. 256에서 1까지 탐색 간격을 절반씩 줄여 최근접 좌표를 전파합니다. `?lesson=day48-jump-flooding` |
| Day 49 · Dynamic SDF & Image Morphology | 내부와 외부 거리의 차로 부호 거리를 구합니다. 커서를 좌우로 움직여 실루엣을 침식하거나 팽창시키세요. `?lesson=day49-dynamic-sdf` |
| Day 50 · Nested Domain Warping & Iridescent Flow | 마우스 주변에서 두 번 좌표를 뒤틉니다. 두 번째 변형의 강도를 0으로 줄여 색 띠를 비교하세요. `?lesson=day50-nested-warping` |
| Day 51 · Curl Field & Organic Flow | 흐름 함수의 편미분으로 속도를 만듭니다. 커서를 옮겨 잉크 띠가 휘어지는 방향을 살펴보세요. `?lesson=day51-curl-field` |
| Day 52 · Semi-Lagrangian Advection & Ink Feedback | 드래그로 그린 잉크를 이전 위치에서 다시 읽습니다. 감쇠율을 0으로 낮추고 이동만 관찰하세요. `?lesson=day52-semi-lagrangian` |
| Day 53 · Finite Difference & Ink Emboss | 잉크 밀도의 중앙차분으로 법선을 만듭니다. 잉크를 그린 뒤 빛의 방향을 뒤집어 요철을 비교하세요. `?lesson=day53-ink-emboss` |
| Day 54 · Anisotropic Specular & Brushed Metal | 반각 벡터를 두 축에 투영합니다. 폭을 같게 맞춰 원형 반사와 길쭉한 금속 광택을 비교하세요. `?lesson=day54-brushed-metal` |
| Day 55 · Diffraction Grating & Spectral Foil | 시선의 투영값으로 파장을 추정합니다. 간격과 결 방향을 바꿔 포일 위 색 띠의 움직임을 살펴보세요. `?lesson=day55-spectral-foil` |
| Day 56 · Log-Polar Mapping & Infinite Zoom | log₂(r)의 한 주기는 반지름 두 배에 해당합니다. 소실점을 옮기고 고리와 나선의 움직임을 비교하세요. `?lesson=day56-log-polar` |
| Day 57 · Screen-space Derivatives & Adaptive Antialiasing | 반복 전 위상의 fwidth로 선 폭을 조절합니다. 격자와 고리에서 중심부의 깜빡임을 비교하세요. `?lesson=day57-adaptive-aa` |
| Day 58 · Analytic Box Filtering & Periodic Pulse | 픽셀 양끝의 누적 면적 차를 폭으로 나눕니다. 밀도를 1000으로 높이면 밝기가 점유율에 가까워집니다. `?lesson=day58-box-filter` |
| Day 59 · Möbius Transformation & Conformal Portal | 복소수 역수로 격자를 원호로 휩니다. 커서 근처의 고밀도 선을 필터 전후로 비교하세요. `?lesson=day59-mobius` |
| Day 60 · Superellipse Morphing & Lamé Curves | 마우스를 좌우로 움직여 지수 n을 1에서 8로 바꿉니다. 마름모와 원, 둥근 사각형의 축 반경을 비교하세요. `?lesson=day60-superellipse` |
| Day 61 · Gaussian Wave Packets & Interference | 부호가 있는 두 파동을 합친 뒤 제곱합니다. 발원지를 겹치고 위상을 180° 바꿔 상쇄를 확인하세요. `?lesson=day61-wave-packets` |
| 12.29 · Anisotropic Diffraction Grating | 두 축에 투영한 UV로 가우시안 광택과 코사인 팔레트를 합성합니다. 마우스를 움직이며 결의 방향과 곡률을 바꿔 보세요. `?lesson=directional-diffraction` |
| 12.30 · Jacobian & Local Area Distortion | 국소 면적 변화에 따른 집광과 RGB 분리를 관찰하고 해석식과 중앙차분을 비교한다. `?lesson=jacobian` |
| Day 62 · Barycentric Coordinates & Procedural Wireframe | 삼각형의 세 가중치로 발광 모서리를 만든다. `?lesson=day62-barycentric` |
| 01.01 · Superellipse & Lamé Curve | Day 60 응용으로 채운 초타원의 자동 변형과 축별 지수를 비교한다. `?lesson=organic-superellipse` |
| 01.02 · Möbius Transformation | Day 59 응용으로 복소수 계수를 조절해 격자·동심원·일러스트를 변환한다. `?lesson=mobius-remap` |
| 응용 · 구면 회절 격자 | 구면의 홈 방향과 격자 간격에 따라 달라지는 RGB 회절 무늬를 관찰한다. |
| Week 02 · Breathing Halo | 원 → 호흡 → 링·발광으로 확장한다. `uniform`으로 시간·마우스 좌표를 전달해 포인터 근처를 변형한다. |

각 레슨은 `src/lessons/`에 있다. Day 4~43은 `index.js`가 TSL 실행본이고 GLSL 비교본이 함께 있다.
Breathing Halo는 하단에서 완성본·실습용을 선택하고 `fragment.practice.glsl`의 TODO를 채운다.

```sh
npm run build
npm test
```

Day 10은 현재 Three.js에 `snoise` export가 없어 Day 9의 3D Value Noise를 재사용한다. 왜곡 강도 0 또는 Y 방향만 선택하면 원래 수직 줄무늬를 확인할 수 있다.

Day 11은 `?lesson=day11-vertex-deformation`에서 선택한다. XY 평면의 Z좌표를 변형하며 기본 진폭은 0.18이다. 진폭 0은 평면, 속도 0은 정지한 표면이다. 대각선은 기본 주파수 8에서 `8x + 5y`를 사용한다. 격자·면 표시로 실루엣 변화를 비교할 수 있다. GLSL 비교본은 `ShaderMaterial`용이며 `uTime`, `uAmplitude`, `uFrequency`, `uSpeed`, `uDirectionY`, `uWaveAmount`, `uNoiseAmount`를 TSL 제어값과 동일하게 전달한다. 현재 `snoise` export가 없어 Day 9·10과 같은 Value Noise를 사용한다. GPU 정점 변형은 원본 position 배열이나 조명용 법선을 자동 갱신하지 않는다.

Day 12는 `?lesson=day12-texture-mouse`에서 선택한다. 저장소에 포함한 `public/textures/sample.svg`를 sRGB 텍스처로 읽으며 외부 이미지 요청은 없다. 이미지 위에서 마우스를 움직이거나 터치하면 물결이 생기고, 이미지 밖으로 나가거나 터치를 놓으면 원본으로 돌아온다. 기본 범위 0.3·강도 0.015·주파수 60·속도 6을 조절하며, 강도 0으로 원본과 비교한다. '이동 속도 + 감쇠' 모드는 포인터 이동 거리를 시간으로 나눈 속도를 최대 2로 제한하고, 멈추면 효과를 감쇠시킨다. 화면 비율을 보정해 영향 범위를 원형으로 유지하고 샘플링 UV는 0~1로 제한한다. GLSL 비교본은 `ShaderMaterial`용이며 `uTexture`와 주석에 기재된 uniform을 별도로 연결한다.

Day 13은 `?lesson=day13-chromatic-aberration`에서 선택한다. Day 12의 로컬 이미지를 재사용하며 기본 강도는 0.012다. 강도 0은 원본, 0.04는 강한 RGB 분리다. 가장자리 모드는 시작 거리 0.1에서 최대 거리 0.65까지 효과가 증가하고, 마우스 주변 모드는 포인터 범위 0.25 안에서만 효과가 나타난다. 방향은 방사형·수평으로 비교할 수 있다. 포인터 이탈·터치 종료 시 마우스 모드의 효과가 사라진다. 거리는 첨부 수식과 동일한 UV 기준이다. GLSL 비교본은 ShaderMaterial용이며 주석의 uniform을 별도로 연결한다.

Day 14는 `?lesson=day14-refraction-distortion`에서 선택한다. 기본 강도 -0.28은 확대, +0.2는 축소, 0은 원본이다. 기본 반지름 0.32·부드러움 0.1은 안쪽 0.22부터 바깥쪽 0.32까지 전환되는 마스크다. 가로형 이미지 비율을 거리 계산에 반영해 원형 렌즈를 유지한다. 원형 렌즈·이미지 전체 모드로 마스크의 역할을 비교하고 테두리 하이라이트를 켤 수 있다. 마우스 따라가기 모드는 터치도 지원하며 포인터 이탈·터치 종료 시 중앙으로 돌아온다. 실제 광선 추적 대신 한 장의 이미지 UV를 왜곡하는 근사 효과다. GLSL 비교본은 ShaderMaterial용이며 주석의 uniform을 별도로 연결한다.

Day 29~31은 각각 `?lesson=day29-fresnel-fake-glass`, `?lesson=day30-thin-film-iridescence`, `?lesson=day31-layered-iridescence`에서 선택한다. 드래그·터치로 OrbitControls 카메라를 회전하고 휠·핀치로 확대한다. 초기화는 카메라와 모든 제어값을 복원한다. 완전한 구체의 회전만으로는 법선 분포가 바뀌지 않아 Day 29·30의 무늬가 거의 동일하게 보인다.

Day 29는 기본 Fresnel 지수 3의 불투명 구체에서 시작한다. Fake Glass 1은 `fresnel * 0.75 + 0.08`의 알파를 사용한다. Day 30은 가상 막 두께 3과 RGB 위상 (0, 2.1, 4.2)을 사용하며 물리적 박막 두께나 스펙트럼 계산은 아니다. Day 31은 A 깊이 0.2·C 깊이 1을 고정하고 B 깊이만 0~1로 조절한다. B 깊이 0이어도 A·C는 움직이며, 전체 시차를 끄려면 강도를 0으로 설정한다. 기본 강도는 0.08, 주파수는 12·16·20, 표면 반사는 0.55다. 첨부 예제처럼 View Space 시선의 XY를 UV에 직접 더하며 실제 투명 볼륨이나 Tangent Space Parallax Mapping은 아니다. Noise/fBM 도전 과제는 포함하지 않는다. GLSL 비교본은 ShaderMaterial용으로 각 파일 주석의 uniform을 별도로 연결한다.

Day 27은 `?lesson=day27-heat-haze`, Day 28은 `?lesson=day28-liquid-lens`에서 선택한다. 기존 로컬 `sample.svg`를 재사용하고 이미지와 Plane의 3:2 비율을 맞춘다. 마스크 거리에는 X축 1.5배 보정을 적용해 화면에서 원형으로 유지한다. 기본 왜곡 강도 .012·주파수 35·속도 3이며 수평·수직·대각선 이동을 비교한다. 강도 0은 원본이다. 대각선은 정규화된 (1,1) 방향으로 이동한다. Day 27은 바깥 반지름 .38·경계 폭 .13, Day 28은 반지름 .3·맥동 진폭 .008·속도 1.5·경계 폭 .025·하이라이트 .75를 사용한다. Day 28의 왼쪽 위 조명은 방향 내적으로 경계를 밝히며, 경계 마스크 보기로 `abs(SDF)` 링을 확인할 수 있다. 흐름 속도 0과 맥동 진폭 0으로 정지시킨다. 초기화는 모든 설정을 복원한다. 실제 광학적 굴절이나 Fresnel 대신 2D 이미지 UV와 SDF를 사용하는 근사다. Noise/fBM 도전 과제는 포함하지 않는다. GLSL 비교본에는 주석의 uniform을 별도로 연결한다.

Day 15는 `?lesson=day15-liquid-morphing`, Day 16은 `?lesson=day16-ripple-propagation`에서 선택한다. 둘 다 기존 로컬 sRGB 이미지를 사용하고 3:2 이미지 비율에 맞춰 원형 거리의 X축을 1.5배 보정한다.

Day 15는 기본 반지름 .28·Noise 강도 .05·속도 .3·내부 왜곡 -.28·청록 혼합 .16으로 시작한다. `atan` 중심의 미정의 값을 피하고 `cos(angle), sin(angle)`을 Noise 좌표로 사용해 이음매가 이어지도록 한다. Day 9의 Value Noise를 사용한다. 한 겹/두 겹과 액체 마스크 보기를 제공하며, 두 번째 마스크는 반지름·위치·시간 속도가 다르다. `max` 합성은 영역의 합집합이며 부드러운 SDF 결합은 아니다. 실제 메시를 변형하지 않는다.

Day 16은 클릭·터치 전에는 원본을 표시한다. 기본 전파 속도 .45·파동 폭 .1·주파수 70·수명 1.5초·강도 .025이며 수명의 2/3부터 서서히 감쇠한다. 클릭 좌표는 캔버스 기준으로 변환하고 Y축을 뒤집는다. 수명이 지나면 원본으로 돌아오며, 새 클릭은 기본적으로 기존 파동을 교체한다. 두 파동 모드는 최근 두 클릭을 순환 저장하고 합산 변위를 .05 이하로 제한한다. 일시정지는 경과 시간을 멈추고, 중앙에서 파동 버튼은 키보드로도 실행할 수 있다. 파동 지우기·초기화·크기 변경 시 파동을 제거한다. 3:2 비율을 보정한 거리와 방향을 사용하므로 화면에서 원형으로 퍼진다.

Day 17~24는 메뉴 또는 다음 URL로 선택한다.

| Day | lesson 값 |
| --- | --- |
| 17 | `day17-glitch` |
| 18 | `day18-layered-noise` |
| 19 | `day19-domain-warping` |
| 20 | `day20-flow-field` |
| 21 | `day21-curl-noise` |
| 22 | `day22-particle-advection` |
| 23 | `day23-gpu-particles` |
| 24 | `day24-particle-trails` |

Day 17은 로컬 sRGB 이미지를 재사용한다. 기본 가로줄 40·Tick 12·선택 임계값 .86·UV 이동 강도 .12·RGB 분리 0이며, 모든 줄 적용과 선택한 줄 적용을 비교한다. 재생 일시정지로 특정 Tick을 고정할 수 있다. 강도 0과 RGB 분리 0은 원본이다.

Day 18~21은 현재 릴리스에 `snoise` export가 없어 Day 9와 같은 signed 3D Value Noise를 사용한다. Simplex Noise와는 시각적 특성이 다르다. Day 18은 기본 4-Octave·공간 크기 3·속도 .2로 시작하고, 실제 활성 Octave의 진폭 합으로 정규화한다. Turbulence는 각 Noise의 절댓값을 합산하며 unsigned 값으로 표시한다. 밀도·청록/분홍 팔레트를 바꿀 수 있다. Day 19는 강도 1.2·오프셋 (5.2,1.3)의 두 fBM으로 좌표를 왜곡한다. X/Y 단독 왜곡과 q.x/q.y 보기, Smoothstep 경계를 비교한다. 기본 4-Octave fBM 3회 평가로 픽셀당 Noise 평가가 12회 발생한다.

Day 20·21은 기본 12×12 격자·공간 배율 .16·선 이동 속도 .45·선 길이 .14다. 각 격자 안의 선만 움직이고 입자 위치는 누적하지 않는다. Day 20의 방향 변화 속도 기본값은 0, Day 21은 .08이다. Day 21은 차분 간격 .02의 회전 기울기를 사용하고 Gradient와 비교한다. 밝기 비교에는 정규화 전 흐름 길이를 사용한다. 선 중심 고정·두께 마스크 보기·일시정지를 제공한다.

Day 22는 첨부의 삼각함수 스칼라 필드로 Curl을 계산한다. 이는 Simplex Noise나 실제 유체 방정식이 아니다. 기본 속도 .25, 입자 200개의 위치를 CPU Float32Array에서 갱신하고 `needsUpdate`로 GPU에 전달한다. 순환은 양방향 overshoot를 보존하며 랜덤 재생성과 비교할 수 있다. WebGPU Points의 1px 제한 때문에 실행본은 BufferAttribute를 읽는 PointsNodeMaterial + Sprite 인스턴싱으로 4px 점을 그린다. GLSL 비교본은 일반 WebGL Points용이다. 짧은 LineSegments 도전 과제는 포함하지 않는다.

Day 23은 실제 WebGPU Compute가 필요하다. GPU에서 1,000개 위치를 `hash(instanceIndex)`로 초기화하고 `p += velocity * speed * deltaTime`으로 갱신한다. 기본 속도 (0.2,0.1), 배율 1이며 음수 속도도 순환한다. Curl 모드는 Day 22의 같은 스칼라 필드를 GPU에서 중앙 차분한다. 매 프레임 CPU 위치 반복문이나 위치 업로드는 없다. 같은 Storage Buffer를 Sprite 렌더링에 연결한다. WebGL 백엔드에서는 지원 안내를 표시하며 CPU로 위장 실행하지 않는다. `compute.glsl`은 GLSL ES Compute의 개념 비교본으로 WebGL ShaderMaterial에서 실행되지 않는다.

Day 24는 Day 23의 GPU 입자와 실제 Feedback Rendering을 연결한다. WebGPU가 없으면 CPU 입자 + 동일한 GPU Ping-Pong 합성을 사용한다고 화면에 표시한다. 입자 전용 RenderTarget과 두 누적 RenderTarget을 분리해 읽기/쓰기 충돌을 피한다. 모두 선형 Half-Float 텍스처이며 초기화·크기 변경 시 검은색으로 지운다. 기본 유지율 .96은 60FPS 기준이며 `pow(retention, deltaTime * 60)`으로 감쇠하고 Additive 주입량도 경과 시간으로 보정한다. 합산은 1로 제한하고 Max 합성과 RGB 감쇠 (.94,.97,.99)를 비교한다. 일시정지는 입자와 누적을 함께 멈추고, 잔상 지우기는 정지 상태에서도 동작한다. 초기화는 설정·위치·누적 텍스처를 복원한다.

Day 25는 `?lesson=day25-bloom`, Day 26은 `?lesson=day26-chromatic-postprocessing`에서 선택한다. 현재 Three.js의 `RenderPipeline`, `three/addons/tsl/display/BloomNode.js`의 `bloom()`을 사용한다. 두 레슨 모두 Day 24의 실제 누적 결과 텍스처를 후처리 입력으로 사용하며 장면을 `pass()`로 다시 렌더링하지 않는다. Bloom용 누적 밝기 상한은 HDR 8이고 최종 출력에서 ACES 톤 매핑과 색 공간 변환을 적용한다. WebGPU에서는 GPU Compute 입자, WebGL에서는 CPU 입자를 사용한다. 이동 속도 0으로 위치를 고정하고 잔상 유지율과 초기화를 조절할 수 있다.

Day 25 기본 Bloom 강도 .8·반경 .5·임계값 .7이다. Day 26은 Bloom 강도 .5·색수차 .025에서 시작한다. `TextureNode.sample()`로 R/G/B UV를 분리하고, 연산 결과는 `convertToTexture()`로 중간 텍스처에 저장해 Bloom → 색수차 / 색수차 → Bloom 순서를 전환한다. 가장자리 마스크는 거리 .1~.65이며 제거해 비교할 수 있다. 포인터 속도는 캔버스 내 정규화 좌표 이동량을 경과 시간으로 나눠 계산하고 영향은 최대 .04, 프레임별 `exp(-6 * deltaTime)`으로 감쇠한다(0.5초 후 약 5% 잔류). 최초 진입은 속도 계산에서 제외하고 이탈·터치 종료·취소 시 초기화한다. 강도 0과 포인터 반응 없음으로 색수차를 완전히 끈다. 초기화는 설정·포인터 영향·입자 위치·잔상을 복원한다. Day 25 GLSL은 밝기 추출·분리형 흐림·합성의 교육용 비교본이며 런타임 BloomNode의 다중 해상도 구현과 동일한 파이프라인은 아니다. Day 26 GLSL 입력에는 최종 누적 RenderTarget을 별도로 연결한다.

`npm test`는 CPU Curl·경계 순환·이류 계산을 검증한다. WebGPU 브라우저에서 개발 서버의 `tests/gpu.integration.js`를 import한 뒤 `checkGPU()`와 `checkFeedback()`을 호출하면 실제 버퍼 읽기와 Half-Float 픽셀 읽기로 GPU 위치 갱신·경계·초기화 및 Ping-Pong 감쇠·Max·RGB·초기화·리사이즈를 확인할 수 있다. GLSL 비교본은 실행본에 자동 연결되지 않으며 각 파일의 uniform을 별도로 전달한다.


Day 32~37은 다음 URL로 선택한다.

| Day | lesson 값 |
| --- | --- |
| 32 | `day32-tangent-parallax` |
| 33 | `day33-parallax-occlusion` |
| 34 | `day34-sdf-raymarching` |
| 35 | `day35-sdf-boolean` |
| 36 | `day36-sdf-deformation` |
| 37 | `day37-domain-repetition` |

Day 32~33은 드래그·터치로 카메라를 기울이고 휠·핀치로 확대한다. 평면 회전 슬라이더로 텍스처 축과 카메라 축의 차이를 비교한다. 메시 중심에서 카메라를 향하는 벡터를 평면 로컬 공간으로 변환하며, Plane의 TBN은 단위 축이다. 분모는 `max(V.z, .2)`로 제한한다. 이는 메시 중심의 시선 근사이며 픽셀별 TBN이나 실제 메시 변형은 아니다. 시차 강도 0 또는 정면 시선에서는 UV 이동이 사라진다. 초기화는 카메라와 모든 설정을 복원한다.

Day 32는 기본 강도 .08·깊이 .6이며 한 겹과 세 겹을 비교한다. 세 겹의 깊이는 .2 / 조절값 / 1이다. Day 33은 기본 강도 .05·16단계 Steep 탐색이며 단일 높이 샘플·Steep·교차 직전/직후를 보간하는 POM으로 전환한다. 단계는 4~32, 높이 데이터 보기로 샘플링을 확인한다. 두 레슨은 외부 이미지 대신 JS에서 생성한 동일한 128×128 결정 패턴을 사용한다. Height DataTexture는 NoColorSpace, Color DataTexture는 SRGBColorSpace다. 샘플링은 0~1에 제한하고 반복문 안에서는 명시적으로 LOD 0을 사용한다. 평면의 외곽 실루엣과 실제 그림자는 바뀌지 않는다.

Day 34~37은 하나의 정면 Plane 위에서 가상 카메라로 Ray Marching을 수행한다. 기본 탐색은 Day 34가 64단계, 나머지가 128단계이며 64/128을 전환한다. 최대 거리는 Day 34~36이 20, Day 37이 50이다. 미도달 픽셀은 배경색이며 법선은 SDF 중앙 차분으로 구한다. 포인터 반응은 기본적으로 꺼져 있으며 켜면 마우스·터치로 Day 34 구체 위치, Day 35 간격, Day 36 휘어짐, Day 37 셀 간격을 제어한다. 일시정지는 시간 진행을 멈추고 초기화는 시간·설정·구체 위치를 복원한다.

Day 34는 반지름 1이며 흰색 실루엣과 Lambert 조명을 비교한다. Day 35는 반지름 .6인 두 구체, 간격 1.3, 결합 부드러움 .4로 시작한다. Union·Intersection·Subtraction A−B·Smooth Union을 제공한다. 간격이 1.2보다 크면 교집합은 비어 있는 것이 정상이다. 이동량에는 .8을 곱한다.

Day 36은 half extents (.4, 1.2, .4)의 Box를 사용한다. 기본 Twist 1.5·Bend 0이며 Bend는 `x -= k*y*y`의 포물선 변형이다. 두 변형의 적용 순서와 `sin(time*.8)` Twist를 비교한다. 변형 강도에 따른 보수적 이동 계수로 표면 건너뛰기를 줄이지만 큰 변형과 낮은 탐색 횟수에서는 미도달 영역이 생길 수 있다.

Day 37은 `p - spacing * floor(p/spacing + .5)`로 음수 좌표도 대칭적으로 반복한다. 기본 셀 간격 2.5·전진 속도 1.5·Fog .08이며 XZ 기둥과 y=-2 바닥을 합성한다. 가상 카메라 X를 간격의 절반으로 설정해 기둥 사이 통로를 진행한다. XYZ 구체 모드와 Cell ID 기반 높이·색상 변화를 비교할 수 있다. XYZ 구체 모드에서는 높이 변화가 적용되지 않는다. 속도 0 또는 일시정지로 전진을 멈춘다.

개발 서버에서 아래 브라우저 검증을 실행하면 Day 32~37의 실제 렌더 타깃 픽셀과 GLSL 비교본 컴파일을 확인할 수 있다. `npm test`의 CPU 테스트와는 별도다.

```js
const advanced = await import('/tests/advanced.integration.js')
await advanced.checkAdvanced() // WebGPU (환경에 따라 WebGL fallback)
await advanced.checkAdvanced({ forceWebGL: true })
await advanced.checkGLSL() // Day 32~40 GLSL 비교본을 WebGL ShaderMaterial로 렌더링
```


Day 38~40은 `?lesson=day38-soft-shadows-ao`, `?lesson=day39-volumetric-raymarching`, `?lesson=day40-volumetric-lighting`으로 선택한다. 2026-12-01 수업의 Day 38~40에 이어, 2026-12-02 첨부 수업으로 Day 41을 추가했다.

Day 38은 Day 37의 반복 기둥·바닥 SDF를 재사용한다. 그림자 광선은 표면에서 법선 방향으로 .01 이동한 지점에서 시작하고, 시작 거리 .02·최대 32단계·거리 10을 사용한다. `min(visibility, hardness * h / t)`로 선명도를 조절한다(기본 8, 범위 2~32). AO는 법선 방향 .05/.10/.15/.20/.25에서 예상 거리와 SDF의 차이를 가중 합산하며 가중치는 매 단계 .6배다. 그림자는 직접광에, AO는 환경광 .15에 적용한다. 두 효과를 개별적으로 켜고 끄며 접촉부를 비교한다. 기본 광원 (-.6,.8,.4)은 셰이더에서 정규화한다. 광원 X/Y 슬라이더와 포인터 반응으로 그림자 방향을 바꾸고, 전진 속도는 기본 0이다. 초기화는 광원·시간·속도·모든 설정을 복원한다.

Day 39~40은 반지름 1의 밀도장 `max(1 - length(p), 0) * densityScale`을 사용한다. 기본 밀도 3, 색상 (.3,.7,1), 배경 (.01,.02,.04)이며 각 구간에서 `alpha = 1 - exp(-rho * stepSize)`, `C += T * alpha * color`, `T *= 1 - alpha`로 누적한다. 카메라 원점은 (0,0,3), 전체 탐색 거리는 5, 샘플 수는 50/100/200이다. 투과율 .01 미만에서 조기 종료한다. 밀도 0은 배경이고 샘플 수를 바꿔도 탐색 거리를 유지한다. Noise 혼합은 기본 0이며 기존 signed 3D Value Noise를 0~1로 바꿔 밀도를 변조한다. Noise 속도 0 또는 일시정지로 분포 변화를 멈춘다. 포인터 반응을 켜면 Day 39는 밀도를 조절하고 Day 40은 광원을 이동한다.

Day 40은 밀도가 있는 구간에서만 추가 광원 탐색을 수행한다. 최대 거리 2를 고정하고 Light Steps 4/8/16(기본 8)로 광학적 깊이 `sum(rho * lightStepSize)`를 누적한다. `exp(-opticalDepth)`를 광원 투과율로 사용하며 볼륨 색상에 `.1 + .9 * lightT`를 곱한다. 내부 음영을 끄면 Day 39와 같은 색상 합성이다. 광원 기본값은 (-.6,.8,.5)이며 Z는 .1 이상으로 제한해 영벡터를 피한다. 두 볼륨 레슨은 중첩 반복 비용을 줄이기 위해 픽셀 비율을 1로 제한한다. 물리적 다중 산란, Phase Function, 실제 밀도 상태 저장은 포함하지 않는다. GLSL 비교본의 uniform은 각 파일 주석대로 별도로 연결한다.

```js
const lighting = await import('/tests/lighting.integration.js')
await lighting.checkLighting() // WebGPU 또는 환경의 WebGL fallback
await lighting.checkLighting({ forceWebGL: true })
// 그림자/AO, 밀도 0, 샘플 수별 불투명도, Noise, 내부 음영과 광원 방향 검사
await (await import('/tests/advanced.integration.js')).checkGLSL() // Day 32~40
```

Day 41은 `?lesson=day41-anisotropic-scattering`에서 선택한다. Day 40의 밀도장·Beer–Lambert 합성·광원 탐색을 재사용하고, 상대 HG 위상 함수 `(1 - g²) / max(1 + g² - 2g cosθ, .0001)^1.5`를 적용한다. `rd`는 카메라에서 안개로, `lightDir`은 샘플에서 광원으로 향한다. 따라서 `dot(rd, lightDir)`가 +1에 가까운 역광에서 양수 g의 전방 산란이 강해진다.

기본 g는 .5이며 -.8~.8을 조절한다. g = -.6 / 0 / .6을 비교하고, 광원 자동 회전을 끈 뒤 시작 각도를 0°(구름 뒤)와 180°(카메라 쪽)로 바꿔 본다. 자동 회전은 초당 25°이며 일시정지로 멈춘다. 광원 높이 기본값은 .2다. 시점 각도와 포인터 반응으로 카메라를 구름 주위로 회전시킬 수도 있다. 전방/후방 혼합은 `mix(HG(cosθ, g), HG(cosθ, -.3), 후방 비율)`이고 기본 비율은 0이다. 실습 C는 g = .6, 후방 비율 = .25로 설정한다.

표시용 산란 강도는 혼합 후 최대 5로 제한하고 `.08 + .5 * lightT * phase`를 볼륨 색상에 곱한다. `4π` 정규화를 생략한 시각적 비교이며 물리적 다중 산란 모델은 아니다. 내부 음영을 끄면 광원 감쇠만 제거하며 위상 함수는 유지한다. 초기화는 시간·광원·시점·모든 조절값을 복원한다. GLSL 비교본에는 파일 주석의 uniform을 별도로 연결한다. 기존 `checkGLSL()` 검사 대상도 Day 41까지 확장했다. 이번 작업에서는 브라우저 실행 검증을 생략했다.


Day 42는 `?lesson=day42-volumetric-god-rays`에서 선택한다. `z=1.5`의 가상 벽과 광선의 교차점 `q=p+L*((1.5-p.z)/L.z)`를 계산하고, 창문 영역을 통과한 직접광만 안개에 더한다. 안개는 반크기 (1.5,1.5,1)의 박스이며 모든 밀도 샘플은 벽 뒤에 있다. 가상 카메라 (0,0,-3)는 +Z를 바라보고, 광원 방향은 샘플에서 광원으로 향한다. 실제 화면 전체 Plane의 카메라와는 별개다.

기본 밀도 .8·창문 반너비 .3·반높이 .5·광원 방향 (-.6,.35,1)·g .5·Noise 혼합 .35·속도 .3이다. 창문 크기를 0으로 줄이면 직접광이 차단되고 주변광 .02는 남는다. 십자 창틀은 교차점의 X/Y 중앙을 차폐해 통로를 네 개로 나누며, 창문 차폐를 끄면 전체 조명과 비교할 수 있다. 광원 Z는 .1~1로 제한해 벽을 향하는 방향을 유지한다. 포인터·터치 반응을 켜면 광원 X/Y를 조절한다. Noise는 기존 signed 3D Value Noise를 사용하며 별도 입자 메시가 아니다. 시선 탐색 거리 6, 광원 탐색 거리 5를 샘플 수와 무관하게 유지한다. 내부 음영을 꺼도 창문 차폐와 위상 함수는 유지한다. 일시정지는 먼지의 시간만 멈추며 초기화는 시간과 모든 제어값을 복원한다.

위상 함수는 Day 41과 같은 상대 HG이며 최대 5로 제한한다. 실행본은 기존 WebGPURenderer + TSL이며 GLSL 비교본은 uniform을 별도로 연결한다. `checkGodRays()`는 실제 렌더 타깃 픽셀로 창문 닫기·창틀 차폐·광원 이동·시간에 따른 먼지·밀도 0을 검사한다. `checkGLSL()`에도 Day 42를 포함한다. 텍스트 마스크를 사용하는 〈빛의 검열〉은 후속 응용 아이디어다.


Day 43은 `?lesson=day43-temporal-feedback`에서 선택한다. 두 Half-Float Render Target을 검은색으로 초기화하고, Feedback Scene에서 이전 텍스처 × Decay + 현재 브러시를 다른 타깃에 기록한다. Display Scene은 방금 쓴 텍스처를 표시한다. 두 Scene과 Plane은 하나의 OrthographicCamera를 공유하며, 매 프레임 읽기/쓰기 타깃을 교환한다. Day 24의 입자 입력 타깃과 달리 브러시를 직접 합성하므로 Render Target은 두 개다.

기본 Decay .98·브러시 안쪽 반지름 .01/바깥 .04·잉크 RGB (.2,.5,1)이다. 마우스가 Canvas 안에서 한 번 움직이면 정지 상태에서도 잉크가 쌓이며, 이탈·창 포커스 상실·터치 종료/취소 시 입력을 멈춘다. 중앙에 잉크 버튼으로 키보드 입력도 가능하다. Decay .9~.995와 이전 UV Y 이동 ±.005·회전 ±.02rad를 조절한다. UV 이동/회전은 현재 브러시가 아닌 과거 텍스처에만 적용한다. 양의 Y 샘플 오프셋은 흔적을 화면 아래로, 양의 샘플 회전은 흔적을 시계 방향으로 이동시킨다. 화면 밖 샘플은 검은색으로 처리해 가장자리 색상이 늘어지는 것을 막는다.

제어값은 60FPS 기준이며 `pow(decay, dt*60)`으로 감쇠하고 입력·UV 이동·회전도 경과 시간으로 보정한다. UV 재샘플링의 보간 때문에 이동/회전 결과가 모든 프레임률에서 정확히 같지는 않다. 누적은 선형 공간에서 최대 8로 제한하고 화면에서만 색 공간을 변환한다. 일시정지는 누적과 이동을 멈추며, 잔상 지우기는 정지 상태에서도 두 버퍼를 지운다. 초기화는 제어값·입력·누적을 복원하고 해상도가 바뀌면 잔상을 지운다. 이번 레슨은 확산·Bloom을 포함하지 않으며 주변 픽셀 확산과 흐름장은 Day 44의 주제다.

`tests/temporal.integration.js`의 `checkTemporal()`은 실제 Half-Float 픽셀로 초기화·잉크 입력·.98 감쇠·시간 보정·UV 이동/회전·지우기·리사이즈를 검사한다. `fragment.glsl`은 선형 Feedback 패스의 비교본으로 uniform과 별도 타깃 교환 루프를 직접 연결하며, 화면 출력 패스에서만 색 공간 변환을 적용한다.

## Day 44~61 · 12월 실습

상단 메뉴를 아래로 스크롤하거나 표에 있는 `?lesson=...`을 개발 서버 주소 뒤에 붙인다. 캔버스는 정사각형이며 마우스와 터치 좌표를 왼쪽 아래가 원점인 UV로 변환한다. **일시정지**는 시간과 자동 갱신을 멈춘다. 정지 중에도 매개변수 변경, 시드 추가, 한 단계 진행이 가능하다. **초기화**는 제어값, 시점에 해당하는 포인터 위치, 시간과 버퍼 상태를 복원한다.

### 상태를 저장하는 실습

- **Day 44~45**에서 화면을 드래그해 잉크를 그린다. Day 44에서 확산만 선택해 확산을 0과 1로 비교한 후 소용돌이와 불규칙 흐름으로 전환한다. Day 45는 스칼라장을 네 번 읽어 중앙차분을 구하고 기울기를 90° 회전한다. 속도장 표시에서 두 성분의 부호를 색으로 확인한다.
- **Day 46**의 R과 G는 두 물질의 농도다. 기본 F/K는 0.055/0.062다. 0.035/0.065와 0.025/0.060도 비교한다. 공간 변화를 키우면 위치에 따라 F가 달라진다. 반복 횟수는 렌더 프레임당 계산 단계 수다.
- **Day 47**은 128×128 순환 격자다. 일시정지하고 글라이더를 누른 다음 한 세대를 네 번 누른다. 모양을 유지하며 대각선으로 한 칸 이동한다. HighLife에서는 이웃이 6개인 빈 셀도 탄생한다. 잔상 모드는 생존 여부와 별도로 G 채널의 흔적을 보여 준다.
- **Day 48~49**는 512×512에서 JFA로 최근접 시드를 근사한다. 한 패스에 3×3 후보를 읽고 간격을 256부터 1까지 줄인다. Day 48의 포인터 추적 모드에서는 움직이는 시드가 영역을 다시 나눈다. Day 49는 꽃 모양 이진 마스크와 그 반전에 각각 JFA를 적용한다. 내부까지의 거리에서 외부까지의 거리를 빼면 내부가 음수다. 팽창을 -10, 0, 10px로 비교한다.
- **Day 52~53**은 512×512 밀도를 역추적한다. 한 단계마다 `max(D(p−vΔt) × exp(−λΔt), brush)`를 저장한다. Day 53에서는 밀도 차분으로 법선을 만들어 조명에만 사용한다. 일시정지 후 광원 각도를 180° 돌려 경계의 명암을 비교한다.

### 좌표 변환과 필터링

- **Day 50~51**은 매 프레임 원래 패턴을 새 좌표에서 읽는다. Day 50의 두 번째 변형을 0과 1로 비교한다. Day 51의 역추적을 0으로 두면 직선 띠가 돌아온다. 회전을 음수로 바꾸면 포인터 주변에서 휘어지는 방향이 바뀐다.
- **Day 54~55**에서는 금속 표면의 광택 폭과 색 분리를 각각 다룬다. Day 54에서 두 축의 폭을 0.2로 맞춘 다음 0.08과 0.35로 바꾼다. Day 55에서는 격자 간격을 800과 1200nm로 바꾸고 각도를 90° 돌린다. RGB 세 파장에 대한 가우시안 응답을 사용한다.
- **Day 56~59**에서 반복 패턴의 경계를 비교한다. Day 56은 반지름이 절반이 될 때마다 같은 위상을 반복한다. Day 57은 반복 전 좌표의 `fwidth`로 전이 폭을 정한다. Day 58은 누적 면적 `F(q)=floor(q)×a+min(fract(q),a)`의 양끝 차를 픽셀 폭으로 나눈다. Day 59는 복소수 역수로 격자를 휘고 원점 주변을 가린다.
- **Day 60~61**에서 지수와 위상의 영향을 분리해 본다. Day 60은 수동 지수 1, 2, 8에서 세 겹 윤곽의 축 반경을 비교한다. Day 61은 발원지를 겹치고 위상차를 0°와 180°로 전환한다. 폭 σ를 바꿔도 파수는 그대로다.

### 12월 23~29일 응용·복습

[공유 대화](https://chatgpt.com/share/6b34224b-0fb0-83ee-9530-34e552598bec)의 후속 실습은 학습 기록의 분류에 따라 기존 회차와 연결했다. 12월 23일의 나선은 Day 56의 복습으로 두고 12월 31일의 무게중심 좌표 실습을 Day 62로 등록했다.

| 날짜 | 실행 위치 | 비교할 내용 |
| --- | --- | --- |
| 12.23 | Day 56 → 패턴 → 나선 | 각도를 더한 고리가 이음새 없이 연결되는지 확인한다. |
| 12.24 | Day 55 | 포일의 격자 방향과 색 띠가 함께 회전한다. |
| 12.25 | Day 54 | 두 축의 반사 폭과 금속 결 주파수를 조절한다. |
| 12.26 | Day 57 → 패턴 → 적응형 격자 | 휘어진 격자에서 필터를 끄고 켠다. Day 58의 면적 평균과 비교한다. |
| 12.27 | Day 56 → 패턴 → 무한 나선 | 일반 극좌표로 전환해 중심 근처 간격을 비교한다. |
| 12.28 | Day 61 → 형태 → 홀로그램 간섭 | 감쇠와 RGB 파수 차이를 조절한다. 파동 간섭으로 카스틱스처럼 보이는 무늬를 만든다. |
| 12.29 | 12.29 · Anisotropic Diffraction Grating | Day 54와 55의 응용이다. UV의 두 축에 방향성 가우시안과 코사인 팔레트를 합성한다. 금속 결과 곡률을 올려 비교한다. |

[TSL 시뮬레이션](src/lessons/december/simulation.js), [JFA](src/lessons/december/flood.js), [패턴](src/lessons/december/patterns.js)의 핵심 수식을 [GLSL ES 3.00 비교 함수](src/lessons/december/reference.glsl)와 함께 읽을 수 있다. GLSL 파일은 함수 모음이며 렌더 타깃 교환과 입력 전달은 실행본에서 담당한다.

개발 서버의 브라우저 콘솔에서 다음을 실행한다. [통합 테스트](tests/december.integration.js)는 각 화면의 출력과 입력·시간에 따른 픽셀 변화, 글라이더의 이동, 파동의 위상 상쇄를 검사한다. GLSL 검사는 별도로 컴파일만 확인한다.

```js
const { checkDecember, checkDecemberGLSL } = await import('/tests/december.integration.js')
await checkDecember()
await checkDecember({ forceWebGL: true })
await checkDecemberGLSL()
```

## 2026.12.30 · Jacobian & Local Area Distortion

회차 확정 전이라 날짜로 등록했다. `?lesson=jacobian`에서 포인터를 옮기면 [TSL 실습](src/lessons/december/jacobian.js)이 격자의 샘플 좌표를 바꾼다. 중심으로부터의 벡터 p, 강도 k, 반경 R에 대해 `t = dot(p,p)/R²`, `s = 1 − k exp(−t)`로 놓고 `mouse + p s`를 샘플링한다. 접선과 반지름 방향의 배율을 곱한 `detJ = s (s + 2 k t exp(−t))`가 국소 면적과 방향을 나타낸다. 빛의 집중은 `1/max(|detJ|, 0.1)`을 이용한 시각적 근사다.

1. **면적 변화**에서 강도 0은 균일하다. 기본 강도 0.55에서는 중심 면적비가 0.2025가 된다. 강도를 1보다 크게 올리면 방향이 뒤집힌 분홍색 고리가 나타난다.
2. **RGB 분리**에서 채널별 강도 차를 0과 0.04로 바꿔 격자 경계를 비교한다.
3. **행렬식**을 중앙차분으로 바꾸면 가로·세로로 ±h 떨어진 네 점에서 변환을 평가한다. **절대 오차 ×100**에서 h를 0.001에서 0.05로 늘리며 두 방식의 차이를 관찰한다.

## 2026.12.31 · Day 62 · Barycentric Coordinates & Procedural Wireframe

`?lesson=day62-barycentric`에서 각 셀을 x+y=1로 나눈다. 아래쪽 가중치는 (1−x−y, x, y), 위쪽은 (x+y−1, 1−x, 1−y)다. RGB 표시에서 합이 1인 세 성분이 꼭짓점마다 다른 색을 만든다. 결정체 표시로 돌아와 포인터를 움직이고 맥동을 켜서 선의 밝기와 두께를 변화시킨다. 밀도 5와 15에서 두께 기준을 바꿔 비교한다. 화면 픽셀 모드는 셀 경계의 불연속을 피하려고 분할 전 좌표에 `fwidth`를 적용한다.

## 2027.01.01 · Superellipse & Lamé Curve

`?lesson=organic-superellipse`는 Day 60의 윤곽 실습을 내부 채색과 포인터 조명으로 확장한다. 자동 모드는 지수 `2.5 + 2 sin(t)`와 회전각 `0.15t`를 사용한다. 공통 지수를 0.5, 1, 2, 4, 8로 바꿔 오목한 별 모양부터 둥근 사각형까지 비교한다. 축별 모드에서 X=4, Y=1.2로 설정하면 좌우·상하 대칭은 유지하면서 축마다 곡률이 달라진다. 화면 픽셀 경계는 `f = |x|^nx + |y|^ny − 1`을 `max(fwidth(f), 0.00001)`로 나눠 전이 폭을 보정한다.

두 레슨의 [TSL 실행본](src/lessons/december/wireframe.js)과 [GLSL 비교 함수](src/lessons/december/reference.glsl)는 위의 `checkDecember`와 `checkDecemberGLSL` 검사 대상에 포함된다.

## 2027.01.02 · Möbius Transformation

`?lesson=mobius-remap`에서 Day 59의 복소수 역수를 분수 변환으로 확장한다. `z = 3(uv − 0.5)`, `c = 2(마우스 − 0.5) × 강도`로 두고 `w = z/(1 + cz)`를 계산한다. 분모의 켤레를 곱한 뒤 제곱 크기를 최소 0.0001로 제한하고 특이점 부근을 어둡게 한다.

1. 포인터를 중앙으로 옮기거나 강도를 0으로 설정하면 원래 격자가 보인다. 기본 강도 0.65에서 동심원으로 전환하고 포인터를 움직여 간격을 비교한다.
2. 자동 회전은 `c = 강도 × (cos(t), sin(t))`를 사용한다. 일시정지하면 같은 변환에서 패턴을 바꿀 수 있다.
3. 일러스트는 [기존 이미지](public/textures/sample.svg)를 `w/3 + 0.5`에서 샘플링한다. 범위를 벗어난 좌표에서 고정은 끝 색을 늘리고 반복은 그림을 다시 이어 붙인다. 밀도는 격자와 동심원에만 적용된다.

[TSL 실행본](src/lessons/december/mobius.js)과 [GLSL 비교 함수](src/lessons/december/reference.glsl)의 검사는 `checkDecember`와 `checkDecemberGLSL`에 포함된다.

## 응용 · 구면 회절 격자

기존 구체 실습은 별도 응용으로 유지한다. 개발 서버에서 `?lesson=anisotropic-diffraction-grating`을 연다. 구체를 드래그하면 시점이 바뀌고 휠·핀치로 확대할 수 있다. 초기화는 시점과 슬라이더를 함께 복원한다.

1. 홈 각도를 0°에서 90°로 바꾼다. 0°에서는 홈이 경선을 따라가며 색이 가로 방향으로 변한다. 90°에서는 색이 세로 방향으로 변한다.
2. 격자 간격을 800 → 1600 → 3200 nm로 늘린다. 같은 각도 범위 안에서 밝은 띠가 더 자주 반복된다.
3. 이방성을 0으로 낮춰 홈 방향으로 퍼지는 빛을 관찰한다. 이때도 홈을 가로지르는 방향의 색 분리는 남는다. 회절 강도를 0으로 낮추면 바탕 금속만 남는다.
4. 광원 방위각을 바꾸며 세 색이 겹쳐 흰색으로 보이는 0차 반사 위치를 찾는다.

월드 공간에서 표면에서 광원과 카메라로 향하는 단위 벡터를 L, V로 둔다. 홈에 수직인 접선 A와 홈을 따르는 접선 G를 만든다. 광로차를 `간격 × abs(dot(L + V, A))`로 두고, 650·530·460 nm 각각의 정수배 근처에서 밝아지도록 코사인 곡선을 사용한다. `exp(-12 × 이방성 × dot(L + V, G)²)`로 홈 방향의 어긋남에 따라 감쇠한다. RGB 세 파장에 기반한 시각적 근사이며 극점에서는 접선이 불안정해 회절광을 줄인다.

실행본은 Three.js TSL이고 GLSL 비교본은 ShaderMaterial용이다. 개발 서버의 브라우저 콘솔에서 아래 두 검사를 실행하면 각 슬라이더가 실제 픽셀을 바꾸는지 확인하고 기본 화면을 GLSL과 비교한다.

```js
const { checkGrating } = await import('/tests/grating.integration.js')
await checkGrating()
await checkGrating({ forceWebGL: true })
```
