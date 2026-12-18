import React, {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import {
  Environment,
  Html,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import gsap from 'gsap';

const TARGET_LENGTH = 4.6;
let sharedDraco = null;

function configureLoader(loader) {
  if (!sharedDraco) {
    sharedDraco = new DRACOLoader();
    sharedDraco.setDecoderPath('/draco/');
  }
  loader.setDRACOLoader(sharedDraco);
}

function useVehicleGltf(url) {
  return useLoader(GLTFLoader, url, configureLoader);
}

function normalizeName(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function topLevelMatches(scene, matcher) {
  const matches = [];
  scene.traverse((obj) => {
    if (obj.name && matcher(normalizeName(obj.name))) matches.push(obj);
  });
  return matches.filter(
    (obj) => !matches.some((other) => other !== obj && isDescendant(other, obj))
  );
}

function isDescendant(child, parent) {
  let node = child.parent;
  while (node) {
    if (node === parent) return true;
    node = node.parent;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/*  Normalised car model                                               */
/* ------------------------------------------------------------------ */

function NormalizedModel({ url, rotation = [0, 0, 0], hotspots = [], onReady }) {
  const { scene } = useVehicleGltf(url);
  const normRef = useRef();
  const orientRef = useRef();
  const rot = rotation;
  // Config rotations are authored in degrees; Three.js expects radians.
  const rad = useMemo(() => rot.map((v) => (Number(v) * Math.PI) / 180), [rot[0], rot[1], rot[2]]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const norm = normRef.current;
    const orient = orientRef.current;
    if (!norm || !orient) return;

    norm.scale.setScalar(1);
    norm.position.set(0, 0, 0);
    norm.updateMatrixWorld(true);

    // `precise: true` measures actual vertices, avoiding inflated AABBs on
    // rotated / nested glTF nodes (which would otherwise skew normalisation).
    const rawBox = new THREE.Box3().setFromObject(orient, true);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const rawCenter = rawBox.getCenter(new THREE.Vector3());

    if (typeof window !== 'undefined' && window.__APEX_DEBUG__) {
      const mb = [];
      orient.traverse((o) => {
        if (o.isMesh && o.geometry) {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          const b = new THREE.Box3().setFromObject(o);
          if (!b.isEmpty()) mb.push({ n: o.name, p: o.parent?.name, min: b.min.toArray().map((v) => +v.toFixed(2)), max: b.max.toArray().map((v) => +v.toFixed(2)), mat: Array.isArray(o.material) ? 'multi' : o.material?.name });
        }
      });
      window.__MESH_BOXES__ = { rawBox: { min: rawBox.min.toArray(), max: rawBox.max.toArray() }, meshes: mb };
    }

    // Cars are oriented so length runs along +Z after `rotation`.
    const length = Math.max(rawSize.z, 0.001);
    const s = TARGET_LENGTH / length;
    // Normalisation happens OUTSIDE the orientation group, in world axes.
    norm.scale.setScalar(s);
    norm.position.set(-rawCenter.x * s, -rawBox.min.y * s + 0.015, -rawCenter.z * s);
    norm.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(orient, true);
    const size = box.getSize(new THREE.Vector3());

    // Debug aid: expose glTF node names for hotspot calibration (non-sensitive).
    if (typeof window !== 'undefined' && window.__APEX_DEBUG__) {
      const names = [];
      scene.traverse((o) => { if (o.name) names.push(o.name); });
      window.__GLTF_NAMES__ = names;
    }

    // Resolve mesh-anchored hotspots from real glTF node bounds.
    const anchors = {};
    const debugAnchors = [];
    for (const h of hotspots) {
      if (!h.node) continue;
      const wanted = (Array.isArray(h.node) ? h.node : [h.node]).map(normalizeName);
      const matcher = (name) => wanted.some((w) => name === w) || wanted.some((w) => w.length > 4 && name.includes(w));
      const nodes = topLevelMatches(scene, matcher);
      if (!nodes.length) { debugAnchors.push({ id: h.id, wanted, found: 0 }); continue; }
      const targetBox = new THREE.Box3();
      for (const n of nodes) targetBox.expandByObject(n, true);
      if (targetBox.isEmpty()) {
        debugAnchors.push({ id: h.id, wanted, found: nodes.length, empty: true, info: nodes.map((n) => ({ name: n.name, type: n.type, kids: n.children.length, pos: n.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(2)), parent: n.parent?.name })) });
        continue;
      }
      const c = targetBox.getCenter(new THREE.Vector3());
      if ([c.x, c.y, c.z].every(Number.isFinite)) {
        anchors[h.id] = [c.x, c.y, c.z];
        debugAnchors.push({ id: h.id, wanted, found: nodes.length, c: [c.x, c.y, c.z] });
      }
    }
    if (typeof window !== 'undefined' && window.__APEX_DEBUG__) window.__ANCHOR_DEBUG__ = debugAnchors;

    onReady({ size: [size.x, size.y, size.z], anchors });
  }, [scene, url, rot[0], rot[1], rot[2], hotspots, onReady]);
  // eslint-disable-next-line react-hooks/exhaustive-deps

  // Shadow flags + material polish.
  useEffect(() => {
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const transparent = mats.some((m) => m && (m.transparent || m.transmission > 0));
      obj.castShadow = !transparent;
      obj.receiveShadow = true;
      if (obj.material) {
        obj.material.envMapIntensity = 1.05;
      }
    });
  }, [scene]);

  return (
    <group ref={normRef}>
      <group ref={orientRef} rotation={rad}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Hotspot pins                                                       */
/* ------------------------------------------------------------------ */

function HotspotLayer({ hotspots, dims, anchors, activeId, onSelect, visible }) {
  if (!dims || !visible) return null;
  return (
    <group>
      {hotspots.map((h, index) => {
        let pos;
        if (anchors[h.id]) {
          pos = anchors[h.id];
        } else {
          // Absolute coordinates in the normalised showroom (length 4.6 along Z,
          // ground at y=0, car centred on X/Z).
          pos = h.anchor || [0, 0.6, 0];
        }
        const active = activeId === h.id;
        return (
          <Html key={h.id} position={pos} center zIndexRange={[30, 0]} distanceFactor={undefined}>
            <button
              type="button"
              className={`hotspot-pin ${active ? 'is-active' : ''}`}
              aria-label={`Inspect ${h.name}`}
              aria-pressed={active}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(h.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <span className="hotspot-pin__pulse" aria-hidden="true" />
              <span className="hotspot-pin__dot">{String(index + 1).padStart(2, '0')}</span>
              <span className="hotspot-pin__label">{h.shortName || h.name}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Camera presets & controls                                          */
/* ------------------------------------------------------------------ */

export function resolvePreset(name, dims, interiorCamera, aspect) {
  const h = dims?.[1] || 1.2;
  const targetY = Math.max(0.38, Math.min(0.7, h * 0.42));

  if (name === 'interior' && interiorCamera) {
    const [px, py, pz] = interiorCamera.position;
    const [tx, ty, tz] = interiorCamera.target;
    return {
      position: [(px * dims[0]) / 2, py * h, (pz * dims[2]) / 2],
      target: [(tx * dims[0]) / 2, ty * h, (tz * dims[2]) / 2],
      interior: true,
      fov: 58,
    };
  }

  const base = {
    hero: { position: [4.7, 1.9, 6.35], target: [0, targetY, 0.08] },
    side: { position: [8.3, 1.45, 0.35], target: [0, targetY, 0.0] },
    rear: { position: [-4.85, 1.95, -6.25], target: [0, targetY, -0.06] },
    front: { position: [0.0, 1.35, 7.7], target: [0, targetY, 0.0] },
  }[name] || { position: [4.7, 1.9, 6.35], target: [0, targetY, 0.08] };

  const tanV = Math.tan((32 * Math.PI) / 360);
  const dx = base.position[0] - base.target[0];
  const dy = base.position[1] - base.target[1];
  const dz = base.position[2] - base.target[2];
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const safAspect = Math.max(aspect || 1.5, 0.45);
  const factor = Math.max(1, Math.min(2.45, 3.1 / (dist * tanV * safAspect)));

  return {
    position: [
      base.target[0] + dx * factor,
      base.target[1] + dy * factor,
      base.target[2] + dz * factor,
    ],
    target: base.target,
    interior: false,
    fov: 32,
  };
}

function CameraRig({ controlsRef, command, dims, interiorCamera }) {
  const { camera, size } = useThree();
  const animRef = useRef(null);

  useEffect(() => {
    if (!command || !dims) return;
    const controls = controlsRef.current;
    if (!controls) return;
    const aspect = size.width / Math.max(size.height, 1);

    const stop = () => {
      if (animRef.current) {
        animRef.current.kill();
        animRef.current = null;
      }
    };
    stop();

    if (command.type === 'zoom') {
      const factor = command.factor || 1;
      const offset = camera.position.clone().sub(controls.target);
      const current = offset.length();
      const interior = command.interior;
      const minD = interior ? 0.35 : 3.15;
      const maxD = interior ? 2.6 : 15.5;
      const nextLen = THREE.MathUtils.clamp(current * factor, minD, maxD);
      const targetPos = controls.target.clone().add(offset.setLength(nextLen));
      const proxy = { t: 0 };
      const from = camera.position.clone();
      animRef.current = gsap.to(proxy, {
        t: 1,
        duration: 0.45,
        ease: 'power3.out',
        onUpdate: () => {
          camera.position.lerpVectors(from, targetPos, proxy.t);
          controls.update();
        },
      });
      return;
    }

    const preset = resolvePreset(command.name || 'hero', dims, interiorCamera, aspect);
    const fromPos = camera.position.clone();
    const fromTarget = controls.target.clone();
    const fromFov = camera.fov;
    const toPos = new THREE.Vector3(...preset.position);
    const toTarget = new THREE.Vector3(...preset.target);
    const toFov = preset.fov || 32;

    if (command.instant) {
      camera.position.copy(toPos);
      controls.target.copy(toTarget);
      camera.fov = toFov;
      camera.updateProjectionMatrix();
      controls.update();
      return;
    }

    const proxy = { t: 0 };
    animRef.current = gsap.to(proxy, {
      t: 1,
      duration: 1.15,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.position.lerpVectors(fromPos, toPos, proxy.t);
        controls.target.lerpVectors(fromTarget, toTarget, proxy.t);
        camera.fov = THREE.MathUtils.lerp(fromFov, toFov, proxy.t);
        camera.updateProjectionMatrix();
        controls.update();
      },
    });

    return undefined;
  }, [command, dims, interiorCamera, camera, controlsRef, size.width, size.height]);

  useEffect(() => () => animRef.current?.kill(), []);
  return null;
}

/* ------------------------------------------------------------------ */
/*  Showroom floor & lighting                                          */
/* ------------------------------------------------------------------ */

let sharedBlobTexture = null;
function getBlobTexture() {
  if (typeof document === 'undefined') return null;
  if (sharedBlobTexture) return sharedBlobTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, 'rgba(0,0,0,0.92)');
  g.addColorStop(0.42, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.78, 'rgba(0,0,0,0.14)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  sharedBlobTexture = new THREE.CanvasTexture(canvas);
  return sharedBlobTexture;
}

function Showroom({ lite, interior }) {
  const floorRef = useRef();
  const blob = useMemo(() => getBlobTexture(), []);
  return (
    <>
      <color attach="background" args={['#07080a']} />
      <fog attach="fog" args={['#07080a', 13, 26]} />

      <Environment resolution={256} frames={1}>
        <group rotation={[0, 0.45, 0]}>
          <Lightformer intensity={4.2} form="rect" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 4.5, 1]} color="#ffffff" />
          <Lightformer intensity={2.6} form="rect" position={[-7, 3, 1]} rotation-y={Math.PI / 2} scale={[9, 2.2, 1]} color="#cfe0ff" />
          <Lightformer intensity={2.4} form="rect" position={[7, 2.6, -2]} rotation-y={-Math.PI / 2} scale={[9, 2.2, 1]} color="#ffe4d1" />
          <Lightformer intensity={1.6} form="rect" position={[0, 2.2, 8.5]} scale={[7, 1.6, 1]} color="#f5f7ff" />
          <Lightformer intensity={2.0} form="ring" position={[0, 4.5, -7]} scale={3.2} color="#ff6a5e" />
        </group>
      </Environment>

      <ambientLight intensity={0.22} />
      <directionalLight
        position={[5.5, 8.5, 6]}
        intensity={1.5}
        color="#fff7ee"
        castShadow={!lite}
        shadow-mapSize-width={lite ? 1024 : 2048}
        shadow-mapSize-height={lite ? 1024 : 2048}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
        shadow-normalBias={0.06}
      />
      <directionalLight position={[-6, 4, -5]} intensity={1.05} color="#ff8d7a" />
      <directionalLight position={[0, 3, 8]} intensity={0.35} color="#dfe9ff" />

      {!interior && (
        <group position={[0, 0, 0]}>
          {/* Showroom plinth */}
          {lite ? (
            <mesh rotation-x={-Math.PI / 2} position-y={-0.002} receiveShadow>
              <circleGeometry args={[38, 72]} />
              <meshStandardMaterial color="#0b0c0f" roughness={0.42} metalness={0.5} />
            </mesh>
          ) : (
            <mesh rotation-x={-Math.PI / 2} position-y={-0.002}>
              <circleGeometry args={[38, 96]} />
              <MeshReflectorMaterial
                blur={[420, 140]}
                resolution={512}
                mixBlur={1}
                mixStrength={13}
                roughness={0.82}
                depthScale={1.1}
                minDepthThreshold={0.4}
                maxDepthThreshold={1.35}
                color="#0a0b0e"
                metalness={0.62}
                mirror={0.45}
              />
            </mesh>
          )}

          {/* Turntable rings */}
          <mesh rotation-x={-Math.PI / 2} position-y={0.004} ref={floorRef}>
            <ringGeometry args={[3.15, 3.175, 120]} />
            <meshBasicMaterial color="#f23b31" transparent opacity={0.55} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
            <ringGeometry args={[4.15, 4.158, 120]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.12} />
          </mesh>
          {/* Soft ground shadow under the car (the reflective floor renders a
              real reflection; this contact shade anchors the tyres). */}
          {blob && (
            <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 0]} renderOrder={1}>
              <planeGeometry args={[4.6, 7.0]} />
              <meshBasicMaterial color="#000000" map={blob} transparent opacity={0.72} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
        </group>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Scene content                                                      */
/* ------------------------------------------------------------------ */

function SceneContent({
  car,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  onModelReady,
  controlsRef,
  command,
  autoRotate,
  lite,
  showHotspots,
  modelKey,
}) {
  const [dims, setDims] = useState(null);
  const [anchors, setAnchors] = useState({});
  const { gl } = useThree();

  useEffect(() => {
    gl.toneMappingExposure = 1.06;
  }, [gl]);

  const handleReady = useCallback(
    (info) => {
      setDims(info.size);
      setAnchors(info.anchors || {});
      onModelReady(info);
    },
    [onModelReady]
  );

  const interiorCamera = car.viewer?.interiorCamera;
  const interior = (command?.type === 'view' && command?.name === 'interior') || false;

  return (
    <>
      <Showroom lite={lite} interior={interior} />
      <Suspense fallback={null}>
        <NormalizedModel
          key={modelKey}
          url={car.viewer.modelUrl}
          rotation={car.viewer.rotation || [0, 0, 0]}
          hotspots={hotspots}
          onReady={handleReady}
        />
      </Suspense>

      <HotspotLayer
        hotspots={hotspots}
        dims={dims}
        anchors={anchors}
        activeId={activeHotspotId}
        onSelect={onSelectHotspot}
        visible={showHotspots && !interior}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.075}
        rotateSpeed={0.62}
        zoomSpeed={0.75}
        panSpeed={0.6}
        enablePan={false}
        autoRotate={autoRotate}
        autoRotateSpeed={0.65}
        minDistance={interior ? 0.12 : 3.15}
        maxDistance={interior ? 2.8 : 15.5}
        minPolarAngle={0.18}
        maxPolarAngle={Math.PI / 2 - 0.02}
        target={[0, 0.5, 0]}
      />
      <CameraRig
        controlsRef={controlsRef}
        command={command}
        dims={dims}
        interiorCamera={interiorCamera}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Public stage component                                             */
/* ------------------------------------------------------------------ */

export default function ModelStage({
  car,
  hotspots = [],
  activeHotspotId,
  onSelectHotspot,
  onModelReady,
  command,
  autoRotate = false,
  lite = false,
  showHotspots = true,
  fallback = null,
  onContextLost,
}) {
  const controlsRef = useRef();
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Reset context error when car changes.
  useEffect(() => {
    setWebglError(false);
  }, [car?.id]);

  const handleCreated = useCallback(
    ({ gl }) => {
      const canvas = gl.domElement;
      const lose = (event) => {
        event.preventDefault();
        setContextLost(true);
        onContextLost?.();
      };
      const restore = () => setContextLost(false);
      canvas.addEventListener('webglcontextlost', lose, false);
      canvas.addEventListener('webglcontextrestored', restore, false);
    },
    [onContextLost]
  );

  const errorMarkup = useMemo(
    () =>
      webglError || contextLost ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-ink-950/90 p-6 backdrop-blur">
          <div className="max-w-md rounded-3xl border border-white/10 bg-ink-850/95 p-7 text-center shadow-card">
            <p className="font-mono text-[11px] uppercase tracking-wider2 text-rosso-400">
              {contextLost ? 'WebGL context paused' : '3D unavailable on this device'}
            </p>
            <h3 className="mt-2 font-display text-4xl tracking-wide text-bone-50">
              SHOWROOM FALLBACK
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-bone-400">
              {contextLost
                ? 'The graphics context was interrupted. Reload the stage or continue with the verified photo gallery.'
                : 'Your browser could not start a WebGL session. You can still explore the verified gallery and specifications.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setContextLost(false);
                  setWebglError(false);
                  window.location.reload();
                }}
              >
                Reload 3D stage
              </button>
              <button type="button" className="btn-ghost" onClick={fallback}>
                Open 2D gallery
              </button>
            </div>
          </div>
        </div>
      ) : null,
    [contextLost, webglError, fallback]
  );

  if (!car || !car.viewer?.modelUrl) {
    return (
      <div className="relative flex h-full min-h-[420px] items-center justify-center rounded-[2rem] border border-white/10 bg-ink-900">
        <div className="text-center">
          <p className="label-mono text-champagne-400">Asset pending</p>
          <p className="mt-2 max-w-sm text-sm text-bone-400">
            No verified 3D model is available for this vehicle yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Canvas
        shadows={!lite}
        dpr={lite ? [1, 1.25] : [1, 1.75]}
        camera={{ fov: 32, near: 0.03, far: 80, position: [5.2, 2.1, 7.0] }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        }}
        onCreated={handleCreated}
        onError={() => setWebglError(true)}
        fallback={
          <div className="flex h-full items-center justify-center text-sm text-bone-400">
            3D preview unavailable — open the gallery instead.
          </div>
        }
      >
        <SceneContent
          key={car.id}
          car={car}
          hotspots={hotspots}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={onSelectHotspot}
          onModelReady={onModelReady}
          controlsRef={controlsRef}
          command={command}
          autoRotate={autoRotate}
          lite={lite}
          showHotspots={showHotspots}
          modelKey={car.viewer.modelUrl}
        />
      </Canvas>
      {errorMarkup}
    </div>
  );
}
