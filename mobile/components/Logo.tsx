import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';
import { CUFF, HAND } from './thumb-paths';

type LogoProps = {
  size: number;
  /** Pick the version drawn for the color behind it. */
  on?: 'light' | 'green';
  /** Set when the name "Porchlight" is written next to it, so it isn't read twice. */
  decorative?: boolean;
};

/** Same artwork as design/logo/mark-on-*.svg. */
export function Logo({ size, on = 'light', decorative = false }: LogoProps) {
  const house = on === 'light' ? colors.green : colors.white;
  const detail = on === 'light' ? colors.background : colors.green;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="4 6 92 92"
      {...(decorative
        ? { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' }
        : { accessible: true, accessibilityRole: 'image', accessibilityLabel: 'Porchlight logo' })}
    >
      <Path
        d="M14 8 H56 Q66 8 66 18 V44 Q66 54 56 54 H28 L14 66 V54 Q6 52 6 44 V18 Q6 8 14 8 Z"
        fill={house}
      />
      <Circle cx="25" cy="22" r="7" fill={detail} />
      <Path d="M14 47 V43 A11 11 0 0 1 36 43 V47 Z" fill={detail} />
      <Path d="M43 22 L53 13 L63 22 H60 V32 H46 V22 Z" fill={detail} />
      <Path d="M51 32 V26 H55 V32 Z" fill={house} />
      <Path
        d="M50 40 H86 Q94 40 94 50 V76 Q94 84 86 86 V96 L72 86 H50 Q40 86 40 76 V50 Q40 40 50 40 Z"
        fill={colors.amber}
      />
      <Circle cx="73" cy="57" r="7" fill={detail} />
      <Path d="M62 83 V78 A11 11 0 0 1 84 78 V83 Z" fill={detail} />
      <Path d="M65 54.5 A8 8.5 0 0 1 81 54.5 Z" fill={detail} />
      <Path d="M63.5 53.5 H82.5 Q83.5 54.7 82.5 55.9 H63.5 Q62.5 54.7 63.5 53.5 Z" fill={detail} />
      <Path d="M65.5 55.9 H80.5 V57.2 H65.5 Z" fill={colors.amber} />
      <Circle cx="49" cy="47" r="12.5" fill={detail} />
      <Circle cx="49" cy="47" r="10.5" fill={house} />
      <G transform="translate(49 47)">
        <Path d={CUFF} fill={detail} />
        <Path d={HAND} fill={detail} />
      </G>
    </Svg>
  );
}
