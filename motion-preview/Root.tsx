import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './PortfolioVideo';

export const RemotionRoot = () => {
  return (
    <Composition
      id="PortfolioFull"
      component={MainVideo}
      durationInFrames={1800}
      fps={30}
      width={720}
      height={1280}
    />
  );
};
