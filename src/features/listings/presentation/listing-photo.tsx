import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/shared/presentation/components/icon';
import { colors } from '@/shared/presentation/theme';

type ListingPhotoProps = {
  url: string | undefined;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
};

/** Material photo on a Grey ground; without a photo it shows a quiet box mark. */
export function ListingPhoto({ url, accessibilityLabel, style }: ListingPhotoProps) {
  return (
    <View style={[styles.frame, style]}>
      {url ? (
        <Image source={url} style={styles.image} contentFit="cover" transition={180} accessibilityLabel={accessibilityLabel} />
      ) : (
        <View style={styles.placeholder} accessibilityLabel={`${accessibilityLabel}, sin foto`}>
          <Icon name="inventory" size={28} color={colors.dark} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { backgroundColor: colors.grey, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', opacity: 0.5 },
});
