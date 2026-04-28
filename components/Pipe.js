import React from 'react';
import { View } from 'react-native';

export default function Pipe({ body, size, color }) {
  const width = size[0];
  const height = size[1];
  const x = body.position.x - width / 2;
  const y = body.position.y - height / 2;

  return (
    <View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width,
        height: height,
        backgroundColor: color || '#2ecc71',
        borderWidth: 3,
        borderColor: '#27ae60',
        borderRadius: 4,
      }}
    />
  );
}