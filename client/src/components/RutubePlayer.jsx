import { useEffect, useRef } from 'react';

const RutubePlayer = ({ videoId, startTime = 0, endTime, onTimeUpdate, onEnded }) => {
  const playerRef = useRef(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    // Загружаем скрипт плеера Rutube
    const script = document.createElement('script');
    script.src = 'https://rutube.ru/polyfill/player/player.js';
    script.async = true;
    
    script.onload = () => {
      if (window.RutubePlayer && iframeRef.current) {
        playerRef.current = new window.RutubePlayer({
          id: iframeRef.current,
          videoId: videoId,
          startTime: startTime,
          endTime: endTime,
          onTimeUpdate: (time) => {
            if (onTimeUpdate) onTimeUpdate(time);
          },
          onEnded: () => {
            if (onEnded) onEnded();
          }
        });
      }
    };

    document.body.appendChild(script);

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }
      document.body.removeChild(script);
    };
  }, [videoId, startTime, endTime]);

  return (
    <div style={styles.container}>
      <iframe
        ref={iframeRef}
        src={`https://rutube.ru/play/embed/${videoId}?t=${startTime}${endTime ? `&end=${endTime}` : ''}`}
        frameBorder="0"
        allow="clipboard-write; autoplay; fullscreen"
        allowFullScreen
        style={styles.iframe}
        title="Rutube video player"
      />
    </div>
  );
};

const styles = {
  container: {
    position: 'relative',
    width: '100%',
    paddingTop: '56.25%', // 16:9 aspect ratio
    backgroundColor: '#000',
    borderRadius: '8px',
    overflow: 'hidden'
  },
  iframe: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    border: 'none'
  }
};

export default RutubePlayer;