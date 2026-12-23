import { authoringActions } from '../../components/authoring-actions';
import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { WorkshopDto } from '@tmdjr/document-contracts';
import { combineLatest, map } from 'rxjs';
import { NavigationService } from '../../state/navigation.service';
import { RecentLessonService } from '../../state/recent-lesson.service';
import { SectionListComponent } from '../sections/section-list.component';
import { LibraryArtComponent } from '../../components/library-art.component';
import { DeleteWorkshopModalComponent } from '../../components/workshops-sidepanel/workshop-list-controls/delete-workshop-modal.component';
import { WorkshopListControlsComponent } from '../../components/workshops-sidepanel/workshop-list-controls/workshop-list-control.component';
export { OptimizeCloudinaryUrlPipe } from './optimize-cloudinary-url.pipe';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  selector: 'ngx-workshop-list',
  imports: [
    AsyncPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    NgxButton,
    WorkshopListControlsComponent,
    SectionListComponent,
    LibraryArtComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (library$ | async; as vm) {
      <main class="library">
        <header class="library__heading">
          <div>
            <span>Publisher &nbsp; / &nbsp; Document editor</span>
            <h1>Workshop library</h1>
          </div>
          @if (vm.section) {
            <a mat-flat-button ngxButton routerLink="../create-workshop"
              ><mat-icon>add</mat-icon>New workshop</a
            >
          }
        </header>
        <div class="library__grid">
          <ngx-section-list
            [compact]="true"
            [count]="vm.workshops.length"
            [active]="vm.section?._id ?? ''"
          />
          <div class="library__content">
            @if (vm.section; as section) {
              <section class="library__resume">
                <div class="library__image"><ngx-library-art /></div>
                @if (vm.last; as last) {
                  <div>
                    <span>Recent workshop</span>
                    <h2>{{ last.workshop.name }}</h2>
                    <p>
                      {{
                        last.page.kind === 'CODING_LAB'
                          ? 'Coding lab'
                          : last.page.kind === 'ASSESSMENT_TEST'
                            ? 'Assessment'
                            : 'Lesson'
                      }}
                      {{ last.position }} &nbsp; / &nbsp; {{ last.page.name }}
                    </p>
                  </div>
                  <a
                    mat-flat-button
                    ngxButton
                    [routerLink]="['../', last.workshop.workshopDocumentGroupId, last.page._id]"
                    >Continue editing <mat-icon iconPositionEnd>arrow_forward</mat-icon></a
                  >
                } @else {
                  <div>
                    <span>Section</span>
                    <h2>{{ section.sectionTitle }}</h2>
                    <p>
                      {{
                        section.sectionDescription ||
                          'Open a workshop or create a new one to start writing.'
                      }}
                    </p>
                  </div>
                }
              </section>
              <ngx-workshop-list-control
                [workshops]="vm.workshops"
                [recentId]="vm.last?.workshop?._id ?? ''"
                [section]="section.sectionTitle"
                (remove)="deleteWorkshop($event)"
              />
            } @else {
              <p role="status">Choose a section to browse its workshops.</p>
            }
          </div>
        </div>
      </main>
    }
  `,
  styles: [
    authoringActions,
    `
      :host {
        display: block;
        background: var(--ngx-color-canvas);
        color: var(--ngx-color-text);
        font-family: var(--ngx-font-body);
        min-height: 80dvh;
      }
      .library {
        max-width: 1440px;
        margin: auto;
        padding: clamp(16px, 3vw, 44px);
      }
      .library__heading,
      .library__resume {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        flex-wrap: wrap;
      }
      .library__heading {
        margin-bottom: 36px;
      }
      .library__heading a,
      .library__resume a {
        min-width: min(210px, 100%);
      }
      :host-context([data-ngx-theme^='rewind']) h1 {
        font-size: clamp(2rem, 3.2vw, 2.8rem);
      }
      :host-context([data-ngx-theme^='rewind']) .library__heading span {
        color: var(--ngx-color-secondary);
      }
      .library__grid {
        display: grid;
        grid-template-columns: clamp(238px, 21vw, 300px) minmax(0, 1fr);
        gap: 24px;
        align-items: start;
      }
      .library__content {
        display: grid;
        gap: 24px;
        grid-template-columns: minmax(0, 1fr);
      }
      .library__resume {
        background: var(--ngx-color-tint, var(--ngx-color-surface-low));
        padding: 20px 32px;
        border-radius: var(--ngx-radius, 14px);
      }
      .library__resume div:not(.library__image) {
        flex: 1 1 225px;
        overflow-wrap: anywhere;
      }
      .library__image {
        width: clamp(110px, 12vw, 165px);
      }
      span {
        color: var(--ngx-color-primary);
        font:
          500 0.8rem 'IBM Plex Mono',
          monospace;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      h1,
      h2 {
        margin: 10px 0 0;
        font: 400 clamp(2rem, 3.7vw, 3.3rem) / 1.1 var(--ngx-font-heading);
      }
      h2 {
        font-size: clamp(1.5rem, 2.5vw, 2.15rem);
      }
      p {
        margin: 10px 0 0;
      }
      :host-context([data-ngx-theme^='rewind']) .library__resume,
      :host-context([data-ngx-theme^='rewind']) .library__resume span {
        color: var(--ngx-color-deep);
      }
      @media (max-width: 940px) {
        .library__grid {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @media (max-width: 600px) {
        .library__resume {
          padding: 18px;
          gap: 12px;
        }
        .library__image {
          width: 76px;
        }
        .library__resume div:not(.library__image) {
          flex-basis: 150px;
        }
        .library__grid,
        .library__content {
          gap: 16px;
        }
      }
    `,
  ],
})
export class WorkshopListComponent {
  private readonly dialogs = inject(MatDialog);
  private readonly navigation = inject(NavigationService);
  private readonly recent = inject(RecentLessonService);
  readonly library$ = combineLatest([
    this.navigation.getCurrentSection(),
    this.navigation.getWorkshops(),
  ]).pipe(
    map(([section, items]) => ({
      section,
      workshops: [...items].sort((a, b) => a.sortId - b.sortId),
      last: this.recent.find(items),
    }))
  );

  deleteWorkshop(workshop: WorkshopDto): void {
    this.dialogs.open(DeleteWorkshopModalComponent, {
      width: '400px',
      backdropClass: 'blur-backdrop',
      panelClass: 'ngx-design-system-overlay',
      data: { workshop },
    });
  }
}
