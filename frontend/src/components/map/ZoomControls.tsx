interface Props {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
}

export default function ZoomControls({ onZoomIn, onZoomOut, onFit }: Props) {
  return (
    <div className="zoom-controls">
      <button title="Zoom in" onClick={onZoomIn}>
        +
      </button>
      <button title="Zoom out" onClick={onZoomOut}>
        −
      </button>
      <button title="Fit map" onClick={onFit}>
        ⤢
      </button>
    </div>
  );
}
