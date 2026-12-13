import type { CSSProperties } from 'react';
import { COLORS } from '../hero3d/state';
import { ProjectArt, type ArtKind } from './ProjectArt';

export type ProjectCat = 'power' | 'hybrid' | 'water';

/** Each project type keeps its energy colour: power amber, hybrid and solar gold, water aqua. */
export const CAT_COLOR: Record<ProjectCat, string> = { power: COLORS.diesel, hybrid: COLORS.solar, water: COLORS.water };

export type ProjectItem = {
  id: string;
  cat: string;
  art: string;
  sector: string;
  title: string;
  body: string;
  tags: string[];
  alt: string;
};

/** One project: an original line drawing of the site, its sector, what we did, and two short tags. */
export function ProjectCard({ p, hidden = false }: { p: ProjectItem; hidden?: boolean }) {
  const color = CAT_COLOR[p.cat as ProjectCat] ?? COLORS.grid;
  return (
    <article id={p.id} className="project-card" hidden={hidden} style={{ '--c': color } as CSSProperties}>
      <figure className="project-media">
        <ProjectArt kind={p.art as ArtKind} title={p.alt} />
      </figure>
      <div className="project-sector"><i />{p.sector}</div>
      <h3 className="h3 project-title">{p.title}</h3>
      <p className="body">{p.body}</p>
      <ul className="project-tags">
        {p.tags.map(tag => <li key={tag}>{tag}</li>)}
      </ul>
    </article>
  );
}
