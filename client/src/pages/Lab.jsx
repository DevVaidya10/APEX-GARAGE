import React, { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ModelStage from '../three/ModelStage.jsx';

const CARS = {
  ferrari458: { id: 'ferrari458', name: 'Ferrari 458 Italia', modelUrl: '/models/ferrari-458-italia.glb', rotation: [0, 0, 0], hotspots: [{ id: 'body', name: 'Body', node: 'body', shortName: 'Body' }, { id: 'wheel', name: 'Wheel', node: 'wheel_fl', shortName: 'Wheel' }, { id: 'engine', name: 'Engine', anchor: [-0.1, 0.55, -0.45], shortName: 'Engine' }] },
  aventador: { id: 'aventador', name: 'Lamborghini Aventador', modelUrl: '/models/lamborghini-aventador.glb', rotation: [-90, 0, 0], hotspots: [{ id: 'motor', name: 'Engine', node: 'Motor', shortName: 'Engine' }, { id: 'exhaust', name: 'Exhaust', node: 'Exhaust', shortName: 'Exhaust' }, { id: 'interior', name: 'Interior', node: 'Interior', shortName: 'Interior' }] },
  temerario: { id: 'temerario', name: 'Lamborghini Temerario', modelUrl: '/models/lamborghini-temerario.glb', rotation: [0, 90, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.55, -0.5], shortName: 'Engine bay' }, { id: 'b', name: 'Front wheel', anchor: [0.95, 0.3, 0.62], shortName: 'Front wheel' }] },
  mclaren570s: { id: 'mclaren570s', name: 'McLaren 570S', modelUrl: '/models/mclaren-570s.glb', rotation: [0, 0, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.5, -0.5], shortName: 'Engine bay' }] },
  artura: { id: 'artura', name: 'McLaren Artura', modelUrl: '/models/mclaren-artura.glb', rotation: [0, 0, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.5, -0.5], shortName: 'Engine bay' }] },
  m4: { id: 'm4', name: 'BMW M4 Competition', modelUrl: '/models/bmw-m4-competition.glb', rotation: [-90, 0, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.55, 0.5], shortName: 'Engine bay' }, { id: 'b', name: 'Front wheel', anchor: [0.95, 0.3, 0.62], shortName: 'Front wheel' }] },
  m3: { id: 'm3', name: 'BMW M3 G80', modelUrl: '/models/bmw-m3-g80.glb', rotation: [0, 0, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.55, 0.5], shortName: 'Engine bay' }] },
  sf90: { id: 'sf90', name: 'Ferrari SF90 XX', modelUrl: '/models/ferrari-sf90-xx.glb', rotation: [0, 0, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.55, -0.5], shortName: 'Engine bay' }] },
  cilindri: { id: 'cilindri', name: 'Ferrari 12Cilindri', modelUrl: '/models/ferrari-12cilindri.glb', rotation: [0, 0, 0], hotspots: [{ id: 'a', name: 'Engine bay', anchor: [0, 0.55, 0.5], shortName: 'Engine bay' }] },
};

export default function Lab() {
  const [params] = useSearchParams();
  const carKey = params.get('car') || 'aventador';
  const base = CARS[carKey] || CARS.aventador;
  const rotParam = params.get('rot');
  const view = params.get('view') || 'hero';
  const lite = params.get('lite') === '1';
  const bare = params.get('bare') === '1';
  const rotation = useMemo(() => (rotParam ? rotParam.split(',').map(Number) : base.rotation), [rotParam, base]);
  const [dims, setDims] = useState(null);
  const [cmd, setCmd] = useState({ type: 'view', name: view, nonce: 0, instant: true });
  const [active, setActive] = useState(null);

  const interiorCamera = useMemo(() => {
    const camParam = params.get('cam');
    const vals = camParam ? camParam.split(',').map(Number) : [0.1, 0.76, -0.26, 0.0, 0.64, 0.55];
    return { position: vals.slice(0, 3), target: vals.slice(3, 6) };
  }, [params]);

  const car = useMemo(() => ({
    ...base,
    viewer: { modelUrl: base.modelUrl, rotation, interiorCamera },
  }), [base, rotation, interiorCamera]);

  const onReady = useCallback((info) => {
    setDims(info.size.map((v) => +v.toFixed(3)));
    document.documentElement.dataset.stageDims = info.size.map((v) => v.toFixed(3)).join(',');
    document.documentElement.dataset.stageAnchors = JSON.stringify(info.anchors);
    window.__STAGE_READY__ = true;
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-ink-950">
      <div className="absolute inset-0">
        <ModelStage
          key={carKey}
          car={car}
          hotspots={base.hotspots}
          activeHotspotId={active}
          onSelectHotspot={setActive}
          onModelReady={onReady}
          command={cmd}
          autoRotate={params.get('rotate') === '1'}
          lite={lite}
          showHotspots={!bare}
        />
      </div>
      {!bare && (
        <>
      <div className="pointer-events-auto absolute left-4 top-4 z-40 flex flex-wrap gap-2">
        {['hero', 'side', 'rear', 'front', 'interior'].map((v) => (
          <button key={v} className="rounded-full border border-white/20 bg-black/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white" onClick={() => setCmd({ type: 'view', name: v, nonce: Date.now() })}>{v}</button>
        ))}
      </div>
      <div className="absolute bottom-4 left-4 z-40 rounded-xl border border-white/10 bg-black/70 px-4 py-2 font-mono text-[11px] text-white" data-testid="lab-info">
        {car.name} · dims {dims ? dims.join(' × ') : 'loading…'} · rot {rotation.join(',')}
      </div>
        </>
      )}
    </div>
  );
}
