import React from 'react';
import { ActivityIndicator, AppState, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { AppProvider, useApp } from './src/context/AppContext';
import { FONT_SERIF, GLASS_BLUR_WEB } from './src/theme/theme';
import type { TabRoute } from './src/types';
import { WordSheet } from './src/components/WordSheet';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { DictionaryScreen } from './src/screens/DictionaryScreen';
import { VocabularyScreen } from './src/screens/VocabularyScreen';
import { ReadScreen } from './src/screens/ReadScreen';
import { SpeakScreen } from './src/screens/SpeakScreen';
import { GrammarScreen } from './src/screens/GrammarScreen';
import { PracticeScreen } from './src/screens/PracticeScreen';
import { SocialScreen } from './src/screens/SocialScreen';
import { DuoScreen } from './src/screens/DuoScreen';
import { AssistantScreen } from './src/screens/AssistantScreen';
import { ImportScreen } from './src/screens/ImportScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { initWebAnalytics, trackScreen } from './src/services/analytics';
import { fetchAppConfig, type AppConfigRow } from './src/services/socialApi';
import { sendDeviceHeartbeat } from './src/services/deviceMonitor';

const NAV_ITEMS: Array<{
  key: TabRoute;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}> = [
  { key: 'home', label: 'Trang chủ', icon: 'home' },
  { key: 'dictionary', label: 'Từ điển', icon: 'search' },
  { key: 'vocabulary', label: 'Từ vựng', icon: 'layers' },
  { key: 'read', label: 'Đọc', icon: 'book-open' },
  { key: 'speak', label: 'Giao tiếp', icon: 'message-circle' },
  { key: 'practice', label: 'Luyện tập', icon: 'headphones' },
  { key: 'social', label: 'Bạn bè & ID', icon: 'user-plus' },
  { key: 'duo', label: 'Học cùng bạn', icon: 'users' },
  { key: 'assistant', label: 'Trợ lý AI', icon: 'help-circle' },
  { key: 'import', label: 'Nhập dữ liệu', icon: 'upload' },
  { key: 'grammar', label: 'Ngữ pháp', icon: 'edit-3' },
  { key: 'profile', label: 'Cá nhân', icon: 'user' },
];

// Bottom bar on compact phones keeps 5 calm, unmistakable tabs
const MOBILE_TABS: Array<{
  key: TabRoute;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}> = [
  { key: 'home', label: 'Trang chủ', icon: 'home' },
  { key: 'dictionary', label: 'Từ điển', icon: 'search' },
  { key: 'vocabulary', label: 'Từ vựng', icon: 'layers' },
  { key: 'read', label: 'Đọc', icon: 'book-open' },
  { key: 'speak', label: 'Giao tiếp', icon: 'message-circle' },
];

const AppShell: React.FC = () => {
  const { ready, state, theme, route, setRoute, toggleTheme } = useApp();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const [remoteConfig, setRemoteConfig] = React.useState<AppConfigRow | null>(null);
  const [dismissedBanner, setDismissedBanner] = React.useState<string>('');

  React.useEffect(() => {
    initWebAnalytics();
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    let mounted = true;
    const loadCfg = () => {
      void fetchAppConfig().then((cfg) => {
        if (!mounted || !cfg) return;
        setRemoteConfig(cfg);
      });
    };
    loadCfg();
    // Poll every 2.5s so maintenance mode & announcements apply almost instantly without reload
    const timer = setInterval(loadCfg, 2500);
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') loadCfg();
    });
    const onVis = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        loadCfg();
      }
    };
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVis);
    }
    return () => {
      mounted = false;
      clearInterval(timer);
      appStateSub.remove();
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVis);
      }
    };
  }, [ready]);

  const activeBanner = (remoteConfig?.announcement_banner || '').trim();
  const showBanner = Boolean(activeBanner) && activeBanner !== dismissedBanner;

  React.useEffect(() => {
    if (!activeBanner && dismissedBanner) setDismissedBanner('');
  }, [activeBanner, dismissedBanner]);

  React.useEffect(() => {
    if (ready) trackScreen(route);
  }, [ready, route]);

  React.useEffect(() => {
    if (!ready) return;
    const ping = () => {
      void sendDeviceHeartbeat({
        userId: state.hasAccount ? state.userId : undefined,
        displayName: state.displayName,
        currentScreen: route,
      });
    };
    ping();
    const id = setInterval(ping, 60000);
    return () => clearInterval(id);
  }, [ready, route, state.hasAccount, state.userId, state.displayName]);

  if (!ready) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const bgWebStyle =
    Platform.OS === 'web'
      ? ({ backgroundImage: theme.bgGradientWeb } as object)
      : null;

  if (!state.hasOnboarded) {
    return (
      <View style={[{ flex: 1, backgroundColor: theme.bg, overflow: 'hidden' }, bgWebStyle]}>
        {Platform.OS !== 'web' ? (
          <>
            <View pointerEvents="none" style={[styles.orbOne, { backgroundColor: theme.orbOne }]} />
            <View pointerEvents="none" style={[styles.orbTwo, { backgroundColor: theme.orbTwo }]} />
            <View pointerEvents="none" style={[styles.orbThree, { backgroundColor: theme.orbThree }]} />
            <View pointerEvents="none" style={[styles.orbFour, { backgroundColor: theme.orbFour }]} />
          </>
        ) : null}
        <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
          <StatusBar style={theme.mode === 'night' ? 'light' : 'dark'} />
          <OnboardingScreen />
        </SafeAreaView>
      </View>
    );
  }

  const renderScreen = () => {
    switch (route) {
      case 'home':
        return <HomeScreen />;
      case 'dictionary':
        return <DictionaryScreen />;
      case 'vocabulary':
        return <VocabularyScreen />;
      case 'read':
        return <ReadScreen />;
      case 'speak':
        return <SpeakScreen />;
      case 'grammar':
        return <GrammarScreen />;
      case 'practice':
        return <PracticeScreen />;
      case 'social':
        return <SocialScreen />;
      case 'duo':
        return <DuoScreen />;
      case 'assistant':
        return <AssistantScreen />;
      case 'import':
        return <ImportScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const isBanned =
    Boolean(state.userId) &&
    Array.isArray(remoteConfig?.banned_user_ids) &&
    remoteConfig!.banned_user_ids.map((x) => x.toUpperCase()).includes(state.userId.toUpperCase());

  if (remoteConfig?.maintenance_mode || isBanned) {
    return (
      <View style={[{ flex: 1, backgroundColor: theme.bg, justifyContent: 'center', alignItems: 'center', padding: 24 }, bgWebStyle]}>
        <View style={{ maxWidth: 420, width: '100%', backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1.5, borderRadius: 24, padding: 24, alignItems: 'center', gap: 10 }}>
          <Feather name={isBanned ? 'slash' : 'tool'} size={30} color={isBanned ? theme.danger : theme.accent} />
          <Text style={{ fontFamily: FONT_SERIF, fontSize: 22, fontWeight: '700', color: theme.ink, textAlign: 'center' }}>
            {isBanned ? 'Tài khoản đã bị tạm khóa' : 'VOCA đang bảo trì'}
          </Text>
          <Text style={{ fontSize: 13.5, lineHeight: 20, color: theme.muted, textAlign: 'center' }}>
            {isBanned
              ? `Mã ID ${state.userId} hiện bị quản trị viên tạm khóa quyền truy cập.`
              : remoteConfig?.maintenance_message || 'Hệ thống đang bảo trì ngắn, vui lòng quay lại sau.'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[{ flex: 1, backgroundColor: theme.bg, overflow: 'hidden' }, bgWebStyle]}>
      {/* On native, render soft ambient circles; on Web, CSS radial-gradient provides silky blur without hard edges */}
      {Platform.OS !== 'web' ? (
        <>
          <View pointerEvents="none" style={[styles.orbOne, { backgroundColor: theme.orbOne }]} />
          <View pointerEvents="none" style={[styles.orbTwo, { backgroundColor: theme.orbTwo }]} />
          <View pointerEvents="none" style={[styles.orbThree, { backgroundColor: theme.orbThree }]} />
          <View pointerEvents="none" style={[styles.orbFour, { backgroundColor: theme.orbFour }]} />
        </>
      ) : null}

      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
        <StatusBar style={theme.mode === 'night' ? 'light' : 'dark'} />

        {showBanner ? (
          <View
            style={[
              styles.announcementBar,
              {
                backgroundColor: theme.accentSoft,
                borderBottomColor: theme.accent,
              },
            ]}
          >
            <Feather name="bell" size={15} color={theme.accent} />
            <Text style={[styles.announcementText, { color: theme.ink }]} numberOfLines={3}>
              <Text style={{ fontWeight: '800', color: theme.accent }}>Thông báo: </Text>
              {activeBanner}
            </Text>
            <Pressable
              onPress={() => setDismissedBanner(activeBanner)}
              hitSlop={8}
              style={{ padding: 4 }}
            >
              <Feather name="x" size={16} color={theme.muted} />
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.root, { flexDirection: isWide ? 'row' : 'column' }]}>
          {/* Desktop / Tablet Sidebar */}
          {isWide ? (
            <View
              style={[
                styles.sidebar,
                { backgroundColor: theme.tabBg, borderRightColor: theme.border },
                GLASS_BLUR_WEB,
              ]}
            >
              <Text style={[styles.brand, { color: theme.ink }]}>VOCA</Text>
              <Text style={[styles.brandSub, { color: theme.subtle }]}>
                {state.selectedLevel} · {state.accent === 'UK' ? 'Anh–Anh' : 'Anh–Mỹ'}
              </Text>

            <ScrollView
              style={{ flex: 1, marginTop: 14 }}
              contentContainerStyle={{ gap: 4, paddingBottom: 12 }}
              showsVerticalScrollIndicator={false}
            >
              {NAV_ITEMS.map((item) => {
                const active = route === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setRoute(item.key)}
                    style={[
                      styles.sideItem,
                      {
                        backgroundColor: active ? theme.accentSoft : 'transparent',
                      },
                    ]}
                  >
                    <Feather
                      name={item.icon}
                      size={17}
                      color={active ? theme.accent : theme.muted}
                    />
                    <Text
                      style={[
                        styles.sideLabel,
                        { color: active ? theme.accent : theme.muted },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              onPress={toggleTheme}
              style={[
                styles.sideThemeBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Feather
                name={theme.mode === 'paper' ? 'moon' : 'sun'}
                size={14}
                color={theme.muted}
              />
              <Text style={[styles.sideThemeText, { color: theme.muted }]}>
                {theme.mode === 'paper' ? 'Ban đêm' : 'Giấy ấm'}
              </Text>
            </Pressable>
          </View>
        ) : (
          /* Compact mobile header */
          <View
            style={[
              styles.mobileTopBar,
              { backgroundColor: theme.tabBg, borderBottomColor: theme.border },
              GLASS_BLUR_WEB,
            ]}
          >
            <Pressable onPress={() => setRoute('home')}>
              <Text style={[styles.mobileBrand, { color: theme.ink }]}>VOCA</Text>
            </Pressable>
            <View style={styles.mobileTopActions}>
              <Pressable
                onPress={() => setRoute('assistant')}
                style={[styles.topIconBtn, { backgroundColor: route === 'assistant' ? theme.accentSoft : 'transparent' }]}
                hitSlop={6}
              >
                <Feather
                  name="help-circle"
                  size={17}
                  color={route === 'assistant' ? theme.accent : theme.muted}
                />
              </Pressable>
              <Pressable
                onPress={() => setRoute('import')}
                style={[styles.topIconBtn, { backgroundColor: route === 'import' ? theme.accentSoft : 'transparent' }]}
                hitSlop={6}
              >
                <Feather
                  name="upload"
                  size={17}
                  color={route === 'import' ? theme.accent : theme.muted}
                />
              </Pressable>
              <Pressable
                onPress={() => setRoute('grammar')}
                style={[styles.topIconBtn, { backgroundColor: route === 'grammar' ? theme.accentSoft : 'transparent' }]}
                hitSlop={6}
              >
                <Feather
                  name="edit-3"
                  size={17}
                  color={route === 'grammar' ? theme.accent : theme.muted}
                />
              </Pressable>
              <Pressable
                onPress={() => setRoute('profile')}
                style={[styles.topIconBtn, { backgroundColor: route === 'profile' ? theme.accentSoft : 'transparent' }]}
                hitSlop={6}
              >
                <Feather
                  name="user"
                  size={17}
                  color={route === 'profile' ? theme.accent : theme.muted}
                />
              </Pressable>
            </View>
          </View>
        )}

        {/* Active screen */}
        <View style={{ flex: 1 }}>{renderScreen()}</View>

        {/* Mobile Bottom Tab Bar */}
        {!isWide ? (
          <View
            style={[
              styles.bottomBar,
              { backgroundColor: theme.tabBg, borderTopColor: theme.border },
              GLASS_BLUR_WEB,
            ]}
          >
            {MOBILE_TABS.map((item) => {
              const active = route === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setRoute(item.key)}
                  style={styles.tabItem}
                >
                  <Feather
                    name={item.icon}
                    size={19}
                    color={active ? theme.accent : theme.subtle}
                  />
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: active ? theme.accent : theme.subtle },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        </View>

        <WordSheet />
      </SafeAreaView>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  announcementBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1.5,
  },
  announcementText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  orbOne: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -60,
    left: -70,
  },
  orbTwo: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: 120,
    right: -90,
  },
  orbThree: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    bottom: -80,
    left: 20,
  },
  orbFour: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    bottom: 120,
    right: -40,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  root: {
    flex: 1,
  },
  sidebar: {
    width: 224,
    borderRightWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  brand: {
    fontFamily: FONT_SERIF,
    fontSize: 30,
    letterSpacing: -0.6,
    paddingHorizontal: 8,
  },
  brandSub: {
    fontSize: 12,
    paddingHorizontal: 8,
    marginTop: 2,
  },
  sideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  sideLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sideThemeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 'auto',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  sideThemeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  mobileTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  mobileBrand: {
    fontFamily: FONT_SERIF,
    fontSize: 23,
    letterSpacing: -0.4,
  },
  mobileTopActions: {
    flexDirection: 'row',
    gap: 6,
  },
  topIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
