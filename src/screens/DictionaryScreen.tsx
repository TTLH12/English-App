import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getWordById, lookupWordFromText, searchWords } from '../services/dictionary';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel, WordEntry } from '../types';
import { Badge, PageTitle } from '../components/UI';

const FILTERS: Array<CEFRLevel | 'ALL'> = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const DictionaryScreen: React.FC = () => {
  const { state, theme, openWord } = useApp();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<CEFRLevel | 'ALL'>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(60);

  const results = useMemo(() => {
    let base = searchWords(query, levelFilter);
    // Also support exact inflection lookups (e.g. searching "went" finds "go")
    if (query.trim() && base.length === 0) {
      const viaLemma = lookupWordFromText(query);
      if (viaLemma) base = [viaLemma];
    }
    if (savedOnly) {
      base = base.filter((w) => state.bookmarks.includes(w.id));
    }
    return base;
  }, [query, levelFilter, savedOnly, state.bookmarks]);

  const displayedResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount]
  );

  const recentWords = useMemo(
    () => state.recentLookups.map(getWordById).filter((w): w is WordEntry => !!w).slice(0, 5),
    [state.recentLookups]
  );

  const renderItem = ({ item }: { item: WordEntry }) => {
    const isSaved = state.bookmarks.includes(item.id);
    const ipa = state.accent === 'UK' ? item.ipaUk : item.ipaUs;
    return (
      <Pressable
        onPress={() => openWord(item)}
        style={[
          styles.wordRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.rowTop}>
            <Text style={[styles.word, { color: theme.ink }]}>{item.word}</Text>
            <Badge label={item.level} bg={theme.accentSoft} color={theme.accent} />
            <Text style={[styles.pos, { color: theme.subtle }]}>{item.pos}</Text>
          </View>
          <Text style={[styles.ipa, { color: theme.muted }]}>{ipa}</Text>
          <Text style={[styles.meaning, { color: theme.ink }]} numberOfLines={2}>
            {item.meaningVi}
          </Text>
        </View>
        <View style={styles.rowActions}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              speakEnglish(item.word, { accent: state.accent });
            }}
            style={[styles.iconBtn, { backgroundColor: theme.surface }]}
            hitSlop={6}
          >
            <Feather name="volume-2" size={16} color={theme.accent} />
          </Pressable>
          {isSaved ? <Feather name="bookmark" size={15} color={theme.accent} /> : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <FlatList
        data={displayedResults}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        initialNumToRender={16}
        maxToRenderPerBatch={16}
        windowSize={7}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (visibleCount < results.length) {
            setVisibleCount((prev) => Math.min(prev + 60, results.length));
          }
        }}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 14 }}>
            <PageTitle
              theme={theme}
              kicker="Tra cứu ngoại tuyến"
              title="Từ điển VOCA"
              subtitle="Gõ từ gốc, nghĩa tiếng Việt, hoặc dạng biến thể (went, studies, running…)."
            />

            {/* Search bar */}
            <View
              style={[
                styles.searchWrap,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Feather name="search" size={18} color={theme.subtle} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
                placeholderTextColor={theme.subtle}
                style={[styles.searchInput, { color: theme.ink }]}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {query ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Feather name="x" size={16} color={theme.subtle} />
                </Pressable>
              ) : null}
            </View>

            {/* Filter chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}
            >
              <Pressable
                onPress={() => setSavedOnly((v) => !v)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: savedOnly ? theme.accentSoft : theme.surface,
                    borderColor: savedOnly ? theme.accent : theme.border,
                  },
                ]}
              >
                <Feather
                  name="bookmark"
                  size={12}
                  color={savedOnly ? theme.accent : theme.muted}
                />
                <Text
                  style={[
                    styles.filterText,
                    { color: savedOnly ? theme.accent : theme.muted },
                  ]}
                >
                  Đã lưu ({state.bookmarks.length})
                </Text>
              </Pressable>

              {FILTERS.map((lv) => {
                const active = levelFilter === lv;
                return (
                  <Pressable
                    key={lv}
                    onPress={() => setLevelFilter(lv)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        { color: active ? theme.accentInk : theme.muted },
                      ]}
                    >
                      {lv === 'ALL' ? 'Tất cả' : lv}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Recent lookups */}
            {!query && recentWords.length > 0 ? (
              <View style={{ gap: 6 }}>
                <Text style={[styles.subLabel, { color: theme.subtle }]}>VỪA TRA GẦN ĐÂY</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6 }}
                >
                  {recentWords.map((w) => (
                    <Pressable
                      key={w.id}
                      onPress={() => openWord(w)}
                      style={[
                        styles.recentChip,
                        { backgroundColor: theme.card, borderColor: theme.border },
                      ]}
                    >
                      <Text style={[styles.recentText, { color: theme.ink }]}>{w.word}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <Text style={[styles.resultCount, { color: theme.subtle }]}>
              {results.length.toLocaleString('vi-VN')} mục từ
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={[styles.empty, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <Feather name="book" size={22} color={theme.subtle} />
            <Text style={[styles.emptyTitle, { color: theme.ink }]}>Chưa tìm thấy từ này</Text>
            <Text style={[styles.emptyDesc, { color: theme.muted }]}>
              Bản mẫu gọn nhẹ tích hợp bộ từ cốt lõi A1–C2. Bạn có thể nạp 50.000+ từ bằng
              scripts/import-dictionary.ts.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: 20,
    paddingBottom: 36,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  recentChip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  recentText: {
    fontFamily: FONT_SERIF,
    fontSize: 13,
  },
  resultCount: {
    fontSize: 12,
    marginTop: 2,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  word: {
    fontFamily: FONT_SERIF,
    fontSize: 20,
  },
  pos: {
    fontSize: 12,
  },
  ipa: {
    fontSize: 12,
    marginTop: 2,
  },
  meaning: {
    fontSize: 14,
    marginTop: 5,
  },
  rowActions: {
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyDesc: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
});
