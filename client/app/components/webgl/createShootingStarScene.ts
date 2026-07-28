import * as THREE from "three";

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
    backgroundStars: 2600,
    pixelRatioCap: 1.5,
    shootingStars: 96,
  },
  tablet: {
    backgroundStars: 1700,
    pixelRatioCap: 1.35,
    shootingStars: 64,
  },
  mobile: {
    backgroundStars: 950,
    pixelRatioCap: 1.2,
    shootingStars: 40,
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
  varying float vSparkle;
  varying vec3 vColor;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.78 + 0.22 * sin(uTime * aTwinkle + position.x * 2.7 + position.y);
    float perspective = clamp(15.0 / max(2.0, -viewPosition.z), 0.62, 2.3);
    gl_PointSize = aSize * uPixelRatio * perspective;
    gl_Position = projectionMatrix * viewPosition;
    vAlpha = twinkle;
    vSparkle = aSparkle;
    vColor = color;
  }
`;

const starFragmentShader = `
  uniform float uOpacity;
  varying float vAlpha;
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
    float alpha = (softGlow * 0.78 + core * 1.16 + sparkle * 0.92) * vAlpha * uOpacity;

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
    float broadMist = fbm(point * 2.1 + drift);
    float fineMist = fbm(point * 5.3 - drift * 1.4);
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
    ) * radialVeil;
    gl_FragColor = vec4(color, alpha);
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

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3;
    const angle = random() * TWO_PI;
    const radius = 1.2 + Math.pow(random(), 0.62) * 15;
    positions[offset] = Math.cos(angle) * radius + 0.7;
    positions[offset + 1] = Math.sin(angle) * radius * 0.62;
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
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(pixelRatio, settings.pixelRatioCap));
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, width / Math.max(height, 1), 0.1, 80);
  camera.position.set(0.55, 0, 7.5);
  camera.lookAt(0.55, 0, -9);

  const atmosphereMaterial = new THREE.ShaderMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fragmentShader: atmosphereFragmentShader,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: atmosphereVertexShader,
  });
  const atmosphereGeometry = new THREE.PlaneGeometry(37, 22);
  const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
  atmosphere.position.set(0.6, 0, -18);
  scene.add(atmosphere);
  geometries.push(atmosphereGeometry);
  materials.push(atmosphereMaterial);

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
  const headPositions = new Float32Array(settings.shootingStars * 3);
  const headColors = new Float32Array(settings.shootingStars * 3);
  const headSizes = new Float32Array(settings.shootingStars);
  const headTwinkles = new Float32Array(settings.shootingStars);
  const headSparkles = new Float32Array(settings.shootingStars);
  headTwinkles.fill(1.4);
  headSparkles.fill(0.55);

  const trailGeometry = new THREE.BufferGeometry();
  trailGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(trailPositions, 3),
  );
  trailGeometry.setAttribute("color", new THREE.BufferAttribute(trailColors, 3));
  geometries.push(trailGeometry);

  const trailMaterial = new THREE.MeshBasicMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    transparent: true,
    vertexColors: true,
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
      star.z += star.speed * deltaSeconds;

      if (star.z > 6.15) {
        resetShootingStar(star, index);
      }

      const lineOffset = index * 18;
      const headOffset = index * 3;
      const proximity = clamp((star.z + 28) / 34, 0, 1);
      const atmospherePulse =
        0.86 + Math.sin(elapsedSeconds * 1.3 + star.phase * TWO_PI) * 0.14;
      const brightness = (0.34 + proximity * 1.08) * atmospherePulse;
      const tailZ = star.z - star.streakLength * (0.65 + proximity * 1.4);
      const color =
        index % 7 === 0 ? trailWhite : index % 3 === 0 ? trailCyan : trailBlue;
      const radialX = star.baseX - 0.55;
      const radialY = star.baseY;
      const radialLength = Math.max(0.001, Math.hypot(radialX, radialY));
      const halfWidth = 0.0105 + proximity * 0.018;
      const offsetX = (-radialY / radialLength) * halfWidth;
      const offsetY = (radialX / radialLength) * halfWidth;
      const tailIntensity = brightness * 0.17;
      const headIntensity = brightness * 1.72;

      const vertices = [
        [star.baseX - offsetX, star.baseY - offsetY, tailZ, tailIntensity],
        [star.baseX + offsetX, star.baseY + offsetY, tailZ, tailIntensity],
        [star.baseX - offsetX, star.baseY - offsetY, star.z, headIntensity],
        [star.baseX - offsetX, star.baseY - offsetY, star.z, headIntensity],
        [star.baseX + offsetX, star.baseY + offsetY, tailZ, tailIntensity],
        [star.baseX + offsetX, star.baseY + offsetY, star.z, headIntensity],
      ] as const;

      vertices.forEach((vertex, vertexIndex) => {
        const vertexOffset = lineOffset + vertexIndex * 3;
        trailPositions[vertexOffset] = vertex[0];
        trailPositions[vertexOffset + 1] = vertex[1];
        trailPositions[vertexOffset + 2] = vertex[2];
        setColor(trailColors, vertexOffset, color, vertex[3]);
      });

      headPositions[headOffset] = star.baseX;
      headPositions[headOffset + 1] = star.baseY;
      headPositions[headOffset + 2] = star.z;
      setColor(headColors, headOffset, color, brightness * 1.65);
      headSizes[index] = 4.2 + proximity * 10.5;
    });

    trailGeometry.getAttribute("position").needsUpdate = true;
    trailGeometry.getAttribute("color").needsUpdate = true;
    headGeometry.getAttribute("position").needsUpdate = true;
    headGeometry.getAttribute("color").needsUpdate = true;
    headGeometry.getAttribute("aSize").needsUpdate = true;
  };

  const renderFrame = () => {
    const deltaSeconds = Math.min(clock.getDelta(), 0.05);
    const elapsedSeconds = clock.elapsedTime;
    const scrollProgress = clamp(getScrollProgress?.() ?? 0, 0, 1);
    const scrollEase = scrollProgress * scrollProgress * (3 - 2 * scrollProgress);

    updateShootingStars(deltaSeconds, elapsedSeconds);
    starMaterial.uniforms.uTime.value = elapsedSeconds;
    headMaterial.uniforms.uTime.value = elapsedSeconds;
    atmosphereMaterial.uniforms.uTime.value = elapsedSeconds;

    backgroundStars.rotation.z = Math.sin(elapsedSeconds * 0.035) * 0.012;
    backgroundStars.position.x = -scrollEase * 0.32;
    atmosphere.position.x = 0.6 - scrollEase * 0.42;
    camera.position.x = 0.55 - scrollEase * 0.42;
    camera.position.y = Math.sin(scrollProgress * Math.PI) * 0.14;
    camera.lookAt(0.55 - scrollEase * 0.34, 0, -9);

    renderer.render(scene, camera);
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
    starMaterial.uniforms.uPixelRatio.value = safePixelRatio;
    headMaterial.uniforms.uPixelRatio.value = safePixelRatio;
  };

  const dispose = () => {
    stop();
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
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
