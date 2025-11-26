import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface NavItem {
  name: string;
  icon: string;
  route: string;
}

const navItems: NavItem[] = [
  { name: 'Inicio', icon: 'home', route: "/home" },
  //{ name: 'Comunidad', icon: 'account-group', route: "/community" },
  { name: 'Estadísticas', icon: 'chart-bar', route: "/stats" },
  { name: 'Perfil', icon: 'account', route: "/profile" },
];

export const BottomNav = () => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  console.log(pathname)
  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 8 }]}>
      {navItems.map((item) => {
        const active = pathname === item.route || pathname.startsWith(`${item.route}/`);
        
        return (
          <TouchableOpacity
            key={item.name}
            style={styles.item}
            onPress={() => router.push(item.route as any)}
          >
            <MaterialCommunityIcons
              name={item.icon as any}
              size={24}
              color={active ? '#6c63ff' : '#888'}
            />
            <Text style={[styles.label, { color: active ? '#6c63ff' : '#888' }]}>{item.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 8,
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    backgroundColor: '#fff',
    position: 'absolute', // fijado
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  item: { alignItems: 'center' },
  label: { fontSize: 12, marginTop: 2 },
});
