import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';
import { CUFF, HAND } from './thumb-paths';

export type RatingTone = 'positive' | 'mixed' | 'negative';

const LABELS: Record<RatingTone, string> = {
  positive: 'Thumbs up',
  mixed: 'Mixed',
  negative: 'Thumbs down',
};

export function RatingIcon({ tone, size = 40 }: { tone: RatingTone; size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="-11 -11 22 22"
      accessible
      accessibilityRole="image"
      accessibilityLabel={LABELS[tone]}
    >
      {tone === 'mixed' ? (
        <>
          <Circle r="11" fill={colors.amber} />
          <Path
            d="M-6 1 Q-3 -3.5 0 0 T6 -1"
            fill="none"
            stroke={colors.text}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <Circle r="11" fill={tone === 'positive' ? colors.green : colors.mutedText} />
          <G transform={tone === 'negative' ? 'scale(1 -1)' : undefined}>
            <Path d={CUFF} fill={colors.white} />
            <Path d={HAND} fill={colors.white} />
          </G>
        </>
      )}
    </Svg>
  );
}
