import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { NarrationPlayer, NarrationSound } from './narration-player';

export const narrationPlayer = new NarrationPlayer(async (url) => {
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false });
  const player = createAudioPlayer({ uri: url });
  try {
    await untilLoaded(player);
  } catch (error) {
    player.release();
    throw error;
  }
  return toNarrationSound(player);
});

/** expo-audio returns the player before the file is loaded. */
function untilLoaded(player: AudioPlayer): Promise<void> {
  if (player.isLoaded) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const subscription = player.addListener('playbackStatusUpdate', (status) => {
      if (!status.isLoaded && !status.error) return;
      subscription.remove();
      if (status.error) reject(new Error(status.error));
      else resolve();
    });
  });
}

function toNarrationSound(player: AudioPlayer): NarrationSound {
  return {
    playAsync: async () => player.play(),
    pauseAsync: async () => player.pause(),
    replayAsync: async () => {
      await player.seekTo(0);
      player.play();
    },
    unloadAsync: async () => {
      // Pausing hands the audio session back to other apps; releasing does not.
      player.pause();
      player.release();
    },
    setOnPlaybackStatusUpdate: (listener) => {
      player.removeAllListeners('playbackStatusUpdate');
      if (listener) player.addListener('playbackStatusUpdate', listener);
    },
  };
}
