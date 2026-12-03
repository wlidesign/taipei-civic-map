import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

export interface District {
  id: string;
  label: string;
  path: string;
  center: readonly [number, number];
  labelOffset?: readonly [number, number];
}

export interface MapPoint {
  id: string;
  districtId: string;
  label: string;
  position: readonly [number, number];
  detail?: ReactNode;
}

export interface MapLayer {
  id: string;
  label: string;
  color: string;
  points: readonly MapPoint[];
}

export interface MapTheme {
  background?: string;
  surface?: string;
  text?: string;
  muted?: string;
  border?: string;
  district?: string;
  selected?: string;
  selectedText?: string;
}

export interface MapLabels {
  map: string;
  district: string;
  allDistricts: string;
  layers: string;
  empty: string;
  pointCount: (count: number) => string;
  close: string;
}

export interface CivicMapProps {
  districts: readonly District[];
  layers: readonly MapLayer[];
  viewBox: string;
  districtId?: string;
  layerId?: string;
  theme?: MapTheme;
  labels?: Partial<MapLabels>;
  onDistrictSelect?: (district: District | null) => void;
  onLayerSelect?: (layer: MapLayer) => void;
  onPointSelect?: (point: MapPoint | null) => void;
}

const defaults: MapLabels = {
  map: 'Civic map',
  district: 'District',
  allDistricts: 'All districts',
  layers: 'Map layers',
  empty: 'No points in this view.',
  pointCount: (count) => `${count} ${count === 1 ? 'point' : 'points'}`,
  close: 'Close details',
};

const defaultTheme: Required<MapTheme> = {
  background: '#f4efe4',
  surface: '#fffdf8',
  text: '#242320',
  muted: '#615d55',
  border: '#d7d0c1',
  district: '#eadbae',
  selected: '#f4c542',
  selectedText: '#242320',
};

export function DistrictSelect({ districts, value, onChange, label, allLabel }: {
  districts: readonly District[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  allLabel: string;
}) {
  return (
    <label className="wl-civic-map__select">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {districts.map((district) => (
          <option key={district.id} value={district.id}>{district.label}</option>
        ))}
      </select>
    </label>
  );
}

export function LayerSwitch({ layers, value, onChange, label }: {
  layers: readonly MapLayer[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <fieldset className="wl-civic-map__layers">
      <legend>{label}</legend>
      <div>
        {layers.map((layer) => (
          <button key={layer.id} type="button" aria-pressed={layer.id === value}
            onClick={() => onChange(layer.id)}>
            <span className="wl-civic-map__dot" style={{ background: layer.color }} aria-hidden="true" />
            {layer.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function activate(event: KeyboardEvent<SVGGElement>, action: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
}

export function CivicMap({
  districts, layers, viewBox, districtId, layerId, theme, labels,
  onDistrictSelect, onLayerSelect, onPointSelect,
}: CivicMapProps) {
  const [localDistrict, setLocalDistrict] = useState('');
  const [localLayer, setLocalLayer] = useState('');
  const [pointId, setPointId] = useState<string | null>(null);

  const copy = { ...defaults, ...labels };
  const colors = { ...defaultTheme, ...theme };
  const style = Object.fromEntries(
    Object.entries(colors).map(([key, value]) => [`--wl-map-${key}`, value]),
  ) as CSSProperties;

  const activeDistrict = districts.find((district) => district.id === (districtId ?? localDistrict));
  const activeLayer = layers.find((layer) => layer.id === (layerId ?? localLayer)) ?? layers[0];
  const visiblePoints = (activeLayer?.points ?? []).filter(
    (point) => !activeDistrict || point.districtId === activeDistrict.id,
  );
  const selectedPoint = visiblePoints.find((point) => point.id === pointId);

  function selectPoint(point: MapPoint | null) {
    setPointId(point?.id ?? null);
    onPointSelect?.(point);
  }

  function selectDistrict(id: string) {
    const nextDistrict = districts.find((district) => district.id === id) ?? null;
    setLocalDistrict(id);
    if (selectedPoint && nextDistrict && selectedPoint.districtId !== id) selectPoint(null);
    onDistrictSelect?.(nextDistrict);
  }

  function selectLayer(id: string) {
    const nextLayer = layers.find((layer) => layer.id === id);
    if (nextLayer && nextLayer.id !== activeLayer?.id) {
      setLocalLayer(id);
      if (selectedPoint) selectPoint(null);
      onLayerSelect?.(nextLayer);
    }
  }

  return (
    <section className="wl-civic-map" style={style} aria-label={copy.map}>
      <div className="wl-civic-map__toolbar">
        <DistrictSelect districts={districts} value={activeDistrict?.id ?? ''}
          onChange={selectDistrict} label={copy.district} allLabel={copy.allDistricts} />
        {layers.length > 0 && (
          <LayerSwitch layers={layers} value={activeLayer.id} onChange={selectLayer} label={copy.layers} />
        )}
      </div>
      <div className="wl-civic-map__canvas">
        <svg viewBox={viewBox} role="group" aria-label={copy.map}>
          {districts.map((district) => {
            const selected = district.id === activeDistrict?.id;
            const choose = () => selectDistrict(selected ? '' : district.id);
            const [offsetX, offsetY] = district.labelOffset ?? [0, 0];
            return (
              <g key={district.id} className="wl-civic-map__district" role="button" tabIndex={0}
                aria-label={district.label} aria-pressed={selected}
                onClick={choose} onKeyDown={(event) => activate(event, choose)}>
                <path d={district.path} />
                <text x={district.center[0] + offsetX} y={district.center[1] + offsetY} dy=".35em"
                  textAnchor="middle" aria-hidden="true">{district.label}</text>
              </g>
            );
          })}
          {visiblePoints.map((point) => {
            const choose = () => selectPoint(point.id === selectedPoint?.id ? null : point);
            return (
              <g key={point.id} className="wl-civic-map__point" role="button" tabIndex={0}
                aria-label={point.label} aria-pressed={point.id === selectedPoint?.id}
                transform={`translate(${point.position.join(' ')})`}
                onClick={choose} onKeyDown={(event) => activate(event, choose)}>
                <circle r={14} fill="transparent" />
                <circle className="wl-civic-map__pin" r={8} fill={activeLayer.color} />
              </g>
            );
          })}
        </svg>
      </div>
      <div className="wl-civic-map__status" role="status">
        {activeLayer && <span className="wl-civic-map__dot" style={{ background: activeLayer.color }} aria-hidden="true" />}
        {visiblePoints.length ? copy.pointCount(visiblePoints.length) : copy.empty}
      </div>
      {selectedPoint && (
        <div className="wl-civic-map__details">
          <div><strong>{selectedPoint.label}</strong>{selectedPoint.detail && <div>{selectedPoint.detail}</div>}</div>
          <button type="button" onClick={() => selectPoint(null)}>{copy.close}</button>
        </div>
      )}
    </section>
  );
}
