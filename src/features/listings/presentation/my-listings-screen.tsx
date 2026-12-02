import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import { useServices } from '@/shared/presentation/app-services';
import { AppButton } from '@/shared/presentation/components/app-button';
import { AppText } from '@/shared/presentation/components/app-text';
import { LoadingState, MessageState } from '@/shared/presentation/components/centered-state';
import { Highlight } from '@/shared/presentation/components/highlight';
import { ScreenHeader } from '@/shared/presentation/components/screen-header';
import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';
import { colors, fonts, outline, radius, screenPadding, spacing } from '@/shared/presentation/theme';
import { useAsyncData } from '@/shared/presentation/use-async-data';

import { LISTING_STATUSES, type ListingStatus } from '../domain/catalog';
import type { Listing } from '../domain/listing';
import { ListingRow } from './listing-row';

const ALL_STATUSES = 'all';
type StatusFilter = ListingStatus | typeof ALL_STATUSES;
const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: ALL_STATUSES, label: 'Todas' },
  ...LISTING_STATUSES.map((value) => ({ value, label: { active: 'Activas', paused: 'Pausadas', sold: 'Vendidas' }[value] })),
];

export function MyListingsScreen() {
  const { listings } = useServices();
  const vendor = useSignedInProfile();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  const load = useCallback(() => listings.repository.findByVendor(vendor.id), [listings, vendor.id]);
  const { data, error, isLoading, reload } = useAsyncData(load);
  const visible = (data ?? []).filter((listing) => statusFilter === ALL_STATUSES || listing.status === statusFilter);
  const publish = () => router.push('/listing/new');
  const selectedLabel = STATUS_FILTERS.find((filter) => filter.value === statusFilter)?.label ?? '';

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={visible}
      keyExtractor={(listing) => listing.id}
      onRefresh={reload}
      refreshing={false}
      ListHeaderComponent={
        <View style={styles.header}>
          <ScreenHeader
            tone="band"
            title="Publicaciones"
            subtitle="Lo que tienes a la venta y su estado."
            trailing={<AppButton title="Publicar" icon="add" variant="accent" compact onPress={publish} />}>
            <StatusTiles listings={data ?? []} selected={statusFilter} onSelect={setStatusFilter} />
          </ScreenHeader>
          {visible.length > 0 ? (
            <View style={styles.listTitle}>
              <Highlight variant="heading" accessibilityRole="header">
                {selectedLabel}
              </Highlight>
              <Highlight tone="dark" variant="label">
                {visible.length}
              </Highlight>
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        isLoading ? (
          <LoadingState />
        ) : error ? (
          <MessageState message={GENERIC_ERROR_MESSAGE} actionTitle="Reintentar" onAction={reload} />
        ) : statusFilter === ALL_STATUSES ? (
          <MessageState
            title="Todavía no publicas nada"
            message="Toma una foto de lo que te sobró, ponle precio y los compradores te escribirán."
            actionTitle="Publicar material"
            onAction={publish}
          />
        ) : (
          <MessageState message="No tienes publicaciones con este estado." />
        )
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <ListingRow listing={item} showStatus onPress={() => router.push(`/listing/${item.id}`)} />
        </View>
      )}
    />
  );
}

type StatusTilesProps = { listings: Listing[]; selected: StatusFilter; onSelect: (filter: StatusFilter) => void };

/** One tile per status with its count; the selected tile turns Green and lifts on the offset shadow. */
function StatusTiles({ listings, selected, onSelect }: StatusTilesProps) {
  const countFor = (filter: StatusFilter) =>
    filter === ALL_STATUSES ? listings.length : listings.filter((listing) => listing.status === filter).length;

  return (
    <View style={styles.tiles} accessibilityRole="tablist" accessibilityLabel="Estado">
      {STATUS_FILTERS.map((filter) => {
        const isSelected = filter.value === selected;
        const count = countFor(filter.value);
        return (
          <Pressable
            key={filter.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${filter.label}: ${count}`}
            onPress={() => onSelect(filter.value)}
            style={({ pressed }) => [styles.tile, isSelected && styles.tileSelected, pressed && styles.tilePressed]}>
            <AppText style={styles.tileCount}>{count}</AppText>
            <AppText variant="caption" numberOfLines={1} style={styles.tileLabel}>
              {filter.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingBottom: spacing.xl, gap: spacing.md },
  header: { gap: spacing.lg },
  item: { paddingHorizontal: screenPadding },
  listTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: screenPadding },

  tiles: { flexDirection: 'row', gap: spacing.sm, paddingBottom: 4 },
  tile: {
    flex: 1,
    ...outline,
    backgroundColor: colors.white,
    borderRadius: radius.control,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  tileSelected: { backgroundColor: colors.green, boxShadow: `0px 4px 0px 0px ${colors.dark}` },
  tilePressed: { opacity: 0.8 },
  tileCount: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 26, color: colors.dark },
  tileLabel: { color: colors.dark },
});
