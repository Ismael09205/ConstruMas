import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { colors } from '../theme';

// One icon family per platform: SF Symbols on iOS, Material Symbols elsewhere.
const ICONS = {
  search: { ios: 'magnifyingglass', android: 'search' },
  back: { ios: 'chevron.left', android: 'arrow_back' },
  location: { ios: 'mappin.and.ellipse', android: 'location_on' },
  chat: { ios: 'bubble.left.and.bubble.right', android: 'chat' },
  person: { ios: 'person.crop.circle', android: 'person' },
  inventory: { ios: 'shippingbox', android: 'inventory_2' },
  add: { ios: 'plus', android: 'add' },
  gallery: { ios: 'photo.on.rectangle', android: 'photo_library' },
  camera: { ios: 'camera', android: 'photo_camera' },
  addPhoto: { ios: 'camera.badge.ellipsis', android: 'add_a_photo' },
  close: { ios: 'xmark', android: 'close' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout' },
  edit: { ios: 'pencil', android: 'edit' },
  delete: { ios: 'trash', android: 'delete' },
  store: { ios: 'storefront', android: 'storefront' },
  cart: { ios: 'cart', android: 'shopping_cart' },
  chevron: { ios: 'chevron.right', android: 'chevron_right' },
  tag: { ios: 'tag', android: 'sell' },
  arrow: { ios: 'arrow.up.right', android: 'arrow_outward' },
  eye: { ios: 'eye', android: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off' },
} satisfies Record<string, { ios: SFSymbol; android: AndroidSymbol }>;

export type IconName = keyof typeof ICONS;

type IconProps = { name: IconName; size?: number; color?: ColorValue };

export function Icon({ name, size = 22, color = colors.dark }: IconProps) {
  const { ios, android } = ICONS[name];
  return <SymbolView name={{ ios, android, web: android }} size={size} tintColor={color} />;
}
