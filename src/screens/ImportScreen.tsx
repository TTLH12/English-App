import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { pickTextDocument } from '../services/nativeBridge';
import {
  fetchFromUrl,
  parseImportedContent,
  type ImportResult,
} from '../services/importer';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const ImportScreen: React.FC = () => {
  const { state, theme, addCustomContent, setRoute } = useApp();
  const [defaultLevel, setDefaultLevel] = useState<CEFRLevel>(state.selectedLevel);
  const [url, setUrl] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handlePickFile = async () => {
    setError(null);
    setSavedMsg(null);
    try {
      const file = await pickTextDocument();
      const parsed = parseImportedContent(file.content, defaultLevel, file.name);
      if (parsed.words.length === 0 && parsed.grammar.length === 0) {
        setError('Không đọc được mục từ/ngữ pháp hợp lệ từ file này. Hãy thử CSV, TSV, JSON hoặc dạng "từ - nghĩa".');
      } else {
        setPreview(parsed);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không chọn được tệp.';
      if (!/cancel|hủy|chưa chọn/i.test(msg)) setError(msg);
    }
  };

  const handleFetchUrl = async () => {
    setError(null);
    setSavedMsg(null);
    setBusy(true);
    try {
      const raw = await fetchFromUrl(url);
      const parsed = parseImportedContent(raw, defaultLevel, 'Từ đường link');
      if (parsed.words.length === 0 && parsed.grammar.length === 0) {
        setError('Đã tải link nhưng không tìm thấy dữ liệu từ vựng hoặc ngữ pháp hợp lệ.');
      } else {
        setPreview(parsed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được đường link.');
    } finally {
      setBusy(false);
    }
  };

  const handleParseText = () => {
    setError(null);
    setSavedMsg(null);
    const parsed = parseImportedContent(pasteText, defaultLevel, 'Văn bản dán');
    if (parsed.words.length === 0 && parsed.grammar.length === 0) {
      setError('Chưa nhận diện được dòng nào. Ví dụ hợp lệ:\napple - quả táo\ncommute\tđi làm hằng ngày');
    } else {
      setPreview(parsed);
    }
  };

  const confirmImport = () => {
    if (!preview) return;
    addCustomContent(preview.words, preview.grammar);
    setSavedMsg(
      `Đã lưu thành công ${preview.words.length} từ vựng và ${preview.grammar.length} bài ngữ pháp vào Lexi.!`
    );
    setPreview(null);
    setPasteText('');
    setUrl('');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="Anki · Quizlet · CSV · JSON · Link"
        title="Nhập từ vựng & ngữ pháp"
        subtitle="Chuyển nhanh dữ liệu từ app khác, file trên máy hoặc link Google Sheets vào Lexi."
      />

      {/* Current imported count */}
      <PaperCard theme={theme} style={styles.summaryBar}>
        <Text style={[styles.summaryText, { color: theme.ink }]}>
          Đã tự nhập:{' '}
          <Text style={{ color: theme.accent, fontWeight: '700' }}>
            {state.customWords.length} từ vựng
          </Text>{' '}
          ·{' '}
          <Text style={{ color: theme.accent, fontWeight: '700' }}>
            {state.customGrammar.length} ngữ pháp
          </Text>
        </Text>
      </PaperCard>

      {/* Default CEFR Level */}
      <View style={styles.levelBlock}>
        <Text style={[styles.label, { color: theme.subtle }]}>
          CẤP ĐỘ MẶC ĐỊNH (NẾU FILE CHƯA GHI)
        </Text>
        <View style={styles.chipRow}>
          {LEVELS.map((lv) => {
            const active = defaultLevel === lv;
            return (
              <Pressable
                key={lv}
                onPress={() => setDefaultLevel(lv)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.accent : theme.surface,
                    borderColor: active ? theme.accent : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? theme.accentInk : theme.ink },
                  ]}
                >
                  {lv}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 1. Pick File */}
      <PaperCard theme={theme} style={{ gap: 10 }}>
        <View style={styles.cardHead}>
          <Feather name="upload" size={17} color={theme.accent} />
          <Text style={[styles.cardTitle, { color: theme.ink }]}>
            1. Chọn file từ điện thoại / máy tính
          </Text>
        </View>
        <Text style={[styles.cardDesc, { color: theme.muted }]}>
          Hỗ trợ file `.csv`, `.tsv` (xuất từ Anki/Quizlet), `.json` hoặc `.txt`.
        </Text>
        <PrimaryButton
          theme={theme}
          label="Chọn tệp để nhập"
          icon="folder"
          onPress={() => {
            void handlePickFile();
          }}
        />
      </PaperCard>

      {/* 2. Import via URL */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 12 }}>
        <View style={styles.cardHead}>
          <Feather name="link" size={17} color={theme.accent} />
          <Text style={[styles.cardTitle, { color: theme.ink }]}>
            2. Nhập qua đường link (URL)
          </Text>
        </View>
        <Text style={[styles.cardDesc, { color: theme.muted }]}>
          Dán link chia sẻ Google Sheets, GitHub raw CSV/JSON hoặc link file TXT công khai.
        </Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder="https://docs.google.com/spreadsheets/d/..."
          placeholderTextColor={theme.subtle}
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
          ]}
        />
        <PrimaryButton
          theme={theme}
          label={busy ? 'Đang tải link...' : 'Tải & xem trước từ link'}
          icon="download"
          variant="soft"
          onPress={() => {
            if (!busy && url.trim()) void handleFetchUrl();
          }}
        />
        {busy ? <ActivityIndicator color={theme.accent} /> : null}
      </PaperCard>

      {/* 3. Paste text */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 12 }}>
        <View style={styles.cardHead}>
          <Feather name="clipboard" size={17} color={theme.accent} />
          <Text style={[styles.cardTitle, { color: theme.ink }]}>
            3. Dán nhanh từ Quizlet / Anki / Ghi chú
          </Text>
        </View>
        <Text style={[styles.cardDesc, { color: theme.muted }]}>
          Mỗi dòng 1 từ, ví dụ: `resilient - bền bỉ` hoặc copy bảng `word,meaning,level,example`.
        </Text>
        <TextInput
          value={pasteText}
          onChangeText={setPasteText}
          multiline
          placeholder={'resilient - bền bỉ, dễ phục hồi\nnuance - sắc thái tinh tế\n{"title":"Câu điều kiện loại 1","level":"A2","summaryVi":"If + hiện tại đơn, will + V"}'}
          placeholderTextColor={theme.subtle}
          style={[
            styles.textarea,
            { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
          ]}
        />
        <PrimaryButton
          theme={theme}
          label="Phân tích & xem trước"
          icon="check-square"
          variant="outline"
          onPress={handleParseText}
        />
      </PaperCard>

      {/* Status messages */}
      {error ? (
        <View style={[styles.msgBox, { backgroundColor: theme.dangerSoft }]}>
          <Text style={{ color: theme.danger, fontSize: 13, lineHeight: 19 }}>{error}</Text>
        </View>
      ) : null}

      {savedMsg ? (
        <View style={[styles.msgBox, { backgroundColor: theme.successSoft, gap: 8 }]}>
          <Text style={{ color: theme.success, fontSize: 13, fontWeight: '600' }}>{savedMsg}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PrimaryButton
              theme={theme}
              label="Mở Từ điển"
              variant="soft"
              style={{ flex: 1 }}
              onPress={() => setRoute('dictionary')}
            />
            <PrimaryButton
              theme={theme}
              label="Mở Ngữ pháp"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() => setRoute('grammar')}
            />
          </View>
        </View>
      ) : null}

      {/* Preview box */}
      {preview ? (
        <PaperCard
          theme={theme}
          style={{
            marginTop: 14,
            gap: 10,
            borderColor: theme.accent,
            backgroundColor: theme.accentSoft,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[styles.cardTitle, { color: theme.ink }]}>
              Xem trước ({preview.sourceLabel})
            </Text>
            <Badge
              label={`${preview.words.length} từ · ${preview.grammar.length} ngữ pháp`}
              bg={theme.accent}
              color={theme.accentInk}
            />
          </View>

          {preview.words.slice(0, 5).map((w) => (
            <Text key={w.id} style={[styles.previewRow, { color: theme.ink }]}>
              • <Text style={{ fontFamily: FONT_SERIF, fontWeight: '600' }}>{w.word}</Text> ({w.level}):{' '}
              {w.meaningVi}
            </Text>
          ))}
          {preview.grammar.slice(0, 3).map((g) => (
            <Text key={g.id} style={[styles.previewRow, { color: theme.ink }]}>
              • [Ngữ pháp] {g.title} ({g.level})
            </Text>
          ))}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <PrimaryButton
              theme={theme}
              label="Hủy"
              variant="outline"
              style={{ flex: 0.7 }}
              onPress={() => setPreview(null)}
            />
            <PrimaryButton
              theme={theme}
              label="Xác nhận lưu vào app"
              icon="check"
              style={{ flex: 1.5 }}
              onPress={confirmImport}
            />
          </View>
        </PaperCard>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    paddingBottom: 36,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  summaryBar: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  summaryText: {
    fontSize: 13,
  },
  levelBlock: {
    gap: 8,
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 110,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  msgBox: {
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
  },
  previewRow: {
    fontSize: 13,
    lineHeight: 19,
  },
});
