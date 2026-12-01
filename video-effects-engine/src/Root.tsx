import React from 'react';
import {Composition} from 'remotion';
import list from '../effects.json';
import {ClipProvider, ClipAudio, FxProps, W, H, FPS} from './lib';
import * as A from './effects/guide-set';
import * as B from './effects/glass-set';
import * as C from './effects/phone-set';
import * as D from './effects/panel-set';

const COMPONENTS: Record<string, React.FC> = {...A, ...B, ...C, ...D} as any;
type Input = {clip: string; frames: number; props: Record<string, unknown>};

export const Root: React.FC = () => <>
  {Object.entries(list.effects).map(([id, e]: [string, any]) => {
    const Inner = COMPONENTS[e.component];
    if (!Inner) throw new Error(`effects.json: no component ${e.component} for ${id}`);
    const Wrapped: React.FC<Input> = ({clip, props}) => (
      <ClipProvider clip={clip}><FxProps value={{...e.defaults, ...props}}>
        {!e.ownAudio && <ClipAudio />}<Inner />
      </FxProps></ClipProvider>
    );
    return <Composition key={id} id={id} component={Wrapped as any} width={W} height={H} fps={FPS}
      durationInFrames={Math.round(e.seconds * FPS)} defaultProps={{clip: 'sample', frames: Math.round(e.seconds * FPS), props: {}}}
      calculateMetadata={({props}: {props: Input}) => ({durationInFrames: props.frames})} />;
  })}
</>;
