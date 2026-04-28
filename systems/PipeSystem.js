import Matter from 'matter-js';
import {
  SCREEN_WIDTH, SCREEN_HEIGHT,
  PIPE_WIDTH, FLOOR_HEIGHT, getDifficulty,
} from '../constants';

// Dùng object để có thể reset từ bên ngoài
export const pipeState = {
  counter: 0,
  lastSpawn: 0,  // ← thêm dòng này
  passedPipes: new Set(),
};

export const resetPipeState = () => {
  pipeState.counter = 0;
  pipeState.lastSpawn = 0;  // ← thêm dòng này
  pipeState.passedPipes = new Set();
};

const getRandomPipeHeight = (pipeGap) => {
  const minHeight = 80;
  const maxHeight = SCREEN_HEIGHT - FLOOR_HEIGHT - pipeGap - 80;
  return Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
};

const PipeSystem = (entities, { dispatch }) => {
  if (!entities.started) return entities;
  const world = entities.physics.world;
  const birdX = entities.bird.body.position.x;
  const score = entities.score || 0;

  const difficulty = getDifficulty(score);
  const { pipeSpeed, pipeGap, spawnRate } = difficulty;

  Object.keys(entities).forEach(key => {
    if (key.startsWith('pipeTop')) {
      const pipe = entities[key];
      const pipeX = pipe.body.position.x;
      const bottomKey = key.replace('pipeTop', 'pipeBottom');

      Matter.Body.setPosition(pipe.body, {
        x: pipeX - pipeSpeed,
        y: pipe.body.position.y,
      });

      if (entities[bottomKey]) {
        Matter.Body.setPosition(entities[bottomKey].body, {
          x: pipeX - pipeSpeed,
          y: entities[bottomKey].body.position.y,
        });
      }

      const pipeId = key.replace('pipeTop', '');
      if (pipeX < birdX && !pipeState.passedPipes.has(pipeId)) {
        pipeState.passedPipes.add(pipeId);
        dispatch({ type: 'score' });
      }

      if (pipeX < -PIPE_WIDTH) {
        Matter.World.remove(world, pipe.body);
        if (entities[bottomKey]) {
          Matter.World.remove(world, entities[bottomKey].body);
          delete entities[bottomKey];
        }
        pipeState.passedPipes.delete(pipeId);
        delete entities[key];
      }
    }
  });

  // ✅ Counter tăng từ 0, ống đầu tiên spawn sau spawnRate frame
  pipeState.counter++;
  if (pipeState.counter - pipeState.lastSpawn >= spawnRate) {
    pipeState.lastSpawn = pipeState.counter;
    const topHeight = getRandomPipeHeight(pipeGap);
    const bottomHeight = SCREEN_HEIGHT - FLOOR_HEIGHT - topHeight - pipeGap;
    const id = pipeState.counter;

    const topBody = Matter.Bodies.rectangle(
      SCREEN_WIDTH + PIPE_WIDTH, topHeight / 2,
      PIPE_WIDTH, topHeight,
      { isStatic: true, label: 'pipe' }
    );
    const bottomBody = Matter.Bodies.rectangle(
      SCREEN_WIDTH + PIPE_WIDTH,
      SCREEN_HEIGHT - FLOOR_HEIGHT - bottomHeight / 2,
      PIPE_WIDTH, bottomHeight,
      { isStatic: true, label: 'pipe' }
    );

    Matter.World.add(world, [topBody, bottomBody]);

    entities[`pipeTop${id}`] = {
      body: topBody, size: [PIPE_WIDTH, topHeight],
      renderer: require('../components/Pipe').default,
    };
    entities[`pipeBottom${id}`] = {
      body: bottomBody, size: [PIPE_WIDTH, bottomHeight],
      color: '#2ecc71',
      renderer: require('../components/Pipe').default,
    };
  }

  return entities;
};

export default PipeSystem;