import { useEffect } from 'react';
import { scrollScenePose } from '../interaction/scroll-scenes.mjs';

const ALL_PROPS = [
  '--scene-progress',
  '--scene-balance',
  '--scene-spread',
  '--scene-lift',
  '--scene-drift',
  '--scene-turn',
  '--scene-yaw',
  '--scene-fan',
  '--scene-gap',
] as const;

type SceneTarget = {
  selector: string;
  name: string;
  props: readonly string[];
  selfObserve?: boolean;
};

const targets: SceneTarget[] = [
  { selector: '#archive .section-heading', name: 'archive-head', props: ['--scene-lift', '--scene-drift', '--scene-turn'], selfObserve: true },
  { selector: '#archive .archive-toolbar', name: 'archive-bar', props: ['--scene-lift'], selfObserve: true },
  { selector: '#archive .works-shelf', name: 'archive', props: ['--scene-lift', '--scene-turn', '--scene-spread'], selfObserve: true },
  { selector: '.blueprint-divider', name: 'divider', props: ['--scene-progress', '--scene-spread'], selfObserve: true },
  { selector: '#about', name: 'about', props: ['--scene-progress', '--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '#journey', name: 'journey-section', props: ['--scene-progress', '--scene-spread', '--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.journey-workspace', name: 'journey', props: ['--scene-spread', '--scene-lift', '--scene-turn', '--scene-yaw', '--scene-gap'] },
  { selector: '#ecosystem', name: 'ecosystem', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.technology-stack', name: 'stack', props: ['--scene-lift', '--scene-turn', '--scene-gap'], selfObserve: true },
  { selector: '#universe', name: 'universe', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.anime-gallery', name: 'gallery', props: ['--scene-spread', '--scene-lift', '--scene-turn', '--scene-fan'] },
  { selector: '.video-banner', name: 'video', props: ['--scene-spread', '--scene-turn'] },
  { selector: '.royal-scene', name: 'royal', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.lab-layout', name: 'relay', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.people-roster', name: 'people', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.community-showcase-section', name: 'community', props: ['--scene-spread', '--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '#ethos', name: 'ethos', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '.rating-layout', name: 'rating', props: ['--scene-lift', '--scene-drift', '--scene-turn'] },
  { selector: '#contact', name: 'footer', props: ['--scene-spread', '--scene-lift', '--scene-drift', '--scene-turn'] },
];

/** Static flow geometry ignores our own transforms and the Journey sticky position. */
function flowTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

export function useScrollScenes(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    const scenes = targets.flatMap(({ selector, name, props, selfObserve }) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector)).map((element) => ({
        element,
        name,
        props,
        selfObserve: Boolean(selfObserve),
        top: 0,
        height: 1,
        visible: false,
        last: {} as Record<string, string>,
      })),
    );
    let frame = 0;
    let dirty = true;
    let alive = true;
    const blocked = () => document.hidden || root.hasAttribute('data-intro') || root.hasAttribute('data-panel-open');
    const update = () => {
      frame = 0;
      if (blocked()) return;
      if (dirty) {
        scenes.forEach((scene) => {
          scene.top = flowTop(scene.element);
          scene.height = scene.element.offsetHeight;
        });
        dirty = false;
      }
      const y = window.scrollY;
      const height = window.innerHeight;
      const width = window.innerWidth;
      scenes.forEach((scene) => {
        if (!scene.visible) return;
        const pose = scrollScenePose(scene.top, scene.height, height, y, width);
        const byProp: Record<string, string> = {
          '--scene-progress': pose.progress.toFixed(4),
          '--scene-balance': pose.balance.toFixed(4),
          '--scene-spread': pose.spread.toFixed(4),
          '--scene-lift': `${pose.lift.toFixed(1)}px`,
          '--scene-drift': `${pose.drift.toFixed(1)}px`,
          '--scene-turn': `${pose.turn.toFixed(2)}deg`,
          '--scene-yaw': `${pose.yaw.toFixed(2)}deg`,
          '--scene-fan': `${pose.fan.toFixed(2)}deg`,
          '--scene-gap': `${pose.gap.toFixed(1)}px`,
        };
        if (!scene.element.dataset.scrollScene) scene.element.dataset.scrollScene = scene.name;
        for (const prop of scene.props) {
          const val = byProp[prop];
          if (scene.last[prop] !== val) {
            scene.last[prop] = val;
            scene.element.style.setProperty(prop, val);
          }
        }
      });
    };
    const request = () => {
      if (alive && !frame && !blocked()) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      dirty = true;
      request();
    };
    // Observe static sections (or sub-containers explicitly marked selfObserve) so 3D motion cannot trigger IO feedback.
    const parents = new Map<Element, typeof scenes>();
    scenes.forEach((scene) => {
      const parent = scene.selfObserve ? scene.element : scene.element.closest('section,footer') || scene.element;
      parents.set(parent, [...(parents.get(parent) || []), scene]);
    });
    const activity = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => parents.get(entry.target)?.forEach((scene) => {
          scene.visible = entry.isIntersecting;
        }));
        request();
      },
      { rootMargin: '80px' },
    );
    parents.forEach((_, parent) => activity.observe(parent));
    const geometry = new ResizeObserver(measure);
    geometry.observe(document.body);
    scenes.forEach((scene) => geometry.observe(scene.element));
    const gates = new MutationObserver(request);
    gates.observe(root, { attributes: true, attributeFilter: ['data-intro', 'data-panel-open'] });
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', request);
    document.fonts.ready.then(measure);
    request();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      activity.disconnect();
      geometry.disconnect();
      gates.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', request);
      scenes.forEach(({ element }) => {
        delete element.dataset.scrollScene;
        ALL_PROPS.forEach((property) => element.style.removeProperty(property));
      });
    };
  }, [enabled]);
}
