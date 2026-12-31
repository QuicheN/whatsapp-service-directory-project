import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';

export function NeighborAvatar({ size = 36 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      accessible
      accessibilityRole="image"
      accessibilityLabel="Neighbor"
    >
      <Circle cx="20" cy="20" r="20" fill={colors.green} />
      <Circle cx="20" cy="15" r="6" fill={colors.white} />
      <Path d="M10 32 V31 A10 9 0 0 1 30 31 V32 Z" fill={colors.white} />
    </Svg>
  );
}

export function ContractorAvatar({ size = 44 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      accessible
      accessibilityRole="image"
      accessibilityLabel="Contractor"
    >
      <Circle cx="20" cy="20" r="20" fill={colors.amber} />
      <Circle cx="20" cy="17" r="6" fill={colors.green} />
      <Path d="M10 34 V33 A10 9 0 0 1 30 33 V34 Z" fill={colors.green} />
      <Path d="M13 14.5 A7 7.5 0 0 1 27 14.5 Z" fill={colors.green} />
      <Path d="M11.5 13.8 H28.5 V16 H11.5 Z" fill={colors.green} />
      <Path d="M13.5 16 H26.5 V17.2 H13.5 Z" fill={colors.amber} />
    </Svg>
  );
}
