import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomOut } from 'react-native-reanimated';

import { AppText } from '@/shared/presentation/components/app-text';
import { Icon } from '@/shared/presentation/components/icon';
import { colors, outline, radius, spacing } from '@/shared/presentation/theme';

import type { PhotoInput } from '../application/ports';
import { PHOTO_COUNT } from '../domain/listing';
import { pickListingPhoto, type PhotoSource } from './pick-listing-photo';

/** A photo in the form: either already stored (has a public URL) or picked on the device. */
export type FormPhoto = PhotoInput & { previewUri: string };

type PhotoPickerFieldProps = {
  photos: FormPhoto[];
  onChange: (photos: FormPhoto[]) => void;
  error?: string;
};

const SLOTS = Array.from({ length: PHOTO_COUNT.max }, (_, index) => index);

export function PhotoPickerField({ photos, onChange, error }: PhotoPickerFieldProps) {
  const [notice, setNotice] = useState<string | null>(null);

  async function addPhoto(source: PhotoSource) {
    setNotice(null);
    const result = await pickListingPhoto(source);
    if (result.status === 'permission_denied') return setNotice('Activa el permiso de fotos o cámara en los ajustes del teléfono.');
    if (result.status === 'picked') onChange([...photos, { kind: 'local', uri: result.uri, previewUri: result.uri }]);
  }

  const chooseSource = () =>
    Alert.alert('Agregar foto', 'Muestra el material completo y su estado.', [
      { text: 'Tomar foto', onPress: () => addPhoto('camera') },
      { text: 'Elegir de la galería', onPress: () => addPhoto('library') },
      { text: 'Cancelar', style: 'cancel' },
    ]);

  const message = error ?? notice;
  return (
    <View style={styles.field}>
      <View style={styles.row}>
        {SLOTS.map((slot) => {
          const photo = photos[slot];
          if (photo) {
            return (
              <Animated.View key={photo.previewUri} entering={FadeIn.duration(220)} exiting={ZoomOut.duration(160)} style={styles.slot}>
                <Image source={photo.previewUri} style={styles.image} contentFit="cover" accessibilityLabel={`Foto ${slot + 1}`} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Quitar foto ${slot + 1}`}
                  hitSlop={8}
                  onPress={() => onChange(photos.filter((other) => other !== photo))}
                  style={styles.remove}>
                  <Icon name="close" size={16} color={colors.green} />
                </Pressable>
              </Animated.View>
            );
          }
          const isNextSlot = slot === photos.length;
          return (
            <Pressable
              key={`empty-${slot}`}
              accessibilityRole="button"
              accessibilityLabel="Agregar foto"
              disabled={!isNextSlot}
              onPress={chooseSource}
              style={({ pressed }) => [styles.slot, styles.empty, error ? styles.emptyError : null, !isNextSlot && styles.waiting, pressed && styles.pressed]}>
              <Icon name="addPhoto" size={26} color={colors.dark} />
              <AppText variant="label" style={styles.emptyText}>
                {slot === 0 ? 'Foto principal' : 'Otra vista'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {message ? <AppText variant="error">{message}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  slot: { flex: 1, aspectRatio: 4 / 3, borderRadius: radius.photo, overflow: 'hidden', ...outline },
  image: { width: '100%', height: '100%' },
  empty: {
    backgroundColor: colors.grey,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderStyle: 'dashed',
  },
  emptyError: { borderColor: colors.error },
  emptyText: { color: colors.dark },
  waiting: { opacity: 0.45 },
  pressed: { opacity: 0.75 },
  remove: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
