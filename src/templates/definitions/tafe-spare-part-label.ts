import type { TemplateDefinition } from '../../types/template'

// TAFE Spare Part Label
// Exact design: white background, thick navy blue border, light blue inner border,
// TAFE red logo + green wheat icon top-right, huge navy blue part number + description.
export const tafeSparePartLabel: TemplateDefinition = {
  id: 'tafe-spare-part-label',
  name: 'TAFE Spare Part Label',
  description: 'TAFE official spare part identification label with logo, part number and description',
  category: 'spare-part',
  widthMm: 150,
  heightMm: 100,
  widthPx: 566,   // 150mm @ 96dpi
  heightPx: 378,  // 100mm @ 96dpi
  backgroundColor: '#FFFFFF',
  border: {
    color: '#1a237e',   // dark navy blue — matches the outer border in the image
    width: 8,
    style: 'solid',
    radius: 6,
  },
  innerBorder: {
    color: '#64b5f6',   // light blue — matches the inner border in the image
    width: 2,
    style: 'solid',
    radius: 3,
    inset: 10,
  },
  fields: [
    {
      key: 'partNumber',
      label: 'Part Number',
      type: 'text',
      fontFamily: 'Arial Black',
      fontSize: 72,
      fontWeight: '900',
      color: '#1a237e',
      textAlign: 'left',
      textTransform: 'uppercase',
      letterSpacing: '0',
      autoScale: true,
      x: 0, y: 28, width: 100, height: 38,
      paddingX: 3, paddingY: 2,
    },
    {
      key: 'description',
      label: 'Description',
      type: 'text',
      fontFamily: 'Arial Black',
      fontSize: 54,
      fontWeight: '900',
      color: '#1a237e',
      textAlign: 'left',
      textTransform: 'uppercase',
      letterSpacing: '0',
      autoScale: true,
      x: 0, y: 68, width: 100, height: 30,
      paddingX: 3, paddingY: 2,
    },
  ],
  tags: ['tafe', 'spare-part', 'industrial', 'white', 'branded'],
  version: '1.0.0',
}
