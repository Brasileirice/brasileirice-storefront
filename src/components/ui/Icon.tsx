import { ICONS, type IconName } from './icons';

export function Icon({ name }: { name: IconName }) {
  const icon = ICONS[name];
  const stroke =
    'strokeWidth' in icon
      ? {
          stroke: 'currentColor',
          'stroke-width': icon.strokeWidth,
          'stroke-linecap': 'round' as const,
          'stroke-linejoin': 'round' as const,
          style: 'fill:none',
        }
      : {};
  return (
    <svg
      class="icon"
      viewBox={icon.viewBox}
      aria-hidden="true"
      {...stroke}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}
