import AsyncStorage from '@react-native-async-storage/async-storage';

const HIGH_SCORE_KEY = 'flappy_high_score';
const SELECTED_SKIN_KEY = 'flappy_selected_skin';
const BEST_SCORE_KEY = 'flappy_best_score';

export const getHighScore = async () => {
  try {
    const value = await AsyncStorage.getItem(HIGH_SCORE_KEY);
    return value ? parseInt(value) : 0;
  } catch (e) {
    return 0;
  }
};

export const saveHighScore = async (score) => {
  try {
    const current = await getHighScore();
    if (score > current) {
      await AsyncStorage.setItem(HIGH_SCORE_KEY, String(score));
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
};

export const getSelectedSkin = async () => {
  try {
    const value = await AsyncStorage.getItem(SELECTED_SKIN_KEY);
    return value || 'default';
  } catch (e) {
    return 'default';
  }
};

export const saveSelectedSkin = async (skinId) => {
  try {
    await AsyncStorage.setItem(SELECTED_SKIN_KEY, skinId);
  } catch (e) {}
};