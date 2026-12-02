import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import { useServices } from '@/shared/presentation/app-services';
import { AppText } from '@/shared/presentation/components/app-text';
import { BrandMark } from '@/shared/presentation/components/brand-mark';
import { LoadingState, MessageState } from '@/shared/presentation/components/centered-state';
import { Highlight } from '@/shared/presentation/components/highlight';
import { Icon } from '@/shared/presentation/components/icon';
import { TextField } from '@/shared/presentation/components/text-field';
import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';
import { colors, fonts, outline, radius, screenPadding, spacing } from '@/shared/presentation/theme';
import { useAsyncData } from '@/shared/presentation/use-async-data';

import { CATEGORIES, type Category } from '../domain/catalog';
import type { Listing } from '../domain/listing';
import { CATEGORY_LABELS } from './labels';
import { ListingRow, ListingTile } from './listing-row';

const ALL_CATEGORIES = 'all';
type CategoryFilter = Category | typeof ALL_CATEGORIES;
const CATEGORY_FILTERS: { value: CategoryFilter; label: string }[] = [
  { value: ALL_CATEGORIES, label: 'Todo' },
  ...CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })),
];
const SEARCH_DEBOUNCE_MS = 350;
/** The "recent" carousel only appears when there are enough listings to also fill the list below. */
const RECENT_COUNT = 5;

export function ExploreScreen() {
  const { listings } = useServices();
  const [searchText, setSearchText] = useState('');
  const search = useDebouncedValue(searchText, SEARCH_DEBOUNCE_MS);
  const [category, setCategory] = useState<CategoryFilter>(ALL_CATEGORIES);

  const load = useCallback(
    () => listings.repository.browseActive({ search, category: category === ALL_CATEGORIES ? null : category }),
    [listings, search, category],
  );
  const { data, error, isLoading, reload } = useAsyncData(load);
  const isFiltering = search.trim() !== '' || category !== ALL_CATEGORIES;
  const open = (listing: Listing) => router.push(`/listing/${listing.id}`);

  const all = data ?? [];
  const showRecent = !isFiltering && all.length > RECENT_COUNT;
  const recent = showRecent ? all.slice(0, RECENT_COUNT) : [];
  const rest = showRecent ? all.slice(RECENT_COUNT) : all;
  const listTitle = isFiltering ? 'Resultados' : showRecent ? 'Más materiales' : 'Todos los materiales';

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      data={rest}
      keyExtractor={(listing) => listing.id}
      onRefresh={reload}
      refreshing={false}
      ListHeaderComponent={
        <View style={styles.header}>
          <Hero searchText={searchText} onSearchChange={setSearchText} />
          <CategoryCarousel selected={category} onSelect={setCategory} />
          {showRecent ? (
            <Section title="Recién publicados">
              <FlatList
                horizontal
                data={recent}
                keyExtractor={(listing) => listing.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carousel}
                renderItem={({ item }) => <ListingTile listing={item} onPress={() => open(item)} />}
              />
            </Section>
          ) : null}
          {rest.length > 0 ? <SectionTitle title={listTitle} count={rest.length} /> : null}
        </View>
      }
      ListEmptyComponent={
        isLoading ? (
          <LoadingState />
        ) : error ? (
          <MessageState message={GENERIC_ERROR_MESSAGE} actionTitle="Reintentar" onAction={reload} />
        ) : (
          <MessageState
            animation="emptySearch"
            title={isFiltering ? 'Nada con ese nombre por ahora' : 'Aún no hay materiales publicados'}
            message={isFiltering ? 'Prueba con otra palabra o elige otra categoría.' : 'Vuelve pronto: los vendedores publican sobrantes cada día.'}
          />
        )
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <ListingRow listing={item} onPress={() => open(item)} />
        </View>
      )}
    />
  );
}

/** Positivus Dark block: greeting and the search box, with the large rounded bottom corners. */
function Hero({ searchText, onSearchChange }: { searchText: string; onSearchChange: (text: string) => void }) {
  const profile = useSignedInProfile();
  const insets = useSafeAreaInsets();
  const firstName = profile.fullName.split(' ')[0];
  // Light status bar icons over the Dark hero, restored when leaving the tab.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );
  return (
    <View style={[styles.hero, { paddingTop: insets.top + spacing.md }]}>
      <BrandMark onDark size={20} />
      <View style={styles.greeting}>
        <AppText variant="heading" style={styles.onDark}>
          Hola, {firstName}
        </AppText>
        <AppText variant="body" style={styles.onDark}>
          ¿Qué material buscas hoy?
        </AppText>
      </View>
      <TextField
        label="Buscar material"
        hideLabel
        placeholder="Porcelanato, cable, gypsum…"
        value={searchText}
        onChangeText={onSearchChange}
        returnKeyType="search"
        leading={<Icon name="search" size={20} color={colors.dark} />}
      />
    </View>
  );
}

function CategoryCarousel({ selected, onSelect }: { selected: CategoryFilter; onSelect: (value: CategoryFilter) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categories}
      accessibilityRole="tablist"
      accessibilityLabel="Categorías">
      {CATEGORY_FILTERS.map((filter) => {
        const isSelected = filter.value === selected;
        return (
          <Pressable
            key={filter.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(filter.value)}
            style={({ pressed }) => [styles.category, isSelected && styles.categorySelected, pressed && styles.categoryPressed]}>
            <AppText style={styles.categoryText}>{filter.label}</AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <SectionTitle title={title} />
      {children}
    </View>
  );
}

function SectionTitle({ title, count }: { title: string; count?: number }) {
  return (
    <View style={styles.sectionTitle}>
      <Highlight variant="heading" accessibilityRole="header">
        {title}
      </Highlight>
      {count !== undefined ? (
        <Highlight tone="dark" variant="label">
          {count}
        </Highlight>
      ) : null}
    </View>
  );
}

function useDebouncedValue<Value>(value: Value, delayMs: number): Value {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingBottom: spacing.xl, gap: spacing.md },
  header: { gap: spacing.lg },
  item: { paddingHorizontal: screenPadding },
  onDark: { color: colors.white },

  hero: {
    backgroundColor: colors.dark,
    paddingHorizontal: screenPadding,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.sheet,
    borderBottomRightRadius: radius.sheet,
    gap: spacing.lg - 4,
  },
  greeting: { gap: 2 },

  categories: { gap: spacing.sm, paddingHorizontal: screenPadding, paddingBottom: 5 },
  category: {
    ...outline,
    backgroundColor: colors.grey,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  categorySelected: { backgroundColor: colors.green, boxShadow: `0px 4px 0px 0px ${colors.dark}` },
  categoryPressed: { opacity: 0.8 },
  categoryText: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.dark },

  section: { gap: spacing.md },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: screenPadding },
  carousel: { gap: spacing.md - 2, paddingHorizontal: screenPadding, paddingBottom: 5 },
});
