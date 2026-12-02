import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import { useServices } from '@/shared/presentation/app-services';
import { AppText } from '@/shared/presentation/components/app-text';
import { Card } from '@/shared/presentation/components/card';
import { LoadingState, MessageState } from '@/shared/presentation/components/centered-state';
import { Icon } from '@/shared/presentation/components/icon';
import { Monogram } from '@/shared/presentation/components/monogram';
import { ScreenHeader } from '@/shared/presentation/components/screen-header';
import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';
import { colors, screenPadding, spacing } from '@/shared/presentation/theme';
import { useAsyncData } from '@/shared/presentation/use-async-data';

import { counterpartName, type Conversation } from '../domain/conversation';

export function ConversationsScreen() {
  const { chat } = useServices();
  const profile = useSignedInProfile();
  const load = useCallback(() => chat.conversations.listForUser(profile.id), [chat, profile.id]);
  const { data, error, isLoading, reload } = useAsyncData(load);

  const emptyMessage =
    profile.role === 'customer'
      ? 'Abre una publicación y escribe al vendedor para coordinar la compra.'
      : 'Cuando un comprador te escriba sobre una publicación, la conversación aparecerá aquí.';

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data ?? []}
      keyExtractor={(conversation) => conversation.id}
      onRefresh={reload}
      refreshing={false}
      ListHeaderComponent={<ScreenHeader title="Mensajes" subtitle="Coordina precio, entrega y recojo." />}
      ListEmptyComponent={
        isLoading ? (
          <LoadingState />
        ) : error ? (
          <MessageState message={GENERIC_ERROR_MESSAGE} actionTitle="Reintentar" onAction={reload} />
        ) : (
          <MessageState animation="chatEmpty" title="Sin conversaciones todavía" message={emptyMessage} />
        )
      }
      renderItem={({ item }) => <ConversationRow conversation={item} viewerName={counterpartName(item, profile.id)} />}
    />
  );
}

function ConversationRow({ conversation, viewerName }: { conversation: Conversation; viewerName: string }) {
  return (
    <View style={styles.item}>
      <Card
        tone="white"
        onPress={() => router.push(`/chat/${conversation.id}`)}
        accessibilityLabel={`Conversación con ${viewerName} sobre ${conversation.listingTitle}`}
        style={styles.row}>
        <Monogram name={viewerName} size={48} />
        <View style={styles.text}>
          <AppText variant="title" numberOfLines={1}>
            {viewerName}
          </AppText>
          <View style={styles.listing}>
            <Icon name="tag" size={13} color={colors.darkMuted} />
            <AppText variant="caption" numberOfLines={1} style={styles.flex}>
              {conversation.listingTitle}
            </AppText>
          </View>
        </View>
        <View style={styles.arrow}>
          <Icon name="arrow" size={16} color={colors.green} />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingBottom: spacing.xl, gap: spacing.md },
  item: { paddingHorizontal: screenPadding },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md - 2 },
  text: { flex: 1, gap: 2 },
  listing: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  flex: { flex: 1 },
  arrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
});
