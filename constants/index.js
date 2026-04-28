import { Dimensions } from 'react-native';

export const SCREEN_WIDTH = Dimensions.get('window').width;
export const SCREEN_HEIGHT = Dimensions.get('window').height;

export const BIRD_WIDTH = 50;
export const BIRD_HEIGHT = 35;
export const PIPE_WIDTH = 60;
export const FLOOR_HEIGHT = 80;

export const DIFFICULTY_LEVELS = [
  { minScore: 0,  pipeGap: 210, pipeSpeed: 2.8, spawnRate: 80, label: '🟢 Dễ' },
  { minScore: 5,  pipeGap: 195, pipeSpeed: 3.2, spawnRate: 80,  label: '🟡 Bình thường' },
  { minScore: 10, pipeGap: 182, pipeSpeed: 3.6, spawnRate: 80,  label: '🟠 Khó' },
  { minScore: 15, pipeGap: 172, pipeSpeed: 4.0, spawnRate: 80,  label: '🔴 Rất khó' },
  { minScore: 20, pipeGap: 165, pipeSpeed: 4.3, spawnRate: 80,  label: '💀 Cực khó' },
];


export const getDifficulty = (score) => {
  for (let i = DIFFICULTY_LEVELS.length - 1; i >= 0; i--) {
    if (score >= DIFFICULTY_LEVELS[i].minScore) {
      return DIFFICULTY_LEVELS[i];
    }
  }
  return DIFFICULTY_LEVELS[0];
};

// 🏅 Thành tích
export const ACHIEVEMENTS = [
  { score: 10, icon: '🥉', title: 'Người mới!',     desc: 'Vượt qua 10 cột đầu tiên' },
  { score: 20, icon: '🥈', title: 'Đang vào form!', desc: 'Sinh tồn qua 20 cột' },
  { score: 30, icon: '🥇', title: 'Cao thủ!',       desc: 'Vượt 30 cột xuất sắc' },
  { score: 50, icon: '🏆', title: 'Huyền thoại!',   desc: 'Đạt 50 cột không thể tin được' },
  { score: 75, icon: '👑', title: 'Vô địch!',       desc: '75 cột — bạn là thiên tài!' },
];

// Thêm vào cuối file
export const BIRD_SKINS = [
  { id: 'default', emoji: '🐦', name: 'Chim xanh',  unlockScore: 0  },
  { id: 'red',     emoji: '🦅', name: 'Đại bàng',   unlockScore: 10 },
  { id: 'owl',     emoji: '🦉', name: 'Cú mèo',     unlockScore: 20 },
  { id: 'duck',    emoji: '🦆', name: 'Vịt vàng',   unlockScore: 30 },
  { id: 'phoenix', emoji: '🦜', name: 'Vẹt thần',   unlockScore: 50 },
  { id: 'alien',   emoji: '👾', name: 'Alien',       unlockScore: 75 },
];