import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import { canStartConversation } from '@/features/chat/domain/conversation';
import { chatErrorMessage } from '@/features/chat/presentation/chat-messages';
import type { ListingId } from '@/shared/domain/ids';
import { useServices } from '@/shared/presentation/app-services';
import { AppButton } from '@/shared/presentation/components/app-button';
import { AppText } from '@/shared/presentation/components/app-text';
import { Card } from '@/shared/presentation/components/card';
import { ChoiceChips } from '@/shared/presentation/components/choice-chips';
import { Highlight } from '@/shared/presentation/components/highlight';
import { LoadingState, MessageState } from '@/shared/presentation/components/centered-state';
import { Icon } from '@/shared/presentation/components/icon';
import { Monogram } from '@/shared/presentation/components/monogram';
import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';
import { colors, offsetShadow, outline, radius, screenPadding, spacing } from '@/shared/presentation/theme';
import { useAsyncData } from '@/shared/presentation/use-async-data';

import { LISTING_STATUSES, type ListingStatus } from '../domain/catalog';
import type { Listing } from '../domain/listing';
import { CATEGORY_LABELS, CONDITION_LABELS, STATUS_LABELS, formatPriceUsd, formatQuantity } from './labels';
import { ListingPhoto } from './listing-photo';
import { listingErrorMessage } from './listing-messages';
import { StatusPill } from './status-pill';

const STATUS_CHOICES = LISTING_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));
const PHOTO_ASPECT = 0.9;
const SHEET_OVERLAP = radius.sheet;

export function ListingDetailScreen({ listingId }: { listingId: ListingId }) {
  const { listings } = useServices();
  const load = useCallback(() => listings.repository.findById(listingId), [listings, listingId]);
  const { data: listing, error, isLoading, reload } = useAsyncData(load);

  if (isLoading && !listing) return <LoadingState />;
  if (error) return <WithBackButton><MessageState message={GENERIC_ERROR_MESSAGE} actionTitle="Reintentar" onAction={reload} /></WithBackButton>;
  if (!listing) return <WithBackButton><MessageState title="Publicación no disponible" message="El vendedor la retiró o ya no está activa." /></WithBackButton>;

  return <ListingDetail listing={listing} onChanged={reload} />;
}

function ListingDetail({ listing, onChanged }: { listing: Listing; onChanged: () => Promise<void> }) {
  const { width } = useWindowDimensions();
  const photoHeight = width * PHOTO_ASPECT;
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  // Photo moves at half speed while scrolling up and stretches on pull-down.
  const photoStyle = useAnimatedStyle(() => {
    const y = scrollY.get();
    return {
      transform: [
        { translateY: y > 0 ? y * 0.5 : y },
        { scale: interpolate(y, [-photoHeight, 0], [2, 1], 'clamp') },
      ],
    };
  });

  return (
    <View style={styles.screen}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={styles.scrollContent}>
        <Animated.View style={[{ height: photoHeight }, photoStyle]}>
          <PhotoPager listing={listing} width={width} height={photoHeight} />
        </Animated.View>
        <View style={styles.sheet}>
          <ListingDetails listing={listing} />
        </View>
      </Animated.ScrollView>
      <BackButton />
      <ListingActions listing={listing} onChanged={onChanged} />
    </View>
  );
}

function PhotoPager({ listing, width, height }: { listing: Listing; width: number; height: number }) {
  const [page, setPage] = useState(0);
  if (listing.photos.length === 0) {
    return <ListingPhoto url={undefined} accessibilityLabel={listing.title} style={{ width, height }} />;
  }
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}>
        {listing.photos.map((photo, index) => (
          <ListingPhoto
            key={photo.path}
            url={photo.url}
            accessibilityLabel={`Foto ${index + 1} de ${listing.photos.length}: ${listing.title}`}
            style={{ width, height }}
          />
        ))}
      </ScrollView>
      {listing.photos.length > 1 ? (
        <View style={styles.dots}>
          {listing.photos.map((photo, index) => (
            <View key={photo.path} style={[styles.dot, index === page && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ListingDetails({ listing }: { listing: Listing }) {
  return (
    <View style={styles.details}>
      <View style={styles.titleBlock}>
        <View style={styles.tags}>
          <Highlight tone="grey" variant="label">
            {CATEGORY_LABELS[listing.category]}
          </Highlight>
          {listing.status !== 'active' ? <StatusPill status={listing.status} /> : null}
        </View>
        <AppText variant="display" style={styles.title} accessibilityRole="header">
          {listing.title}
        </AppText>
        <Highlight variant="heading" style={styles.price}>
          {formatPriceUsd(listing.priceUsd)}
        </Highlight>
      </View>

      <Card tone="dark" style={styles.specs}>
        <Spec label="Cantidad" value={formatQuantity(listing.quantity, listing.unit)} />
        <View style={styles.specDivider} />
        <Spec label="Condición" value={CONDITION_LABELS[listing.condition]} />
        <View style={styles.specDivider} />
        <Spec label="Ubicación" value={listing.location} />
      </Card>

      {listing.description ? (
        <View style={styles.description}>
          <Highlight variant="title" accessibilityRole="header">
            Descripción
          </Highlight>
          <AppText variant="body">{listing.description}</AppText>
        </View>
      ) : null}

      <Card tone="grey" style={styles.vendor}>
        <Monogram name={listing.vendorName} size={52} />
        <View style={styles.flex}>
          <AppText variant="caption">Publicado por</AppText>
          <AppText variant="title">{listing.vendorName}</AppText>
        </View>
      </Card>
    </View>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.spec}>
      <AppText variant="caption" style={styles.specLabel}>
        {label}
      </AppText>
      <AppText variant="label" numberOfLines={2} style={styles.specValue}>
        {value}
      </AppText>
    </View>
  );
}

function BackButton() {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Volver"
      onPress={() => router.back()}
      hitSlop={8}
      style={({ pressed }) => [styles.back, { top: insets.top + spacing.sm }, pressed && styles.pressed]}>
      <Icon name="back" size={20} color={colors.dark} />
    </Pressable>
  );
}

function WithBackButton({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.screen}>
      {children}
      <BackButton />
    </View>
  );
}

function ListingActions({ listing, onChanged }: { listing: Listing; onChanged: () => Promise<void> }) {
  const profile = useSignedInProfile();
  if (profile.id === listing.vendorId) return <OwnerActions listing={listing} onChanged={onChanged} />;
  if (canStartConversation(listing, profile)) return <ContactVendorBar listing={listing} />;
  return null;
}

function BottomBar({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.sm }]}>{children}</View>;
}

function ContactVendorBar({ listing }: { listing: Listing }) {
  const { chat } = useServices();
  const buyer = useSignedInProfile();
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  async function contactVendor() {
    setIsStarting(true);
    setError(null);
    try {
      const conversationId = await chat.start.execute({ buyer, listing });
      router.push(`/chat/${conversationId}`);
    } catch (caught) {
      setError(chatErrorMessage(caught));
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <BottomBar>
      {error ? <AppText variant="error">{error}</AppText> : null}
      <View style={styles.contactRow}>
        <View style={styles.contactPrice}>
          <AppText variant="caption">Precio</AppText>
          <AppText variant="price" style={styles.contactPriceValue}>
            {formatPriceUsd(listing.priceUsd)}
          </AppText>
        </View>
        <View style={styles.flex}>
          <AppButton title="Escribir" icon="chat" onPress={contactVendor} isLoading={isStarting} accessibilityLabel="Escribir al vendedor" />
        </View>
      </View>
    </BottomBar>
  );
}

function OwnerActions({ listing, onChanged }: { listing: Listing; onChanged: () => Promise<void> }) {
  const { listings } = useServices();
  const owner = useSignedInProfile();
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(listingErrorMessage(caught));
    }
  }

  const changeStatus = (status: ListingStatus) =>
    run(async () => {
      await listings.repository.changeStatus(listing.id, status);
      await onChanged();
    });

  const confirmDelete = () =>
    Alert.alert('Eliminar publicación', 'Se borrarán la publicación y sus fotos. Esta acción no se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await listings.remove.execute({ actor: owner, listingId: listing.id });
            router.back();
          }),
      },
    ]);

  return (
    <BottomBar>
      <ChoiceChips label="Estado" choices={STATUS_CHOICES} selected={listing.status} onSelect={changeStatus} />
      {error ? <AppText variant="error">{error}</AppText> : null}
      <View style={styles.ownerButtons}>
        <View style={styles.flex}>
          <AppButton title="Editar" icon="edit" variant="secondary" onPress={() => router.push(`/listing/edit/${listing.id}`)} />
        </View>
        <AppButton title="Eliminar" icon="delete" variant="danger" onPress={confirmDelete} />
      </View>
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl * 4 },
  sheet: {
    marginTop: -SHEET_OVERLAP,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.dark,
    marginHorizontal: -1,
    paddingHorizontal: screenPadding + 1,
    paddingTop: spacing.lg,
  },
  details: { gap: spacing.lg },
  titleBlock: { gap: spacing.sm },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  title: { fontSize: 32, lineHeight: 36 },
  price: { marginTop: spacing.xs },
  specs: { flexDirection: 'row', paddingVertical: spacing.lg - 4 },
  spec: { flex: 1, paddingHorizontal: spacing.md - 2, gap: 4 },
  specLabel: { color: colors.green },
  specValue: { color: colors.white },
  specDivider: { width: 1, backgroundColor: colors.white, opacity: 0.25 },
  description: { gap: spacing.sm },
  vendor: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  dots: { position: 'absolute', bottom: SHEET_OVERLAP + spacing.sm, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.white, ...outline },
  dotActive: { width: 22, backgroundColor: colors.green },
  back: {
    position: 'absolute',
    left: screenPadding,
    width: 46,
    height: 46,
    borderRadius: radius.control,
    backgroundColor: colors.white,
    ...outline,
    ...offsetShadow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.dark,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  ownerButtons: { flexDirection: 'row', gap: spacing.sm },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  contactPrice: { flexShrink: 0 },
  contactPriceValue: { fontSize: 24, lineHeight: 30 },
});
