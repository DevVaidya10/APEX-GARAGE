import React, { useCallback, useEffect, useState } from 'react';
import VehicleViewer from './VehicleViewer.jsx';
import ComponentExplorer from './ComponentExplorer.jsx';

/**
 * The Inspection Studio experience: a 3D showroom viewer paired with the
 * component explorer. Selecting a hotspot pin or a component tab updates the
 * same active component id, so both stay in sync.
 */
export default function ViewerExperience({ car, initialHotspot = null, onFallback, className = '', tall = false }) {
  const components = car?.components || [];
  const [activeId, setActiveId] = useState(null);
  const [interiorSignal, setInteriorSignal] = useState(0);

  useEffect(() => {
    setActiveId(initialHotspot && components.some((c) => c.id === initialHotspot) ? initialHotspot : null);
    setInteriorSignal(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [car?.id, initialHotspot]);

  const handleToggle = useCallback((id) => {
    setActiveId((cur) => (cur === id ? null : id));
  }, []);

  const handleEnterInterior = useCallback(() => {
    setInteriorSignal((n) => n + 1);
    setActiveId((cur) => {
      const current = components.find((c) => c.id === cur);
      if (current && current.category === 'Interior') return cur;
      const interior = components.find((c) => c.category === 'Interior');
      return interior ? interior.id : cur;
    });
  }, [components]);

  if (!car) return null;

  return (
    <div
      className={`grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(340px,1fr)] ${className}`}
      data-testid="viewer-experience"
    >
      <div
        className={`relative ${
          tall
            ? 'h-[460px] sm:h-[600px] lg:h-[calc(100vh-230px)] lg:min-h-[580px] lg:max-h-[820px]'
            : 'h-[440px] sm:h-[540px] lg:h-[660px]'
        }`}
      >
        <VehicleViewer
          car={car}
          hotspots={car.viewer.hotspots}
          activeHotspotId={activeId}
          onSelectHotspot={handleToggle}
          enterInteriorSignal={interiorSignal}
          onFallback={onFallback}
          className="h-full w-full"
        />
      </div>
      <div className="panel flex flex-col p-5 sm:p-6">
        <ComponentExplorer
          car={car}
          activeId={activeId}
          onSelect={handleToggle}
          onEnterInterior={handleEnterInterior}
          className="flex-1"
        />
      </div>
    </div>
  );
}
