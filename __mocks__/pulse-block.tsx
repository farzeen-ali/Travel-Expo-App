import { View } from 'react-native';

type PulseBlockProps = {
  className: string;
};

export function PulseBlock({ className }: PulseBlockProps) {
  return <View className={className} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}