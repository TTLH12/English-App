import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { FONT_SERIF } from '../theme/theme';
import { speakEnglish } from '../services/speech';
import { Badge } from './UI';

export const WordSheet: React.FC = () => {
  const { activeWord, closeWord, theme, state, toggleBookmark } = useApp();

  if (!activeWord) return null;

  const isSaved = state.bookmarks.includes(activeWord.id);
  const ipa = state.accent === 'UK' ? activeWord.ipaUk : activeWord.ipaUs;

  return (
    <Modal
      visible={!!activeWord}
      transparent
      animationType="slide"
      onRequestClose={closeWord}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={closeWord} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: theme.border }]} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <View style={styles.metaRow}>
                  <Badge label={activeWord.level} bg={theme.accentSoft} color={theme.accent} />
                  <Badge label={activeWord.pos} bg={theme.surface} color={theme.muted} />
                  <Badge label={activeWord.register} bg={theme.surface} color={theme.muted} />
                </View>
                <Text style={[styles.word, { color: theme.ink }]}>{activeWord.word}</Text>
                <View style={styles.ipaRow}>
                  <Text style={[styles.ipa, { color: theme.muted }]}>
                    {state.accent} {ipa}
                  </Text>
                  <Pressable
                    onPress={() => speakEnglish(activeWord.word, { accent: state.accent })}
                    style={[styles.audioBtn, { backgroundColor: theme.surface }]}
                  >
                    <Feather name="volume-2" size={14} color={theme.accent} />
                    <Text style={[styles.audioText, { color: theme.ink }]}>Nghe</Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      speakEnglish(activeWord.word, {
                        accent: state.accent === 'UK' ? 'US' : 'UK',
                      })
                    }
                    style={[styles.audioBtn, { backgroundColor: theme.surface }]}
                  >
                    <Text style={[styles.audioText, { color: theme.muted }]}>
                      {state.accent === 'UK' ? 'US' : 'UK'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  onPress={() => toggleBookmark(activeWord.id)}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: isSaved ? theme.accentSoft : theme.surface },
                  ]}
                  hitSlop={6}
                >
                  <Feather
                    name="bookmark"
                    size={18}
                    color={isSaved ? theme.accent : theme.muted}
                  />
                </Pressable>
                <Pressable
                  onPress={closeWord}
                  style={[styles.iconCircle, { backgroundColor: theme.surface }]}
                  hitSlop={6}
                >
                  <Feather name="x" size={18} color={theme.muted} />
                </Pressable>
              </View>
            </View>

            {/* Meaning */}
            <View style={[styles.block, { borderTopColor: theme.border }]}>
              <Text style={[styles.meaning, { color: theme.ink }]}>{activeWord.meaningVi}</Text>
              <Text style={[styles.nuance, { color: theme.muted }]}>{activeWord.nuanceVi}</Text>
            </View>

            {/* Examples */}
            <View style={[styles.block, { borderTopColor: theme.border }]}>
              <Text style={[styles.blockLabel, { color: theme.subtle }]}>VÍ DỤ TỰ NHIÊN</Text>
              {activeWord.examples.map((ex, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => speakEnglish(ex.en, { accent: state.accent, rate: 0.92 })}
                  style={[styles.exampleBox, { backgroundColor: theme.surface }]}
                >
                  <View style={styles.exampleTop}>
                    <Text style={[styles.exampleEn, { color: theme.ink }]}>{ex.en}</Text>
                    <Feather name="volume-2" size={14} color={theme.muted} />
                  </View>
                  {ex.vi ? (
                    <Text style={[styles.exampleVi, { color: theme.muted }]}>{ex.vi}</Text>
                  ) : null}
                </Pressable>
              ))}
            </View>

            {/* Collocations */}
            {activeWord.collocations.length > 0 ? (
              <View style={[styles.block, { borderTopColor: theme.border }]}>
                <Text style={[styles.blockLabel, { color: theme.subtle }]}>CỤM TỪ ĐI KÈM</Text>
                <View style={styles.chipRow}>
                  {activeWord.collocations.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => speakEnglish(c, { accent: state.accent })}
                      style={[
                        styles.chip,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: theme.ink }]}>{c}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Word Family */}
            {activeWord.wordFamily && activeWord.wordFamily.length > 0 ? (
              <View style={[styles.block, { borderTopColor: theme.border }]}>
                <Text style={[styles.blockLabel, { color: theme.subtle }]}>HỌ TỪ</Text>
                <Text style={[styles.familyText, { color: theme.muted }]}>
                  {activeWord.wordFamily.join('  ·  ')}
                </Text>
              </View>
            ) : null}

            {/* Vietlish tip */}
            {activeWord.vietlishTip ? (
              <View
                style={[
                  styles.tipBox,
                  { backgroundColor: theme.warnSoft, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.tipLabel, { color: theme.warn }]}>Lưu ý cho người Việt</Text>
                <Text style={[styles.tipText, { color: theme.ink }]}>
                  {activeWord.vietlishTip}
                </Text>
              </View>
            ) : null}

            <Pressable
              onPress={() => toggleBookmark(activeWord.id)}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: isSaved ? theme.surface : theme.accent,
                },
              ]}
            >
              <Feather
                name={isSaved ? 'check' : 'plus'}
                size={16}
                color={isSaved ? theme.ink : theme.accentInk}
              />
              <Text
                style={[
                  styles.saveBtnText,
                  { color: isSaved ? theme.ink : theme.accentInk },
                ]}
              >
                {isSaved ? 'Đã lưu trong sổ từ của bạn' : 'Lưu vào sổ từ để ôn tập'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(20, 17, 14, 0.45)',
  },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 99,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingBottom: 14,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  word: {
    fontFamily: FONT_SERIF,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  ipaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  ipa: {
    fontSize: 13,
  },
  audioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  audioText: {
    fontSize: 12,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  block: {
    borderTopWidth: 1,
    paddingVertical: 14,
  },
  blockLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  meaning: {
    fontSize: 19,
    fontWeight: '600',
  },
  nuance: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  exampleBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  exampleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  exampleEn: {
    fontFamily: FONT_SERIF,
    fontSize: 15,
    lineHeight: 21,
    flex: 1,
  },
  exampleVi: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 13,
  },
  familyText: {
    fontSize: 13,
    lineHeight: 20,
  },
  tipBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  tipLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 4,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
