import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { PLACEMENT_QUESTIONS, scorePlacementTest } from '../data/placementTest';
import { FONT_SERIF, LEVEL_LABELS } from '../theme/theme';
import type { CEFRLevel } from '../types';
import { Badge, PrimaryButton, ProgressBar } from './UI';

export const PlacementModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  onResult: (level: CEFRLevel) => void;
}> = ({ visible, onClose, onResult }) => {
  const { theme } = useApp();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [suggested, setSuggested] = useState<CEFRLevel | null>(null);

  const resetAndClose = () => {
    setIndex(0);
    setAnswers({});
    setSuggested(null);
    onClose();
  };

  const current = PLACEMENT_QUESTIONS[index];

  const choose = (optIdx: number) => {
    const nextAnswers = { ...answers, [current.id]: optIdx };
    setAnswers(nextAnswers);
    if (index + 1 < PLACEMENT_QUESTIONS.length) {
      setIndex(index + 1);
    } else {
      setSuggested(scorePlacementTest(nextAnswers));
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={resetAndClose}>
      <View style={styles.overlay}>
        <View style={[styles.dialog, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.ink }]}>Kiểm tra nhanh 2 phút</Text>
            <Pressable onPress={resetAndClose} hitSlop={8}>
              <Feather name="x" size={20} color={theme.muted} />
            </Pressable>
          </View>

          {!suggested ? (
            <ScrollView contentContainerStyle={{ gap: 14 }}>
              <Text style={[styles.counter, { color: theme.muted }]}>
                Câu {index + 1} / {PLACEMENT_QUESTIONS.length}
              </Text>
              <ProgressBar theme={theme} value={(index + 1) / PLACEMENT_QUESTIONS.length} />

              <Text style={[styles.question, { color: theme.ink }]}>{current.question}</Text>

              <View style={{ gap: 8 }}>
                {current.options.map((opt, idx) => (
                  <Pressable
                    key={opt}
                    onPress={() => choose(idx)}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        backgroundColor: pressed ? theme.accentSoft : theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.optionText, { color: theme.ink }]}>{opt}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          ) : (
            <View style={{ gap: 14, paddingTop: 6 }}>
              <Badge label={`Gợi ý: ${suggested}`} bg={theme.accentSoft} color={theme.accent} />
              <Text style={[styles.resultTitle, { color: theme.ink }]}>
                {suggested} — {LEVEL_LABELS[suggested].title}
              </Text>
              <Text style={[styles.resultDesc, { color: theme.muted }]}>
                {LEVEL_LABELS[suggested].subtitle} Bạn có thể đổi lại bất kỳ lúc nào ở mục Cá nhân.
              </Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <PrimaryButton
                  theme={theme}
                  label="Làm lại"
                  variant="outline"
                  style={{ flex: 1 }}
                  onPress={() => {
                    setIndex(0);
                    setAnswers({});
                    setSuggested(null);
                  }}
                />
                <PrimaryButton
                  theme={theme}
                  label={`Chọn ${suggested}`}
                  style={{ flex: 1.4 }}
                  onPress={() => {
                    const level = suggested;
                    resetAndClose();
                    onResult(level);
                  }}
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 17, 14, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  dialog: {
    width: '100%',
    maxWidth: 460,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONT_SERIF,
    fontSize: 21,
  },
  counter: {
    fontSize: 12,
    fontWeight: '600',
  },
  question: {
    fontFamily: FONT_SERIF,
    fontSize: 20,
    lineHeight: 28,
    marginTop: 6,
  },
  option: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
  },
  resultTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 24,
  },
  resultDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
});
