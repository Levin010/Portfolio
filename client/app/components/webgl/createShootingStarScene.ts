import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

export type ShootingStarSceneQuality = "desktop" | "tablet" | "mobile";

type CreateShootingStarSceneOptions = {
  canvas: HTMLCanvasElement;
  height: number;
  pixelRatio: number;
  quality: ShootingStarSceneQuality;
  width: number;
};

type QualitySettings = {
  backgroundStars: number;
  pixelRatioCap: number;
  shootingStars: number;
};

type ShootingStar = {
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  streakLength: number;
  z: number;
};

const QUALITY_SETTINGS: Record<ShootingStarSceneQuality, QualitySettings> = {
  desktop: {
    backgroundStars: 1700,
    pixelRatioCap: 1.5,
    shootingStars: 40,
  },
  tablet: {
    backgroundStars: 1700,
    pixelRatioCap: 1.35,
    shootingStars: 50,
  },
  mobile: {
    backgroundStars: 1400,
    pixelRatioCap: 1.2,
    shootingStars: 50,
  },
};

const TWO_PI = Math.PI * 2;

const createRandom = (seed: number) => {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const setColor = (
  target: Float32Array,
  offset: number,
  color: THREE.Color,
  intensity = 1,
) => {
  target[offset] = color.r * intensity;
  target[offset + 1] = color.g * intensity;
  target[offset + 2] = color.b * intensity;
};

const starVertexShader = `
  attribute float aSize;
  attribute float aSparkle;
  attribute float aTwinkle;
  attribute vec3 color;
  uniform float uPixelRatio;
  uniform float uTime;
  varying float vAlpha;
  varying float vDepthFade;
  varying float vSparkle;
  varying vec3 vColor;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.78 + 0.22 * sin(uTime * aTwinkle + position.x * 2.7 + position.y);
    float perspective = clamp(15.0 / max(2.0, -viewPosition.z), 0.62, 2.3);
    gl_PointSize = aSize * uPixelRatio * perspective;
    gl_Position = projectionMatrix * viewPosition;
    vAlpha = twinkle;
    vDepthFade = mix(0.38, 1.0, 1.0 - smoothstep(9.0, 33.0, -viewPosition.z));
    vSparkle = aSparkle;
    vColor = color;
  }
`;

const starFragmentShader = `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vDepthFade;
  varying float vSparkle;
  varying vec3 vColor;

  void main() {
    vec2 point = gl_PointCoord - 0.5;
    float radius = length(point);
    float softGlow = 1.0 - smoothstep(0.08, 0.5, radius);
    float core = 1.0 - smoothstep(0.0, 0.105, radius);
    float horizontalRay = 1.0 - smoothstep(0.0, 0.026, abs(point.y));
    float verticalRay = 1.0 - smoothstep(0.0, 0.026, abs(point.x));
    float rayFalloff = 1.0 - smoothstep(0.07, 0.5, max(abs(point.x), abs(point.y)));
    float sparkle = (horizontalRay + verticalRay) * rayFalloff * vSparkle;
    float alpha = (
      softGlow * 0.78 +
      core * 1.16 +
      sparkle * 0.92
    ) * vAlpha * vDepthFade * uOpacity;

    if (alpha < 0.018) {
      discard;
    }

    gl_FragColor = vec4(vColor, alpha);
  }
`;

const atmosphereVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  uniform float uOpacity;
  uniform float uPhase;
  uniform float uScale;
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 point) {
    vec2 cell = floor(point);
    vec2 local = fract(point);
    vec2 curve = local * local * (3.0 - 2.0 * local);
    float a = hash(cell);
    float b = hash(cell + vec2(1.0, 0.0));
    float c = hash(cell + vec2(0.0, 1.0));
    float d = hash(cell + vec2(1.0, 1.0));
    return mix(mix(a, b, curve.x), mix(c, d, curve.x), curve.y);
  }

  float fbm(vec2 point) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int octave = 0; octave < 5; octave++) {
      value += noise(point) * amplitude;
      point = point * 2.03 + 9.4;
      amplitude *= 0.5;
    }

    return value;
  }

  void main() {
    vec2 point = vUv - 0.5;
    point.x *= 1.55;
    vec2 drift = vec2(uTime * 0.012, -uTime * 0.008);
    float broadMist = fbm(point * 2.1 * uScale + drift + uPhase);
    float fineMist = fbm(point * 5.3 * uScale - drift * 1.4 + uPhase * 0.7);
    float radialVeil = 1.0 - smoothstep(0.05, 0.86, length(point));
    float cloud = smoothstep(0.36, 0.82, broadMist * 0.72 + fineMist * 0.38);
    float centralDepth = 1.0 - smoothstep(0.0, 0.45, length(point - vec2(0.08, 0.02)));

    vec3 navy = vec3(0.004, 0.028, 0.075);
    vec3 deepBlue = vec3(0.012, 0.12, 0.29);
    vec3 skyBlue = vec3(0.04, 0.42, 0.8);
    vec3 cyan = vec3(0.04, 0.72, 0.9);
    vec3 color = mix(navy, deepBlue, broadMist);
    color = mix(color, skyBlue, cloud * 0.56);
    color = mix(color, cyan, fineMist * cloud * 0.22);

    float alpha = (
      broadMist * 0.12 +
      cloud * 0.18 +
      centralDepth * 0.1
    ) * radialVeil * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

const trailVertexShader = `
  attribute float aAlong;
  attribute float aNearFlash;
  attribute float aSide;
  attribute vec3 color;
  varying float vAlong;
  varying float vNearFlash;
  varying float vSide;
  varying vec3 vColor;

  void main() {
    vAlong = aAlong;
    vNearFlash = aNearFlash;
    vSide = aSide;
    vColor = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const trailFragmentShader = `
  varying float vAlong;
  varying float vNearFlash;
  varying float vSide;
  varying vec3 vColor;

  void main() {
    float softEdge = 1.0 - smoothstep(0.3, 1.0, abs(vSide));
    float taperedTail = pow(smoothstep(0.0, 1.0, vAlong), 1.65);
    float luminousSpine = 1.0 - smoothstep(0.0, 0.22, abs(vSide));
    float headBloom = pow(smoothstep(0.72, 1.0, vAlong), 2.2);
    float alpha = (
      softEdge * (0.08 + taperedTail * 0.72) +
      luminousSpine * taperedTail * 0.5 +
      headBloom * vNearFlash * 0.34
    );

    if (alpha < 0.015) {
      discard;
    }

    gl_FragColor = vec4(vColor, alpha);
  }
`;

const createStarMaterial = (
  pixelRatio: number,
  opacity: number,
  materials: THREE.Material[],
) => {
  const material = new THREE.ShaderMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fragmentShader: starFragmentShader,
    transparent: true,
    uniforms: {
      uOpacity: { value: opacity },
      uPixelRatio: { value: pixelRatio },
      uTime: { value: 0 },
    },
    vertexShader: starVertexShader,
  });
  materials.push(material);
  return material;
};

const createBackgroundStarGeometry = (
  count: number,
  random: () => number,
  geometries: THREE.BufferGeometry[],
) => {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const twinkles = new Float32Array(count);
  const sparkles = new Float32Array(count);
  const cyan = new THREE.Color(0x79e8ff);
  const skyBlue = new THREE.Color(0x79bfff);
  const electricBlue = new THREE.Color(0x258dff);
  const slateWhite = new THREE.Color(0xe3f1f8);
  const clusterCenters = [
    new THREE.Vector2(-5.8, 2.8),
    new THREE.Vector2(5.4, -2.2),
    new THREE.Vector2(8.2, 3.4),
  ];

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3;
    const isClustered = random() < 0.24;

    if (isClustered) {
      const cluster =
        clusterCenters[Math.floor(random() * clusterCenters.length)];
      const clusterAngle = random() * TWO_PI;
      const clusterRadius = Math.pow(random(), 1.8) * 3.4;
      positions[offset] =
        cluster.x + Math.cos(clusterAngle) * clusterRadius + 0.7;
      positions[offset + 1] =
        cluster.y + Math.sin(clusterAngle) * clusterRadius * 0.58;
    } else {
      const angle = random() * TWO_PI;
      const radius = 0.35 + Math.pow(random(), 0.62) * 15;
      positions[offset] = Math.cos(angle) * radius + 0.7;
      positions[offset + 1] = Math.sin(angle) * radius * 0.62;
    }

    positions[offset + 2] = -2.5 - random() * 24;

    const colorChoice = random();
    const color =
      colorChoice > 0.84
        ? slateWhite
        : colorChoice > 0.58
          ? cyan
          : colorChoice > 0.23
            ? skyBlue
            : electricBlue;
    setColor(colors, offset, color, 0.82 + random() * 1.02);

    const prominent = random() > 0.9;
    sizes[index] = prominent ? 7.2 + random() * 7 : 2.1 + random() * 4.2;
    twinkles[index] = 0.45 + random() * 2.1;
    sparkles[index] = prominent ? 0.85 + random() * 0.4 : 0;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkles, 1));
  geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));
  geometries.push(geometry);
  return geometry;
};

export const createShootingStarScene = ({
  canvas,
  height,
  pixelRatio,
  quality,
  width,
}: CreateShootingStarSceneOptions) => {
  const settings = QUALITY_SETTINGS[quality];
  const random = createRandom(20260728);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: quality !== "mobile",
    canvas,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = quality === "mobile" ? 1.02 : 1.12;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(pixelRatio, settings.pixelRatioCap));
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, width / Math.max(height, 1), 0.1, 80);
  camera.position.set(0.55, 0, 7.5);
  camera.lookAt(0.55, 0, -9);

  const composer =
    quality === "mobile" ? null : new EffectComposer(renderer);
  const renderPass = composer ? new RenderPass(scene, camera) : null;
  const bloomPass = composer
    ? new UnrealBloomPass(
        new THREE.Vector2(width, height),
        quality === "desktop" ? 0.76 : 0.58,
        0.52,
        0.54,
      )
    : null;
  const outputPass = composer ? new OutputPass() : null;

  if (composer && renderPass && bloomPass && outputPass) {
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
  }

  const atmosphereLayers: {
    material: THREE.ShaderMaterial;
    mesh: THREE.Mesh;
    scrollDrift: number;
  }[] = [];

  const addAtmosphereLayer = ({
    height: layerHeight,
    opacity,
    phase,
    scale,
    scrollDrift,
    width: layerWidth,
    z,
  }: {
    height: number;
    opacity: number;
    phase: number;
    scale: number;
    scrollDrift: number;
    width: number;
    z: number;
  }) => {
    const material = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      uniforms: {
        uOpacity: { value: opacity },
        uPhase: { value: phase },
        uScale: { value: scale },
        uTime: { value: 0 },
      },
      vertexShader: atmosphereVertexShader,
    });
    const geometry = new THREE.PlaneGeometry(layerWidth, layerHeight);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0.6, 0, z);
    scene.add(mesh);
    geometries.push(geometry);
    materials.push(material);
    atmosphereLayers.push({ material, mesh, scrollDrift });
  };

  addAtmosphereLayer({
    height: 25,
    opacity: 0.72,
    phase: 1.8,
    scale: 0.82,
    scrollDrift: 0.28,
    width: 43,
    z: -22,
  });
  addAtmosphereLayer({
    height: 17,
    opacity: 0.46,
    phase: 8.4,
    scale: 1.18,
    scrollDrift: 0.42,
    width: 29,
    z: -12,
  });

  if (quality !== "mobile") {
    addAtmosphereLayer({
      height: 11,
      opacity: 0.2,
      phase: 15.7,
      scale: 1.72,
      scrollDrift: 0.58,
      width: 19,
      z: -4.5,
    });
  }

  const starMaterial = createStarMaterial(pixelRatio, 0.96, materials);
  const starGeometry = createBackgroundStarGeometry(
    settings.backgroundStars,
    random,
    geometries,
  );
  const backgroundStars = new THREE.Points(starGeometry, starMaterial);
  scene.add(backgroundStars);

  const shootingStars: ShootingStar[] = Array.from(
    { length: settings.shootingStars },
    (_, index) => {
      const angle = random() * TWO_PI;
      const radius = 1.1 + Math.pow(random(), 0.72) * 8.4;

      return {
        baseX: Math.cos(angle) * radius + 0.55,
        baseY: Math.sin(angle) * radius * 0.63,
        phase: index / settings.shootingStars,
        speed: 4.2 + random() * 6.8,
        streakLength: 1.5 + random() * 3.8,
        z: -28 + random() * 30,
      };
    },
  );

  const trailPositions = new Float32Array(settings.shootingStars * 18);
  const trailColors = new Float32Array(settings.shootingStars * 18);
  const trailAlong = new Float32Array(settings.shootingStars * 6);
  const trailNearFlash = new Float32Array(settings.shootingStars * 6);
  const trailSides = new Float32Array(settings.shootingStars * 6);
  const headPositions = new Float32Array(settings.shootingStars * 3);
  const headColors = new Float32Array(settings.shootingStars * 3);
  const headSizes = new Float32Array(settings.shootingStars);
  const headTwinkles = new Float32Array(settings.shootingStars);
  const headSparkles = new Float32Array(settings.shootingStars);
  headTwinkles.fill(1.4);
  headSparkles.fill(0.55);

  for (let index = 0; index < settings.shootingStars; index += 1) {
    const vertexOffset = index * 6;
    trailAlong.set([0, 0, 1, 1, 0, 1], vertexOffset);
    trailSides.set([-1, 1, -1, -1, 1, 1], vertexOffset);
  }

  const trailGeometry = new THREE.BufferGeometry();
  trailGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(trailPositions, 3),
  );
  trailGeometry.setAttribute("color", new THREE.BufferAttribute(trailColors, 3));
  trailGeometry.setAttribute(
    "aAlong",
    new THREE.BufferAttribute(trailAlong, 1),
  );
  trailGeometry.setAttribute(
    "aNearFlash",
    new THREE.BufferAttribute(trailNearFlash, 1),
  );
  trailGeometry.setAttribute(
    "aSide",
    new THREE.BufferAttribute(trailSides, 1),
  );
  geometries.push(trailGeometry);

  const trailMaterial = new THREE.ShaderMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fragmentShader: trailFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    vertexShader: trailVertexShader,
  });
  materials.push(trailMaterial);
  scene.add(new THREE.Mesh(trailGeometry, trailMaterial));

  const headGeometry = new THREE.BufferGeometry();
  headGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(headPositions, 3),
  );
  headGeometry.setAttribute("color", new THREE.BufferAttribute(headColors, 3));
  headGeometry.setAttribute("aSize", new THREE.BufferAttribute(headSizes, 1));
  headGeometry.setAttribute(
    "aTwinkle",
    new THREE.BufferAttribute(headTwinkles, 1),
  );
  headGeometry.setAttribute(
    "aSparkle",
    new THREE.BufferAttribute(headSparkles, 1),
  );
  geometries.push(headGeometry);

  const headMaterial = createStarMaterial(pixelRatio, 1, materials);
  scene.add(new THREE.Points(headGeometry, headMaterial));

  const debrisCount = settings.shootingStars * 2;
  const debrisPositions = new Float32Array(debrisCount * 3);
  const debrisColors = new Float32Array(debrisCount * 3);
  const debrisSizes = new Float32Array(debrisCount);
  const debrisTwinkles = new Float32Array(debrisCount);
  const debrisSparkles = new Float32Array(debrisCount);
  debrisTwinkles.fill(1.7);
  const debrisGeometry = new THREE.BufferGeometry();
  debrisGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(debrisPositions, 3),
  );
  debrisGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(debrisColors, 3),
  );
  debrisGeometry.setAttribute(
    "aSize",
    new THREE.BufferAttribute(debrisSizes, 1),
  );
  debrisGeometry.setAttribute(
    "aTwinkle",
    new THREE.BufferAttribute(debrisTwinkles, 1),
  );
  debrisGeometry.setAttribute(
    "aSparkle",
    new THREE.BufferAttribute(debrisSparkles, 1),
  );
  geometries.push(debrisGeometry);
  const debrisMaterial = createStarMaterial(pixelRatio, 0.74, materials);
  scene.add(new THREE.Points(debrisGeometry, debrisMaterial));

  const trailCyan = new THREE.Color(0x51ddff);
  const trailBlue = new THREE.Color(0x268cff);
  const trailWhite = new THREE.Color(0xdff5ff);
  const clock = new THREE.Clock(false);
  let animationRunning = false;
  let getScrollProgress: (() => number) | null = null;

  const resetShootingStar = (star: ShootingStar, index: number) => {
    const angle = random() * TWO_PI;
    const radius = 1.05 + Math.pow(random(), 0.7) * 8.8;
    star.baseX = Math.cos(angle) * radius + 0.55;
    star.baseY = Math.sin(angle) * radius * 0.63;
    star.speed = 4.2 + random() * 6.8;
    star.streakLength = 1.6 + random() * 4.2;
    star.z = -30 - random() * 13 - (index % 5) * 0.35;
  };

  const updateShootingStars = (deltaSeconds: number, elapsedSeconds: number) => {
    shootingStars.forEach((star, index) => {
      const approachBeforeUpdate = clamp((star.z + 30) / 36, 0, 1);
      const acceleration =
        0.48 + approachBeforeUpdate * approachBeforeUpdate * 2.85;
      star.z += star.speed * acceleration * deltaSeconds;

      if (star.z > 6.15) {
        resetShootingStar(star, index);
      }

      const lineOffset = index * 18;
      const trailAttributeOffset = index * 6;
      const headOffset = index * 3;
      const proximity = clamp((star.z + 28) / 34, 0, 1);
      const nearAmount = clamp((proximity - 0.78) / 0.22, 0, 1);
      const nearFlash = nearAmount * nearAmount * (3 - 2 * nearAmount);
      const atmospherePulse =
        0.86 + Math.sin(elapsedSeconds * 1.3 + star.phase * TWO_PI) * 0.14;
      const brightness =
        (0.3 + proximity * 0.94 + nearFlash * 1.55) * atmospherePulse;
      const tailZ =
        star.z -
        star.streakLength *
          (0.52 + proximity * proximity * 3.15);
      const color =
        index % 7 === 0 ? trailWhite : index % 3 === 0 ? trailCyan : trailBlue;
      const lateralDrift =
        Math.sin(elapsedSeconds * (0.34 + star.phase * 0.2) + star.phase * 17) *
        0.022 *
        (1 - proximity * 0.65);
      const currentX = star.baseX + lateralDrift;
      const currentY = star.baseY + lateralDrift * 0.36;
      const radialX = currentX - 0.55;
      const radialY = currentY;
      const radialLength = Math.max(0.001, Math.hypot(radialX, radialY));
      const halfWidth = 0.0105 + proximity * 0.018;
      const offsetX = (-radialY / radialLength) * halfWidth;
      const offsetY = (radialX / radialLength) * halfWidth;
      const tailIntensity = brightness * 0.13;
      const headIntensity = brightness * 1.48;

      const vertices = [
        [currentX - offsetX, currentY - offsetY, tailZ, tailIntensity],
        [currentX + offsetX, currentY + offsetY, tailZ, tailIntensity],
        [currentX - offsetX, currentY - offsetY, star.z, headIntensity],
        [currentX - offsetX, currentY - offsetY, star.z, headIntensity],
        [currentX + offsetX, currentY + offsetY, tailZ, tailIntensity],
        [currentX + offsetX, currentY + offsetY, star.z, headIntensity],
      ] as const;

      vertices.forEach((vertex, vertexIndex) => {
        const vertexOffset = lineOffset + vertexIndex * 3;
        trailPositions[vertexOffset] = vertex[0];
        trailPositions[vertexOffset + 1] = vertex[1];
        trailPositions[vertexOffset + 2] = vertex[2];
        setColor(trailColors, vertexOffset, color, vertex[3]);
      });

      trailNearFlash.fill(
        0.35 + nearFlash * 0.65,
        trailAttributeOffset,
        trailAttributeOffset + 6,
      );
      headPositions[headOffset] = currentX;
      headPositions[headOffset + 1] = currentY;
      headPositions[headOffset + 2] = star.z;
      setColor(headColors, headOffset, color, brightness * 1.52);
      headSizes[index] = 3.8 + proximity * 9.2 + nearFlash * 7.5;

      for (let debrisIndex = 0; debrisIndex < 2; debrisIndex += 1) {
        const debrisItemIndex = index * 2 + debrisIndex;
        const debrisOffset = debrisItemIndex * 3;
        const debrisPhase = star.phase * 41 + debrisIndex * 2.4;
        const debrisDistance =
          star.streakLength *
          (0.36 + debrisIndex * 0.28) *
          (0.72 + proximity * 1.7);
        const debrisDrift =
          Math.sin(elapsedSeconds * 2.1 + debrisPhase) *
          (0.025 + proximity * 0.052);
        debrisPositions[debrisOffset] =
          currentX + (-radialY / radialLength) * debrisDrift;
        debrisPositions[debrisOffset + 1] =
          currentY + (radialX / radialLength) * debrisDrift;
        debrisPositions[debrisOffset + 2] = star.z - debrisDistance;
        setColor(
          debrisColors,
          debrisOffset,
          color,
          brightness * (0.24 + debrisIndex * 0.08),
        );
        debrisSizes[debrisItemIndex] =
          1.15 + proximity * 2.3 + nearFlash * 1.2;
      }
    });

    trailGeometry.getAttribute("position").needsUpdate = true;
    trailGeometry.getAttribute("color").needsUpdate = true;
    trailGeometry.getAttribute("aNearFlash").needsUpdate = true;
    headGeometry.getAttribute("position").needsUpdate = true;
    headGeometry.getAttribute("color").needsUpdate = true;
    headGeometry.getAttribute("aSize").needsUpdate = true;
    debrisGeometry.getAttribute("position").needsUpdate = true;
    debrisGeometry.getAttribute("color").needsUpdate = true;
    debrisGeometry.getAttribute("aSize").needsUpdate = true;
  };

  const renderFrame = () => {
    const deltaSeconds = Math.min(clock.getDelta(), 0.05);
    const elapsedSeconds = clock.elapsedTime;
    const scrollProgress = clamp(getScrollProgress?.() ?? 0, 0, 1);
    const scrollEase = scrollProgress * scrollProgress * (3 - 2 * scrollProgress);

    updateShootingStars(deltaSeconds, elapsedSeconds);
    starMaterial.uniforms.uTime.value = elapsedSeconds;
    headMaterial.uniforms.uTime.value = elapsedSeconds;
    debrisMaterial.uniforms.uTime.value = elapsedSeconds;
    atmosphereLayers.forEach(({ material, mesh, scrollDrift }, index) => {
      material.uniforms.uTime.value = elapsedSeconds * (1 - index * 0.12);
      mesh.position.x = 0.6 - scrollEase * scrollDrift;
      mesh.position.y =
        Math.sin(elapsedSeconds * (0.018 + index * 0.006) + index) *
        (0.05 + index * 0.025);
    });

    camera.position.x = 0.55 - scrollEase * 0.42;
    camera.position.y = Math.sin(scrollProgress * Math.PI) * 0.14;
    camera.lookAt(0.55 - scrollEase * 0.34, 0, -9);

    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  };

  const start = (scrollProgressReader: () => number) => {
    getScrollProgress = scrollProgressReader;

    if (animationRunning) {
      return;
    }

    animationRunning = true;
    clock.start();
    renderer.setAnimationLoop(renderFrame);
  };

  const stop = () => {
    if (!animationRunning) {
      return;
    }

    animationRunning = false;
    renderer.setAnimationLoop(null);
    clock.stop();
  };

  const resize = (
    nextWidth: number,
    nextHeight: number,
    nextPixelRatio: number,
  ) => {
    camera.aspect = nextWidth / Math.max(nextHeight, 1);
    camera.updateProjectionMatrix();
    const safePixelRatio = Math.min(nextPixelRatio, settings.pixelRatioCap);
    renderer.setPixelRatio(safePixelRatio);
    renderer.setSize(nextWidth, nextHeight, false);
    composer?.setPixelRatio(safePixelRatio);
    composer?.setSize(nextWidth, nextHeight);
    starMaterial.uniforms.uPixelRatio.value = safePixelRatio;
    headMaterial.uniforms.uPixelRatio.value = safePixelRatio;
    debrisMaterial.uniforms.uPixelRatio.value = safePixelRatio;
  };

  const dispose = () => {
    stop();
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    renderPass?.dispose();
    bloomPass?.dispose();
    outputPass?.dispose();
    composer?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return {
    dispose,
    resize,
    start,
    stop,
  };
};
