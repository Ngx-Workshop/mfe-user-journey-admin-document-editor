import { Injectable } from '@angular/core';
import { WorkshopDto } from '@tmdjr/document-contracts';

/** Remember only IDs. Resolve titles and links against the current authorized catalog. */
@Injectable({ providedIn: 'root' })
export class RecentLessonService {
  private readonly prefix = 'ngx.authoring.recent.';
  private readonly visits = new Map<string, string>();

  remember(section: string, workshop: string, page: string) {
    const value = workshop + '/' + page;
    this.visits.set(section, value);
    try {
      sessionStorage.setItem(this.prefix + section, value);
    } catch {
      /* In-memory resume still works if storage is restricted. */
    }
  }

  find(workshops: WorkshopDto[]) {
    const section = workshops[0]?.sectionId;
    if (!section) return;
    let value = this.visits.get(section);
    try {
      value ??= sessionStorage.getItem(this.prefix + section) ?? undefined;
    } catch {
      /* Storage is optional. */
    }
    const [id, pageId] = value?.split('/') ?? [];
    const workshop = workshops.find((item) => item._id === id);
    const page = workshop?.workshopDocuments.find((item) => item._id === pageId);
    if (!workshop || !page) return;
    const pages = [...workshop.workshopDocuments].sort((a, b) => a.sortId - b.sortId);
    return { workshop, page, position: String(pages.indexOf(page) + 1).padStart(2, '0') };
  }
}
