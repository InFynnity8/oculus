import { Text } from 'react-native';

import { AppText, type AppTextProps } from '@/components/ui/text';

/** Renders paragraphs (blank-line separated) with **bold** spans. */
export function RichText({ text, ...props }: { text: string } & AppTextProps) {
  const paragraphs = text.split(/\n\n/);
  return (
    <>
      {paragraphs.map((para, i) => (
        <AppText key={i} {...props} style={[{ marginBottom: i < paragraphs.length - 1 ? 12 : 0 }, props.style]}>
          {para.split(/(\*\*[^*]+\*\*)/g).map((chunk, j) =>
            chunk.startsWith('**') && chunk.endsWith('**') ? (
              <Text key={j} style={{ fontFamily: 'Jakarta-Bold' }}>
                {chunk.slice(2, -2)}
              </Text>
            ) : (
              <Text key={j}>{chunk}</Text>
            ),
          )}
        </AppText>
      ))}
    </>
  );
}
