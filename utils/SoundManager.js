import { Audio } from 'expo-av';

// Load sẵn âm thanh 1 lần khi khởi động
const sounds = {
  jump: null,
  score: null,
  die: null,
  levelup: null,
};

export const loadSounds = async () => {
  try {
    await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

    const { sound: jump } = await Audio.Sound.createAsync(
      require('../assets/sounds/jump.wav')
    );
    const { sound: score } = await Audio.Sound.createAsync(
      require('../assets/sounds/score.wav')
    );
    const { sound: die } = await Audio.Sound.createAsync(
      require('../assets/sounds/die.wav')
    );
    const { sound: levelup } = await Audio.Sound.createAsync(
      require('../assets/sounds/levelup.wav')
    );

    sounds.jump = jump;
    sounds.score = score;
    sounds.die = die;
    sounds.levelup = levelup;
  } catch (e) {
    console.log('Lỗi load âm thanh:', e);
  }
};

// Hàm phát âm thanh — rewind về đầu rồi play
const playSound = async (key) => {
  try {
    const sound = sounds[key];
    if (!sound) return;
    await sound.setPositionAsync(0); // Rewind về đầu
    await sound.playAsync();
  } catch (e) {}
};

const SoundManager = {
  playJump:   () => playSound('jump'),
  playScore:  () => playSound('score'),
  playDie:    () => playSound('die'),
  playLevelUp: () => playSound('levelup'),
};

export default SoundManager;