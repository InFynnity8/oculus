import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const EYE = 'M150 512 C 300 300, 724 300, 874 512 C 724 724, 300 724, 150 512 Z';

/** The Oculus mark: an eye reading music (same artwork as the app icon). */
export function LogoMark({ size = 96, background = true }: { size?: number; background?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024">
      <Defs>
        <LinearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3A22B8" />
          <Stop offset="0.55" stopColor="#5B3DF5" />
          <Stop offset="1" stopColor="#8B6CFF" />
        </LinearGradient>
        <RadialGradient id="lg-iris" cx="0.5" cy="0.42" r="0.62">
          <Stop offset="0" stopColor="#FFD877" />
          <Stop offset="1" stopColor="#E39A12" />
        </RadialGradient>
        <ClipPath id="lg-eye">
          <Path d={EYE} />
        </ClipPath>
      </Defs>
      {background && <Rect width="1024" height="1024" rx="230" fill="url(#lg-bg)" />}
      <G transform="translate(512 540) scale(1.08) translate(-512 -512)">
        <Path d={EYE} fill="#FFFDF7" />
        <G clipPath="url(#lg-eye)">
          {[392, 452, 512, 572, 632].map((y) => (
            <Line key={y} x1="120" y1={y} x2="904" y2={y} stroke="#CBC4EC" strokeWidth="10" />
          ))}
        </G>
        <Circle cx="512" cy="512" r="152" fill="url(#lg-iris)" />
        <Ellipse cx="492" cy="536" rx="86" ry="60" transform="rotate(-24 492 536)" fill="#14162B" />
        <Rect x="558" y="236" width="26" height="290" rx="13" fill="#14162B" />
        <Path d="M584 236 C 646 260, 700 306, 680 382 C 670 334, 632 310, 584 304 Z" fill="#14162B" />
        <Circle cx="460" cy="514" r="17" fill="#FFFDF7" opacity={0.92} />
        <Path d={EYE} fill="none" stroke="#14162B" strokeWidth="22" strokeLinejoin="round" />
      </G>
    </Svg>
  );
}
