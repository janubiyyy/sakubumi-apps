import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors, spacing, typography, radius } from '../theme/colors';

const ProfileScreen = () => {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);
  };

  const initials = user?.name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || '?';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Profil</Text>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user?.name || '-'}</Text>
          <Text style={styles.email}>{user?.email || '-'}</Text>
        </View>

        {/* Info Card */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={18} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Nama</Text>
              <Text style={styles.infoValue}>{user?.name || '-'}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={18} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{user?.email || '-'}</Text>
            </View>
          </View>
        </Card>

        {/* Menu */}
        <Card style={styles.menuCard}>
          <TouchableOpacity style={styles.menuRow}>
            <Ionicons name="grid-outline" size={20} color={colors.primary} />
            <Text style={styles.menuLabel}>Kelola Kategori</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuRow}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.menuLabel}>Tentang Aplikasi</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        </Card>

        {/* App Version */}
        <Text style={styles.version}>Saku Bumi v1.0.0 🌿</Text>
        <Text style={styles.tagline}>Catat Uangmu, Sayangi Bumimu</Text>

        {/* Logout */}
        <Button
          title="🚪 Keluar dari Akun"
          variant="outline"
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  title: { ...typography.h2, marginBottom: spacing.lg },
  avatarSection: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: { color: colors.white, fontSize: 32, fontWeight: '700' },
  name: { ...typography.h2, textAlign: 'center' },
  email: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  infoCard: { marginBottom: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  infoContent: { marginLeft: spacing.md, flex: 1 },
  infoLabel: { ...typography.caption, color: colors.textMuted },
  infoValue: { ...typography.body, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.divider },
  menuCard: { marginBottom: spacing.md },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
  menuLabel: { ...typography.body, flex: 1 },
  version: { ...typography.bodySmall, textAlign: 'center', color: colors.textMuted, marginBottom: 2 },
  tagline: { ...typography.caption, textAlign: 'center', color: colors.textMuted, marginBottom: spacing.xl },
  logoutBtn: { borderColor: colors.error, marginBottom: spacing.sm },
});

export default ProfileScreen;
