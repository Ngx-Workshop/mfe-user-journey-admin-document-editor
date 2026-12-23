import { take } from 'rxjs';
import { NgxActionBar } from '@tmdjr/ngx-workshop-design-system';
import { DocumentPanelComponent } from '../../components/document-panel.component';
import { DocumentViewportDirective } from '../../components/document-viewport.directive';
import { ChangeDetectionStrategy } from '@angular/core';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { AsyncPipe } from '@angular/common';
import { Component, input, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SectionDto } from '@tmdjr/document-contracts';
import { NavigationService } from '../../state/navigation.service';
import {
  DeleteSectionDialogData,
  DeleteSectionModalComponent,
} from './delete-section-modal.component';
import { SectionCardComponent } from './section-card.component';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ngx-section-list',
  imports: [
    NgxActionBar,
    DocumentPanelComponent,
    DocumentViewportDirective,
    NgxButton,
    AsyncPipe,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    SectionCardComponent,
  ],
  template: `
    @if (compact()) {
      <nav class="sections" aria-label="Sections">
        <h2>
          Sections
          <a
            matIconButton
            routerLink="../../"
            [queryParams]="{ manage: 1 }"
            aria-label="Manage sections"
            ><mat-icon>more_horiz</mat-icon></a
          >
        </h2>
        @for (section of sections$ | async; track section._id) {
          <ngx-section-card
            [section]="section"
            [compact]="true"
            [active]="section._id === active()"
            [count]="count()"
            (deleteSection)="deleteSection($event)"
          />
        }
        <a mat-button routerLink="../../create-section"><mat-icon>add</mat-icon>New section</a>
      </nav>
    } @else {
      <ngx-action-bar heading="Workshop sections"
        ><a
          mat-flat-button
          ngxButton
          surface="outline"
          shape="chevron"
          routerLink="create-section"
          ><mat-icon>add</mat-icon>Create Section</a
        ></ngx-action-bar
      >
      <main class="document-layout">
        <div class="document-layout__workspace" ngxDocumentViewport>
          <ngx-document-panel
            heading="Sections"
            eyebrow="DOCUMENTS / CATALOGUE"
            background="grid"
          >
            @for (section of sections$ | async; track section._id) {
              <ngx-section-card [section]="section" (deleteSection)="deleteSection($event)" />
            } @empty {
              <p>No sections yet. Create a section to start organizing workshops.</p>
            }
          </ngx-document-panel>
        </div>
      </main>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        color: var(--ngx-color-text);
        background: var(--ngx-color-canvas);
      }
      .sections {
        padding: 14px;
        border: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
        border-radius: var(--ngx-radius, 14px);
        background: var(--ngx-color-surface);
      }
      .sections h2 {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 8px 10px 20px;
        font: 600 1.15rem var(--ngx-font-body);
      }
      .sections > a {
        margin: 12px 0 0;
      }
      @media (min-width: 941px) {
        .sections > a {
          display: flex;
          width: 100%;
          justify-content: start;
          border-top: 1px solid var(--ngx-color-border);
          border-radius: 0;
          min-height: 60px;
        }
      }
      @media (max-width: 940px) {
        .sections {
          display: flex;
          align-items: center;
          gap: 4px;
          overflow: auto;
          padding: 6px;
        }
        .sections > * {
          flex-shrink: 0;
        }
        .sections h2 {
          margin: 0;
          font-size: 0.87rem;
        }
        .sections > a {
          margin: 0;
        }
      }
      ngx-action-bar {
        --ngx-action-bar-top: 96px;
      }
      .document-layout {
        padding: 1rem;
      }
      .document-layout__workspace {
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr);
        gap: 1rem;
      }
      @media (max-width: 720px) {
        ngx-action-bar {
          --ngx-action-bar-top: 76px;
          gap: 4px;
        }
        ngx-action-bar a,
        ngx-action-bar button {
          min-width: 0;
          padding-inline: 8px;
          font-size: 0.7rem;
        }
        .document-layout {
          padding: 0.5rem;
        }
      }
    `,
  ],
})
export class SectionListComponent {
  readonly compact = input(false);
  readonly count = input(0);
  readonly active = input('');
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  // The mount resolver provides a catalog on entry. Keep section management
  // available for an empty catalog and for explicit management links.
  ngOnInit() {
    if (this.compact() || this.route.snapshot.queryParamMap.has('manage')) return;
    if (!this.route.parent?.snapshot.data['sections']) return;
    this.sections$.pipe(take(1)).subscribe(([first]) => {
      if (first)
        void this.router.navigate([first._id, 'workshop-list'], {
          relativeTo: this.route,
          replaceUrl: true,
        });
    });
  }
  readonly sections$ = inject(NavigationService).getSections();
  private readonly dialogs = inject(MatDialog);

  deleteSection(section: SectionDto): void {
    this.dialogs.open<DeleteSectionModalComponent, DeleteSectionDialogData, boolean>(
      DeleteSectionModalComponent,
      {
        width: '400px',
        maxWidth: 'calc(100vw - 32px)',
        ariaModal: true,
        backdropClass: 'blur-backdrop',
        panelClass: 'ngx-design-system-overlay',
        data: { section },
      }
    );
  }
}
