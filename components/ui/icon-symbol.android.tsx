import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight } from 'expo-symbols';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

import { ICON_SYMBOL_MAPPING, type IconSymbolName } from '@/components/ui/icon-symbol-mapping';
import posthog from 'posthog-react-native'

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
posthog.capture('fn_iconsymbol')
  return (
    <MaterialIcons
      color={color}
      size={size}
      name={ICON_SYMBOL_MAPPING[name]}
      style={style}
    />
  );
}
