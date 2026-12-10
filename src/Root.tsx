import {Composition} from 'remotion';
import {Video} from './Video';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="TesFarm"
        component={Video}
        durationInFrames={50}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
