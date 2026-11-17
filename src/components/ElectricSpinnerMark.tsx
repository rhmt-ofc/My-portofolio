import { Mark } from './Primitives';

type Props = {
  progress: number;
};

export default function ElectricSpinnerMark({ progress }: Props) {
  const isResolved = progress >= 100;

  return (
    <div className={`electric-spinner-stage ${isResolved ? 'is-resolved' : 'is-charging'}`}>
      {/* Center PP Dev Icon - Nucleus */}
      <div className="electric-core">
        <Mark className="electric-avatar" />
      </div>

      {/* GPU-composited 3D Rutherford-Bohr Atomic Orbit system with active orbiting electrons */}
      <div className="electric-rings-cluster" aria-hidden="true">
        <div className="electric-ring-orbit orbit-primary">
          <div className="electric-electron-track track-alpha">
            <span className="electric-electron electron-alpha" />
          </div>
        </div>
        <div className="electric-ring-orbit orbit-secondary">
          <div className="electric-electron-track track-beta">
            <span className="electric-electron electron-beta" />
          </div>
        </div>
        <div className="electric-ring-orbit orbit-tertiary">
          <div className="electric-electron-track track-gamma">
            <span className="electric-electron electron-gamma" />
          </div>
        </div>
      </div>

      {/* Reticle / HUD lock accent */}
      <div className="electric-reticle" aria-hidden="true" />
    </div>
  );
}

