import React from 'react';
import { Image } from 'react-native';

const HeroBanner = ({ imageUrl }) => {
  return (
    <Image
      source={{
        uri: imageUrl || 'https://picsum.photos/300/200',
      }}
      style={{
        width: '100%',
        height: 200,
      }}
    />
  );
};

export default HeroBanner;
