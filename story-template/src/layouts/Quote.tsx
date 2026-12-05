import React from 'react';
import {Words} from '../components/Words';
import {SAFE} from '../constants';
import {fitFont} from '../util';
import {LayoutProps, SafeBox} from './common';

export const Quote: React.FC<LayoutProps> = ({tokens, hook}) => {
  const fs = fitFont(tokens, SAFE.width, 1000, hook ? 138 : 104);
  return (
    <SafeBox>
      <Words tokens={tokens} fontSize={fs} keyScale={hook ? 1.45 : 1.55} underlineKey />
    </SafeBox>
  );
};
