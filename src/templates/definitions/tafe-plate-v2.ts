import type { TemplateDefinition } from '../../types/template'

export const tafePlateV2: TemplateDefinition = {
  id: 'tafe-plate-v2',
  name: 'TAFE Industrial Plate (Square)',
  description: 'Full calculation TAFE plate with square outer border and precise margins as per engineering spec',
  category: 'industrial',
  widthMm: 318, // 1202px @ 96dpi
  heightMm: 207, // 782px @ 96dpi
  widthPx: 1202,
  heightPx: 782,
  layoutType: 'absolute',
  backgroundColor: '#2F2E97', // Outer Blue Area
  border: {
    color: '#2F2E97',
    width: 0,
    style: 'solid',
    radius: 0,
  },
  innerBorder: {
    color: '#00B7F1', // Cyan Border
    width: 10,
    style: 'solid',
    radius: 0,
    inset: [50, 72, 58, 64], // Top, Right, Bottom, Left margins
  },
  logoArea: {
    x: 760,
    y: 78,
    width: 320,
    height: 90,
  },
  fields: [
    {
      key: 'partNumber',
      label: 'Part Number',
      type: 'text',
      fontFamily: 'Anton',
      fontSize: 220,
      fontWeight: '900',
      color: '#2F2E97',
      textAlign: 'center',
      textTransform: 'uppercase',
      autoScale: true,
      x: 80,
      y: 210,
      width: 1040,
      height: 220,
    },
    {
      key: 'description',
      label: 'Description',
      type: 'text',
      fontFamily: 'Anton',
      fontSize: 120,
      fontWeight: '900',
      color: '#2F2E97',
      textAlign: 'center',
      textTransform: 'uppercase',
      autoScale: true,
      x: 80,
      y: 450,
      width: 1040,
      height: 160,
    },
  ],
  version: '2.0.0',
  tags: ['tafe', 'industrial', 'precision', 'square-border'],
}
