import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet,
  TouchableWithoutFeedback, TouchableOpacity, StatusBar,
} from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import Matter from 'matter-js';

import Bird from './components/Bird';
import Floor from './components/Floor';
import AchievementPopup from './components/AchievementPopup';
import SkinSelector from './components/SkinSelector';
import Physics from './systems/Physics';
import PipeSystem, { resetPipeState } from './systems/PipeSystem';
import GameSystem from './systems/GameSystem';
import SoundManager, { loadSounds } from './utils/SoundManager';
import { getHighScore, saveHighScore, getSelectedSkin, saveSelectedSkin } from './utils/Storage';
import {
  getDifficulty, DIFFICULTY_LEVELS, ACHIEVEMENTS, BIRD_SKINS,
} from './constants';
import {
  SCREEN_WIDTH, SCREEN_HEIGHT,
  BIRD_WIDTH, BIRD_HEIGHT, FLOOR_HEIGHT,
} from './constants';

const setupWorld = (skinEmoji) => {
  const engine = Matter.Engine.create({ enableSleeping: false });
  const world = engine.world;
  engine.gravity.y = 0;

  const bird = Matter.Bodies.rectangle(
    SCREEN_WIDTH / 4, SCREEN_HEIGHT / 2,
    BIRD_WIDTH, BIRD_HEIGHT,
    { label: 'bird', frictionAir: 0.05 }
  );
  const floor = Matter.Bodies.rectangle(
    SCREEN_WIDTH / 2, SCREEN_HEIGHT - FLOOR_HEIGHT / 2,
    SCREEN_WIDTH, FLOOR_HEIGHT,
    { isStatic: true, label: 'floor' }
  );

  Matter.World.add(world, [bird, floor]);

  return {
    physics: { engine, world },
    score: 0,
    started: false,
    bird: {
      body: bird,
      size: [BIRD_WIDTH, BIRD_HEIGHT],
      skin: skinEmoji, // ← Truyền skin vào entity
      renderer: Bird,
    },
    floor: { body: floor, size: [SCREEN_WIDTH, FLOOR_HEIGHT], renderer: Floor },
  };
};

export default function App() {
  const [gameState, setGameState] = useState('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [levelLabel, setLevelLabel] = useState(DIFFICULTY_LEVELS[0].label);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [started, setStarted] = useState(false);
  const [achievement, setAchievement] = useState(null);
  const [showSkinSelector, setShowSkinSelector] = useState(false);
  const [selectedSkin, setSelectedSkin] = useState(BIRD_SKINS[0]);

  const engineRef = useRef(null);
  const entities = useRef(setupWorld(BIRD_SKINS[0].emoji));
  const currentLevel = useRef(0);
  const scoreRef = useRef(0);
  const shownAchievements = useRef(new Set());

  useEffect(() => {
    loadSounds();
    // Load skin + high score đã lưu
    Promise.all([getHighScore(), getSelectedSkin()]).then(([hs, skinId]) => {
      setHighScore(hs);
      const skin = BIRD_SKINS.find(s => s.id === skinId) || BIRD_SKINS[0];
      setSelectedSkin(skin);
    });
  }, []);

  const startGame = () => {
    resetPipeState();
    entities.current = setupWorld(selectedSkin.emoji);
    setScore(0);
    setIsNewRecord(false);
    setShowLevelUp(false);
    setLevelLabel(DIFFICULTY_LEVELS[0].label);
    setStarted(false);
    setAchievement(null);
    shownAchievements.current = new Set();
    currentLevel.current = 0;
    scoreRef.current = 0;
    setGameState('running');
  };

  const handleSelectSkin = (skin) => {
    setSelectedSkin(skin);
    saveSelectedSkin(skin.id);
  };

  const onEvent = async (e) => {
    if (e.type === 'score') {
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      entities.current.score = newScore;
      setScore(newScore);
      SoundManager.playScore();

      const newDiff = getDifficulty(newScore);
      const newLevelIndex = DIFFICULTY_LEVELS.indexOf(newDiff);
      if (newLevelIndex > currentLevel.current) {
        currentLevel.current = newLevelIndex;
        setLevelLabel(newDiff.label);
        setShowLevelUp(true);
        SoundManager.playLevelUp();
        setTimeout(() => setShowLevelUp(false), 2000);
      }

      const newAchievement = ACHIEVEMENTS.find(
        a => a.score === newScore && !shownAchievements.current.has(a.score)
      );
      if (newAchievement) {
        shownAchievements.current.add(newAchievement.score);
        setAchievement({ ...newAchievement, key: Date.now() });
      }
    }

    if (e.type === 'game-over') {
      SoundManager.playDie();
      const isRecord = await saveHighScore(scoreRef.current);
      if (isRecord) {
        setHighScore(scoreRef.current);
        setIsNewRecord(true);
      }
      setGameState('over');
    }
  };

  const handleTap = () => {
    if (gameState === 'running') {
      if (!entities.current.started) {
        entities.current.started = true;
        entities.current.physics.engine.gravity.y = 1.8;
        setStarted(true);
      }
      engineRef.current?.dispatch({ type: 'tap' });
    }
  };

  return (
    <TouchableWithoutFeedback onPress={handleTap}>
      <View style={styles.container}>
        <StatusBar hidden />
        <View style={styles.sky} />

        {gameState === 'running' && (
          <GameEngine
            ref={engineRef}
            style={styles.game}
            systems={[Physics, PipeSystem, GameSystem]}
            entities={entities.current}
            onEvent={onEvent}
            running={gameState === 'running'}
          />
        )}

        {/* HUD */}
        {gameState === 'running' && started && (
          <View style={styles.hud}>
            <Text style={styles.score}>{score}</Text>
            <Text style={styles.levelBadge}>{levelLabel}</Text>
          </View>
        )}

        {/* Tap hint */}
        {gameState === 'running' && !started && (
          <View style={styles.tapHint}>
            <Text style={styles.tapHintText}>👆 Tap để bắt đầu!</Text>
          </View>
        )}

        {/* Level up */}
        {showLevelUp && (
          <View style={styles.levelUpBanner}>
            <Text style={styles.levelUpText}>⬆️ Tăng độ khó! {levelLabel}</Text>
          </View>
        )}

        {/* Achievement */}
        {achievement && (
          <AchievementPopup key={achievement.key} achievement={achievement} />
        )}

        {/* Idle */}
        {gameState === 'idle' && (
          <View style={styles.overlay}>
            <Text style={styles.title}>🐦 Flappy Bird</Text>

            {/* Preview skin đang chọn */}
            <Text style={styles.skinPreview}>{selectedSkin.emoji}</Text>
            <Text style={styles.skinPreviewName}>{selectedSkin.name}</Text>

            {highScore > 0 && (
              <Text style={styles.highScoreText}>🏆 Kỷ lục: {highScore}</Text>
            )}

            <TouchableWithoutFeedback onPress={startGame}>
              <View style={styles.btn}>
                <Text style={styles.btnText}>▶ BẮT ĐẦU</Text>
              </View>
            </TouchableWithoutFeedback>

            {/* Nút chọn skin */}
            <TouchableOpacity
              style={styles.skinBtn}
              onPress={() => setShowSkinSelector(true)}
            >
              <Text style={styles.skinBtnText}>🎨 Chọn nhân vật</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Game Over */}
        {/* Game Over */}
{gameState === 'over' && (
  <View style={styles.overlay}>
    <Text style={styles.title}>💀 Game Over</Text>
    {isNewRecord && (
      <Text style={styles.newRecord}>🎉 Kỷ lục mới!</Text>
    )}
    <Text style={styles.scoreText}>Điểm: {score}</Text>
    <Text style={styles.highScoreText}>🏆 Kỷ lục: {highScore}</Text>
    <Text style={styles.levelText}>Đạt được: {levelLabel}</Text>

    <TouchableWithoutFeedback onPress={startGame}>
      <View style={styles.btn}>
        <Text style={styles.btnText}>🔄 Chơi lại</Text>
      </View>
    </TouchableWithoutFeedback>

    {/* ← Thêm nút Home */}
    <TouchableOpacity
      style={styles.homeBtn}
      onPress={() => setGameState('idle')}
    >
      <Text style={styles.homeBtnText}>🏠 Màn hình chính</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.skinBtn}
      onPress={() => setShowSkinSelector(true)}
    >
      <Text style={styles.skinBtnText}>🎨 Đổi nhân vật</Text>
    </TouchableOpacity>
  </View>
)}

        {/* Skin Selector Modal */}
        <SkinSelector
          visible={showSkinSelector}
          currentSkin={selectedSkin.id}
          highScore={highScore}
          onSelect={handleSelectSkin}
          onClose={() => setShowSkinSelector(false)}
        />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  sky: { ...StyleSheet.absoluteFillObject, backgroundColor: '#70c5ce' },
  game: { ...StyleSheet.absoluteFillObject },
  homeBtn: {
  marginTop: 12,
  backgroundColor: 'rgba(255,255,255,0.15)',
  paddingHorizontal: 30,
  paddingVertical: 12,
  borderRadius: 30,
  borderWidth: 2,
  borderColor: 'rgba(255,255,255,0.4)',
},
homeBtnText: {
  fontSize: 14,
  color: '#fff',
  fontWeight: 'bold',
},
  hud: {
    position: 'absolute',
    top: 50,
    width: '100%',
    alignItems: 'center',
  },
  score: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  levelBadge: {
    fontSize: 16,
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  tapHint: {
    position: 'absolute',
    top: SCREEN_HEIGHT / 2 + 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  tapHintText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  levelUpBanner: {
    position: 'absolute',
    top: 160,
    alignSelf: 'center',
    backgroundColor: '#f39c12',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e67e22',
  },
  levelUpText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  title: { fontSize: 48, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  skinPreview: { fontSize: 64, marginVertical: 8 },
  skinPreviewName: { fontSize: 16, color: '#f9ca24', marginBottom: 12 },
  scoreText: { fontSize: 28, color: '#ffe566', fontWeight: 'bold', marginBottom: 6 },
  highScoreText: { fontSize: 20, color: '#f9ca24', marginBottom: 16 },
  levelText: { fontSize: 18, color: '#dfe6e9', marginBottom: 16 },
  newRecord: { fontSize: 26, color: '#f9ca24', fontWeight: 'bold', marginBottom: 8 },
  btn: {
    backgroundColor: '#f39c12',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#e67e22',
    marginTop: 8,
  },
  btnText: { fontSize: 22, color: '#fff', fontWeight: 'bold' },
  skinBtn: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  skinBtnText: { fontSize: 16, color: '#fff', fontWeight: 'bold' },
});