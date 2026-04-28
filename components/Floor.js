import React from 'react';
import { View } from 'react-native';
import { SCREEN_WIDTH, FLOOR_HEIGHT } from '../constants';

export default function Floor({ body, color }) {
  const y = body.position.y - FLOOR_HEIGHT / 2;

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        top: y,
        width: SCREEN_WIDTH,
        height: FLOOR_HEIGHT,
        backgroundColor: color || '#f39c12',
        borderTopWidth: 4,
        borderTopColor: 'rgba(0,0,0,0.2)',
      }}
    />
  );
}