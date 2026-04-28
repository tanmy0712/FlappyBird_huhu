import {
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  FLOOR_HEIGHT,
  BIRD_WIDTH,
  BIRD_HEIGHT,
  PIPE_WIDTH,
} from '../constants';

const GameSystem = (entities, { dispatch }) => {
  if (!entities.started) return entities;
  const bird = entities.bird.body;
  const birdX = bird.position.x;
  const birdY = bird.position.y;

  // Rơi xuống sàn
  if (birdY + BIRD_HEIGHT / 2 >= SCREEN_HEIGHT - FLOOR_HEIGHT) {
    dispatch({ type: 'game-over' });
  }

  // Bay quá cao
  if (birdY < 0) {
    dispatch({ type: 'game-over' });
  }

  // Va chạm ống
  Object.keys(entities).forEach(key => {
    if (key.startsWith('pipe')) {
      const pipe = entities[key];
      const px = pipe.body.position.x;
      const py = pipe.body.position.y;
      const ph = pipe.size[1];

      const birdLeft = birdX - BIRD_WIDTH / 2;
      const birdRight = birdX + BIRD_WIDTH / 2;
      const birdTop = birdY - BIRD_HEIGHT / 2;
      const birdBottom = birdY + BIRD_HEIGHT / 2;

      const pipeLeft = px - PIPE_WIDTH / 2;
      const pipeRight = px + PIPE_WIDTH / 2;
      const pipeTop = py - ph / 2;
      const pipeBottom = py + ph / 2;

      const collide =
        birdRight > pipeLeft &&
        birdLeft < pipeRight &&
        birdBottom > pipeTop &&
        birdTop < pipeBottom;

      if (collide) {
        dispatch({ type: 'game-over' });
      }
    }
  });

  return entities;
};

export default GameSystem;