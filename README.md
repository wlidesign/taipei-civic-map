# Taipei Civic Map

Taipei Civic Map is a React and SVG toolkit for interactive district maps. It grew out of the [Taipei Civic Data Explorer](https://taipei-civic.winnieli.com/#/atlas). Bring your own district shapes and points to add district selection, layer switching, and point details to a React site.

Supports React 18 and 19. The package includes TypeScript types, customizable colors and labels, and keyboard controls for districts and map points.

## Install from source

```sh
git clone https://github.com/wlidesign/taipei-civic-map.git
cd taipei-civic-map
npm ci
npm pack
```

In your React app, install the resulting package with `npm install /path/to/taipei-civic-map-0.1.0.tgz`.

## Use the map

```tsx
import { CivicMap, type District, type MapLayer } from 'taipei-civic-map';
import 'taipei-civic-map/styles.css';

const districts: District[] = [
  { id: 'east', label: 'East district', path: 'M10 10H90V90H10Z', center: [50, 42] },
];

const layers: MapLayer[] = [
  {
    id: 'services',
    label: 'Public services',
    color: '#21599a',
    points: [
      {
        id: 'library',
        districtId: 'east',
        label: 'Example library',
        position: [50, 65],
        detail: 'An example point for trying the map.',
      },
    ],
  },
];

export function MyMap() {
  return (
    <CivicMap
      districts={districts}
      layers={layers}
      viewBox="0 0 100 100"
      theme={{ selected: '#f4c542' }}
    />
  );
}
```

| Export | Use |
| --- | --- |
| `CivicMap` | Draw districts and point layers, with optional details and selection callbacks. |
| `DistrictSelect` | Use the district selector on its own. |
| `LayerSwitch` | Use the layer controls on their own. |

District paths, label centers, and map points share the SVG coordinate system set by `viewBox`. Convert geographic coordinates or GeoJSON to SVG geometry before passing them to the component. Use `districtId` and `layerId` to control selection from your app, and `labels` to localize the controls.

## Map data

The package accepts your own map data. The example above uses synthetic geometry and a sample point.

For Taipei district shapes, see the [Taipei City District Boundary Map](https://data.taipei/dataset/detail?id=1601ef3a-c253-4988-b047-943d9e786143) from the Taipei City Government Department of Civil Affairs. When using that dataset or geometry derived from it, retain the attribution required by the [Taiwan Open Government Data License, version 1.0](https://data.gov.tw/license).

## License

The component code is licensed under the [MIT License](LICENSE).
