import { Tabs } from 'expo-router/tabs';
import type { ColorValue } from 'react-native';

import { useSession } from '@/features/auth/presentation/session-provider';
import { Icon, type IconName } from '@/shared/presentation/components/icon';
import { colors, fonts, radius } from '@/shared/presentation/theme';

const TAB_INACTIVE = 'rgba(255, 255, 255, 0.6)';

function tabOptions(title: string, icon: IconName) {
  return {
    title,
    tabBarIcon: ({ color }: { color: ColorValue }) => <Icon name={icon} size={22} color={color} />,
  };
}

export default function TabsLayout() {
  const session = useSession();
  const isVendor = session.status === 'signed_in' && session.profile.role === 'vendor';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Positivus footer: Dark block with rounded top corners; the active tab turns Green.
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: TAB_INACTIVE,
        tabBarStyle: {
          backgroundColor: colors.dark,
          borderTopWidth: 0,
          borderTopLeftRadius: radius.card,
          borderTopRightRadius: radius.card,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        sceneStyle: { backgroundColor: colors.white },
      }}>
      <Tabs.Screen name="index" options={tabOptions('Explorar', 'search')} />
      <Tabs.Protected guard={isVendor}>
        <Tabs.Screen name="my-listings" options={tabOptions('Publicaciones', 'inventory')} />
      </Tabs.Protected>
      <Tabs.Screen name="conversations" options={tabOptions('Mensajes', 'chat')} />
      <Tabs.Screen name="profile" options={tabOptions('Perfil', 'person')} />
    </Tabs>
  );
}
