import React, { useEffect, useRef, useState } from 'react';

export default function BoardModel({ model }) {
  const viewerRef = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const viewer = viewerRef.current;
    function onLoad() { setStatus('ready'); }
    function onError() { setStatus('error'); }
    viewer.addEventListener('load', onLoad);
    viewer.addEventListener('error', onError);
    let active = true;
    import('@google/model-viewer').catch(() => {
      if (active) onError();
    });

    return () => {
      active = false;
      viewer.removeEventListener('load', onLoad);
      viewer.removeEventListener('error', onError);
    };
  }, []);

  return (
    <div className="board-model">
      <model-viewer
        ref={viewerRef}
        src={model.src}
        alt={model.alt}
        camera-orbit="25deg 56deg 88%"
        field-of-view="32deg"
        camera-controls=""
        touch-action="pan-y"
        loading="eager"
      />
      {status !== 'ready' && (
        <p className="board-model-status" role="status">
          {status === 'loading' ? 'Loading 3D model…' : 'The 3D model couldn’t load. You can return to the image.'}
        </p>
      )}
    </div>
  );
}
