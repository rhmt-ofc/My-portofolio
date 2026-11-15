import type { MouseEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Film,
  MessageSquare,
  Terminal,
  Workflow,
} from 'lucide-react';

interface AgenticSpotlightProps {
  onNavigate?: (path: string) => void;
}

const WORKFLOW_NODES = [
  {
    id: '01',
    title: 'Telegram Trigger',
    detail: 'Prompt Input',
    Icon: MessageSquare,
    portIn: false,
    portOut: true,
    portTop: false,
    portBottom: false,
  },
  {
    id: '02',
    title: 'SSH Bridge',
    detail: 'VPS-1 to VPS-2',
    Icon: Terminal,
    portIn: true,
    portOut: false,
    portTop: false,
    portBottom: true,
  },
  {
    id: '03',
    title: 'AGY & Audio Sync',
    detail: 'Gemini + FFmpeg',
    Icon: Cpu,
    portIn: false,
    portOut: true,
    portTop: true,
    portBottom: false,
  },
  {
    id: '04',
    title: 'Remotion Cloud',
    detail: '1080×1920 MP4',
    Icon: Film,
    portIn: true,
    portOut: false,
    portTop: false,
    portBottom: false,
  },
] as const;

type WorkflowNode = (typeof WORKFLOW_NODES)[number];

function WorkflowNodeCard({ node }: { node: WorkflowNode }) {
  const { Icon } = node;
  return (
    <div className="ae-n8n-node">
      {node.portIn && <span className="ae-n8n-port ae-n8n-port-in" aria-hidden="true" />}
      {node.portTop && <span className="ae-n8n-port ae-n8n-port-top" aria-hidden="true" />}
      <span className="ae-n8n-node-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <div className="ae-n8n-node-meta">
        <div className="ae-n8n-node-head">
          <strong>{node.title}</strong>
          <span>{node.id}</span>
        </div>
        <small>{node.detail}</small>
      </div>
      {node.portOut && <span className="ae-n8n-port ae-n8n-port-out" aria-hidden="true" />}
      {node.portBottom && <span className="ae-n8n-port ae-n8n-port-bottom" aria-hidden="true" />}
    </div>
  );
}

export default function AgenticSpotlight({ onNavigate }: AgenticSpotlightProps) {
  const goEngine = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate('/agentic-engine');
  };

  return (
    <section className="ae-spotlight" aria-labelledby="ae-spotlight-title">
      <div className="ae-spotlight-copy">
        <p className="ae-spotlight-tagline">
          <Workflow size={14} aria-hidden="true" />
          <span>Dual-VPS Agentic Orchestration</span>
        </p>
        <h3 id="ae-spotlight-title">Agentic Engine &amp; Video Pipeline</h3>
        <p className="ae-spotlight-desc">
          Satu perintah Telegram menggerakkan orkestrator AGY di VPS-2, sinkronisasi audio
          FFmpeg, hingga cloud render video 9:16 via Remotion. Bedah arsitektur lengkap dan live
          showcase di halaman khusus.
        </p>
        <div className="ae-spotlight-actions">
          <a className="button button-gold" href="/agentic-engine" onClick={goEngine}>
            Bedah Arsitektur Engine
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div
        className="ae-n8n-canvas"
        role="group"
        aria-label="Skema alur kerja Agentic Engine: Telegram Trigger ke SSH Bridge, AGY dan Audio Sync, hingga Remotion Cloud"
      >
        <div className="ae-n8n-bar" aria-hidden="true">
          <span>workflow.pipeline</span>
          <span>4 Nodes</span>
        </div>

        <div className="ae-n8n-graph">
          <div className="ae-n8n-row">
            <WorkflowNodeCard node={WORKFLOW_NODES[0]} />
            <div className="ae-n8n-link" aria-hidden="true">
              <span className="ae-n8n-wire" />
              <ArrowRight size={14} />
            </div>
            <WorkflowNodeCard node={WORKFLOW_NODES[1]} />
          </div>

          <div className="ae-n8n-bridge" aria-hidden="true">
            <div className="ae-n8n-bridge-desktop">
              <span className="ae-n8n-bend-top" />
              <span className="ae-n8n-bend-bottom" />
            </div>
            <div className="ae-n8n-bridge-mobile">
              <span className="ae-n8n-wire" />
              <ArrowRight size={14} />
            </div>
          </div>

          <div className="ae-n8n-row">
            <WorkflowNodeCard node={WORKFLOW_NODES[2]} />
            <div className="ae-n8n-link" aria-hidden="true">
              <span className="ae-n8n-wire" />
              <ArrowRight size={14} />
            </div>
            <WorkflowNodeCard node={WORKFLOW_NODES[3]} />
          </div>
        </div>
      </div>
    </section>
  );
}
