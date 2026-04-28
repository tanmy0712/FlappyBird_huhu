import React from 'react';
import { View, Text } from 'react-native';

export default function Bird({ body, size, skin }) {
  const width = size[0];
  const height = size[1];
  const x = body.position.x - width / 2;
  const y = body.position.y - height / 2;

  const vy = body.velocity?.y || 0;
  const rotation = Math.min(Math.max(vy * 3, -30), 90);

  return (
    <View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width,
        height: height,
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ rotate: `${rotation}deg` }],
      }}
    >
      <Text style={{ fontSize: 32 }}>{skin || '🐦'}</Text>
    </View>
  );
}