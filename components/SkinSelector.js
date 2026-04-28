import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Modal,
} from 'react-native';
import { BIRD_SKINS } from '../constants';

export default function SkinSelector({ visible, currentSkin, highScore, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>🎨 Chọn nhân vật</Text>
          <Text style={styles.subtitle}>Kỷ lục: {highScore} điểm</Text>

          <ScrollView contentContainerStyle={styles.grid}>
            {BIRD_SKINS.map(skin => {
              const unlocked = highScore >= skin.unlockScore;
              const selected = currentSkin === skin.id;

              return (
                <TouchableOpacity
                  key={skin.id}
                  style={[
                    styles.skinCard,
                    selected && styles.selectedCard,
                    !unlocked && styles.lockedCard,
                  ]}
                  onPress={() => unlocked && onSelect(skin)}
                  activeOpacity={unlocked ? 0.7 : 1}
                >
                  <Text style={styles.emoji}>{skin.emoji}</Text>
                  <Text style={[styles.skinName, !unlocked && styles.lockedText]}>
                    {skin.name}
                  </Text>

                  {!unlocked && (
                    <View style={styles.lockBadge}>
                      <Text style={styles.lockText}>🔒 {skin.unlockScore}đ</Text>
                    </View>
                  )}

                  {selected && unlocked && (
                    <View style={styles.selectedBadge}>
                      <Text style={styles.selectedText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>✕ Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#f9ca24',
    textAlign: 'center',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  skinCard: {
    width: 100,
    height: 110,
    backgroundColor: '#16213e',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedCard: {
    borderColor: '#f39c12',
    backgroundColor: '#2d1b00',
  },
  lockedCard: {
    opacity: 0.5,
  },
  emoji: {
    fontSize: 40,
    marginBottom: 6,
  },
  skinName: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
  lockedText: {
    color: '#aaa',
  },
  lockBadge: {
    position: 'absolute',
    bottom: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  lockText: {
    fontSize: 10,
    color: '#f9ca24',
  },
  selectedBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#f39c12',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  closeBtn: {
    marginTop: 20,
    backgroundColor: '#e74c3c',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});