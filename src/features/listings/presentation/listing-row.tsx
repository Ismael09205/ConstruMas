import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/presentation/components/app-text';
import { Card } from '@/shared/presentation/components/card';
import { Highlight } from '@/shared/presentation/components/highlight';
import { Icon } from '@/shared/presentation/components/icon';
import { colors, outline, radius, spacing } from '@/shared/presentation/theme';

import type { Listing } from '../domain/listing';
import { CONDITION_LABELS, describeAmount, formatPriceUsd } from './labels';
import { ListingPhoto } from './listing-photo';
import { StatusPill } from './status-pill';

type ListingCardProps = {
  listing: Listing;
  onPress: () => void;
};

const accessibilityLabelFor = (listing: Listing) => `${listing.title}, ${formatPriceUsd(listing.priceUsd)}`;

/** Carousel card: photo first, then name, amount and price in descending weight. */
export function ListingTile({ listing, onPress }: ListingCardProps) {
  return (
    <Card onPress={onPress} accessibilityLabel={accessibilityLabelFor(listing)} containerStyle={styles.tileContainer} style={styles.tile}>
      <View>
        <ListingPhoto url={listing.photos[0]?.url} accessibilityLabel={listing.title} style={styles.tilePhoto} />
        <ConditionTag listing={listing} />
      </View>
      <View style={styles.tileText}>
        <AppText variant="title" numberOfLines={2} style={styles.tileTitle}>
          {listing.title}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {describeAmount(listing)}
        </AppText>
        <Place location={listing.location} />
      </View>
      <Highlight variant="label" style={styles.tilePrice}>
        {formatPriceUsd(listing.priceUsd)}
      </Highlight>
    </Card>
  );
}

/** Full-width horizontal card used by the vendor's own list, with the listing status. */
export function ListingRow({ listing, onPress, showStatus = false }: ListingCardProps & { showStatus?: boolean }) {
  return (
    <Card tone="white" onPress={onPress} accessibilityLabel={accessibilityLabelFor(listing)} style={styles.row}>
      <ListingPhoto url={listing.photos[0]?.url} accessibilityLabel={listing.title} style={styles.rowPhoto} />
      <View style={styles.rowBody}>
        {showStatus ? <StatusPill status={listing.status} /> : null}
        <AppText variant="title" numberOfLines={2}>
          {listing.title}
        </AppText>
        <AppText variant="caption">{describeAmount(listing)}</AppText>
        <Place location={listing.location} />
        <AppText variant="price" style={styles.rowPrice}>
          {formatPriceUsd(listing.priceUsd)}
        </AppText>
      </View>
    </Card>
  );
}

function ConditionTag({ listing }: { listing: Listing }) {
  return (
    <Highlight tone="dark" variant="caption" style={styles.condition}>
      {CONDITION_LABELS[listing.condition]}
    </Highlight>
  );
}

function Place({ location }: { location: string }) {
  return (
    <View style={styles.place}>
      <Icon name="location" size={13} color={colors.darkMuted} />
      <AppText variant="caption" numberOfLines={1} style={styles.flex}>
        {location}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  condition: { position: 'absolute', left: spacing.sm, top: spacing.sm },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4 },

  tileContainer: { width: 168 },
  tile: { padding: spacing.sm + 2, gap: spacing.sm + 2 },
  tilePhoto: { width: '100%', aspectRatio: 1, borderRadius: radius.photo - 4, ...outline },
  tileText: { gap: 3, flexGrow: 1 },
  tileTitle: { fontSize: 16, lineHeight: 20 },
  tilePrice: { marginTop: 'auto' },

  row: { flexDirection: 'row', gap: spacing.md, padding: spacing.sm + 2 },
  rowPhoto: { width: 104, height: 104, borderRadius: radius.photo - 4, ...outline },
  rowBody: { flex: 1, gap: 4, paddingVertical: 2 },
  rowPrice: { marginTop: 'auto' },
});
