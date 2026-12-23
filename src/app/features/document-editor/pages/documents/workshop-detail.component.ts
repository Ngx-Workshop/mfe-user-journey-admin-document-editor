import { authoringActions } from '../../components/authoring-actions';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import {
  NGX_EDITORJS_OPTIONS,
  NgxEditorJs2ViewerComponent,
  NgxEditorJsBlock,
  NgxEditorJsBlockClients,
} from '@tmdjr/ngx-editor-js2';
import { filter, map, take, tap } from 'rxjs';
import { PageListComponent } from '../../components/workshops-sidepanel/page-list-controls/page-list.component';
import { LibraryArtComponent } from '../../components/library-art.component';
import { ResolvedWorkshopEntry } from '../../models/workshop-journey';
import { EditorStateService } from '../../state/editor-state.service';
import { NavigationService } from '../../state/navigation.service';
import { RecentLessonService } from '../../state/recent-lesson.service';
import { journeyViewModel, resolvedEntryContent } from '../../utils/document-view-model';
import { AssessmentTestPreviewComponent } from './assessment-test-preview.component';
import { CodingLabPreviewComponent } from './coding-lab-preview.component';
import { DocumentEditorComponent } from './document-editor.component';

@Component({
  host: {
    class: 'ngx-design-system ngx-document-design',
    '(window:beforeunload)': 'protectTab($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ngx-workshop-detail',
  imports: [
    NgxButton,
    DocumentEditorComponent,
    CodingLabPreviewComponent,
    AssessmentTestPreviewComponent,
    PageListComponent,
    LibraryArtComponent,
    MatMenuModule,
    MatIconModule,
    MatButtonModule,
    RouterLink,
    NgxEditorJs2ViewerComponent,
  ],
  template: `
    @if (model(); as vm) {
      <header class="studio__bar">
        @if (preview()) {
          <a routerLink="./" mat-button><mat-icon>arrow_back</mat-icon>Back to editor</a>
          <strong>Learner preview</strong><span>Progress and answers won’t be saved.</span>
        } @else {
          <a routerLink="../../workshop-list" mat-button
            ><mat-icon>arrow_back</mat-icon>Workshops</a
          >
          <span
            >{{ section()?.sectionTitle }} &nbsp; / &nbsp;
            <strong>{{ workshop()?.name }}</strong></span
          >
          @if (!vm.error && vm.document.kind === 'PAGE') {
            <span class="studio__status" role="status" [class.studio__status--error]="failed()">
              <mat-icon>{{ failed() ? 'cloud_off' : busy() ? 'sync' : 'cloud_done' }}</mat-icon>
              {{ failed() ? 'Not saved' : busy() ? 'Saving…' : 'All changes saved' }}
            </span>
          }
          <a mat-flat-button ngxButton routerLink="./" [queryParams]="{ preview: 1 }"
            >Learner preview</a
          >
          @if (vm.workshopId) {
            <a
              matIconButton
              [routerLink]="['../../edit-workshop', vm.workshopId]"
              aria-label="Edit workshop settings"
              ><mat-icon>settings</mat-icon></a
            >
            <button matIconButton [matMenuTriggerFor]="more" aria-label="Workshop actions">
              <mat-icon>more_horiz</mat-icon>
            </button>
            <mat-menu #more="matMenu" class="ngx-design-system-overlay">
              <a
                mat-menu-item
                routerLink="../create-page"
                [queryParams]="{ returnPage: vm.document._id }"
                >Add page</a
              >
              <a mat-menu-item [routerLink]="['../edit-page', vm.document._id]"
                >Page settings</a
              >
            </mat-menu>
          }
        }
        <button
          class="studio__toggle"
          mat-button
          (click)="outlineOpen.set(!outlineOpen())"
          [attr.aria-expanded]="outlineOpen()"
        >
          <mat-icon>list</mat-icon>Outline
        </button>
      </header>
      @if (failed()) {
        <div class="studio__failure" role="alert">
          Save failed. Keep this tab open to avoid losing your changes.
          <button mat-flat-button ngxButton (click)="saves.retry(vm.document._id)">
            Retry save
          </button>
        </div>
      }
      <main class="studio" [class.studio--preview]="preview()">
        <div class="studio__outline" [class.studio__outline--open]="outlineOpen()">
          <ngx-page-list
            [preview]="preview()"
            [blocked]="busy() || failed()"
            [level]="vm.workshopLevel"
            [title]="workshop()?.name ?? ''"
            [section]="section()?.sectionTitle ?? ''"
            (pageSelected)="outlineOpen.set(false)"
            [workshopDocumentGroupId]="vm.workshopDocumentGroupId"
            [workshopDocumentId]="vm.document._id"
            [documents]="vm.documents"
            [workshopId]="vm.workshopId"
          />
        </div>
        <article class="studio__canvas">
          <div class="studio__meta">
            <span
              >{{
                vm.document.kind === 'PAGE'
                  ? 'Lesson'
                  : vm.document.kind === 'CODING_LAB'
                    ? 'Coding lab'
                    : 'Assessment'
              }}
              {{ (vm.pageIndex + 1).toString().padStart(2, '0') }} &nbsp; / &nbsp;
              {{ vm.documents.length.toString().padStart(2, '0') }}</span
            >
            @if (!preview()) {
              <a
                mat-button
                [routerLink]="['../edit-page', vm.document._id]"
                [attr.aria-label]="'Edit ' + vm.document.name"
                ><mat-icon>edit</mat-icon
                >{{ vm.document.kind === 'PAGE' ? 'Page settings' : 'Page settings & link' }}</a
              >
            }
          </div>
          @if (vm.error) {
            <p role="alert">{{ vm.error }}</p>
            <button mat-button (click)="reload()">Try again</button>
          } @else if (vm.document.kind === 'ASSESSMENT_TEST') {
            <ngx-assessment-test-preview
              [resourceId]="vm.document.resourceId"
              [pageName]="vm.document.name"
            />
          } @else if (vm.document.kind === 'CODING_LAB') {
            <ngx-coding-lab-preview
              [resourceId]="vm.document.resourceId"
              [pageName]="vm.document.name"
            />
          } @else {
            <h1>{{ vm.document.name }}</h1>
            @if (preview()) {
              @if (!vm.blocks.length) {
                <p>This lesson is empty.</p>
              }
              @if (unsupported()) {
                <p role="alert">
                  Some block previews are unavailable. Reload the admin app to update its tools.
                </p>
              }
              <ngx-editor-js2-viewer [blocks]="vm.blocks" [customClients]="clients" />
            } @else {
              <ngx-document-editor
                [blocks]="vm.blocks"
                (editing)="typing.set(true)"
                (blocksChanged)="save($event, vm.document._id)"
              />
            }
          }
          @if (preview()) {
            <footer>
              @if (vm.documents[vm.pageIndex - 1]; as previous) {
                <a
                  mat-button
                  [routerLink]="['../', previous._id]"
                  queryParamsHandling="preserve"
                  ><mat-icon>arrow_back</mat-icon>{{ previous.name }}</a
                >
              }
              @if (vm.documents[vm.pageIndex + 1]; as next) {
                <a
                  mat-flat-button
                  ngxButton
                  [routerLink]="['../', next._id]"
                  queryParamsHandling="preserve"
                  >{{ next.name }}<mat-icon iconPositionEnd>arrow_forward</mat-icon></a
                >
              }
            </footer>
          }
        </article>
      </main>
    } @else {
      <section class="studio__unavailable">
        <ngx-library-art />
        <h1>The editor couldn’t open</h1>
        <p role="alert">Check your connection and access to this page, then try again.</p>
        <button mat-flat-button ngxButton (click)="reload()">Try again</button>
        <a mat-button routerLink="../../workshop-list">Back to library</a>
      </section>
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
        min-height: 85dvh;
        --gutter: clamp(14px, 2.8vw, 40px);
        --edge: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
      }
      .studio,
      .studio__bar,
      .studio__failure {
        margin: auto;
        max-width: 1440px;
        padding: 16px var(--gutter);
      }
      .studio__bar,
      .studio__meta,
      .studio__status,
      footer,
      .studio__failure {
        display: flex;
        gap: 14px;
        align-items: center;
        flex-wrap: wrap;
      }
      .studio__bar {
        border-bottom: var(--edge);
        color: var(--ngx-color-muted);
        background: var(--ngx-color-canvas);
        position: sticky;
        top: 72px;
        padding-block: 10px;
        min-height: 72px;
        z-index: 2;
      }
      .studio__bar strong {
        color: var(--ngx-color-text);
      }
      .studio__bar span:first-of-type {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .studio__status {
        color: var(--ngx-color-success);
        font-weight: 600;
        gap: 6px;
        font-size: 0.88rem;
      }
      .studio__status--error {
        color: var(--ngx-color-error);
      }
      .studio__failure {
        position: sticky;
        top: 144px;
        background: var(--ngx-color-accent, #ffd3a8);
        color: var(--ngx-color-deep, #152340);
        justify-content: space-between;
        z-index: 3;
      }
      .studio {
        display: grid;
        grid-template-columns: clamp(265px, 23vw, 326px) minmax(0, 1fr);
        gap: 24px;
        align-items: start;
        padding-block: 24px;
      }
      .studio__outline {
        position: sticky;
        top: 168px;
      }
      .studio--preview {
        grid-template-columns: minmax(0, 1fr) clamp(265px, 23vw, 326px);
      }
      .studio--preview .studio__outline {
        order: 2;
      }
      .studio__canvas,
      .studio__unavailable {
        background: var(--ngx-color-surface);
        border: var(--edge);
        border-radius: var(--ngx-radius, 14px);
        min-width: 0;
        overflow-wrap: anywhere;
        padding: clamp(16px, 2vw, 32px) clamp(20px, 5vw, 76px);
        min-height: 65dvh;
      }
      :host-context([data-ngx-theme^='rewind']) .studio__meta span {
        color: var(--ngx-color-secondary);
      }
      :host-context([data-ngx-theme^='rewind']) h1 {
        font-size: clamp(2rem, 3vw, 2.5rem);
      }
      .studio__meta {
        justify-content: space-between;
      }
      .studio__meta span {
        font:
          0.82rem 'IBM Plex Mono',
          monospace;
        color: var(--ngx-color-primary);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      h1 {
        font: 400 clamp(2rem, 3.6vw, 3.1rem) / 1.14 var(--ngx-font-heading);
        margin: 10px 0 30px;
      }
      .studio__unavailable {
        text-align: center;
        max-width: 720px;
        margin: 6vh auto;
        min-height: 0;
      }
      .studio__unavailable ngx-library-art {
        max-width: 200px;
        margin: auto;
      }
      .studio__toggle {
        display: none;
      }
      footer {
        margin-top: 36px;
        padding-top: 24px;
        border-top: var(--edge);
        justify-content: space-between;
      }
      ngx-editor-js2-viewer {
        display: block;
        overflow: auto;
        line-height: 1.65;
      }
      @media (max-width: 900px) {
        .studio {
          grid-template-columns: minmax(0, 1fr);
          gap: 14px;
        }
        .studio__outline {
          display: none;
          position: static;
        }
        .studio__outline--open {
          display: block;
        }
        .studio--preview .studio__outline {
          order: 0;
        }
        .studio__toggle {
          display: inline-flex;
        }
        .studio__bar {
          gap: 6px;
          position: static;
        }
        .studio__bar span:first-of-type {
          display: none;
        }
        .studio__failure {
          top: 76px;
        }
        .studio__canvas {
          padding-inline: 18px;
        }
      }
    `,
  ],
})
export class WorkshopDetailComponent {
  readonly outlineOpen = signal(false);
  readonly saves = inject(EditorStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly navigation = inject(NavigationService);
  private readonly recent = inject(RecentLessonService);
  readonly section = toSignal(this.navigation.getCurrentSection());
  readonly workshop = toSignal(this.navigation.getCurrentWorkshop());
  // Re-resolving on preview transitions waits for the queue, then reads the saved lesson
  // without instantiating an editor on a read-only deep link.
  readonly preview = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('preview') === '1')),
    { initialValue: false }
  );
  private readonly content = toSignal(
    this.route.data.pipe(
      map((data) => data['documentResolver'] as ResolvedWorkshopEntry | null),
      map((entry) => (entry ? resolvedEntryContent(entry) : null)),
      tap((content) => {
        const w = this.workshop();
        if (content && !content.error && w?.sectionId && w._id && !this.preview())
          this.recent.remember(w.sectionId, w._id, content.document._id);
      })
    )
  );
  readonly model = computed(() => {
    const content = this.content();
    return content ? journeyViewModel(content, this.workshop()) : null;
  });
  readonly clients =
    (
      inject(NGX_EDITORJS_OPTIONS, { optional: true }) as {
        viewerClients?: NgxEditorJsBlockClients;
      } | null
    )?.viewerClients ?? {};
  readonly unsupported = computed(() =>
    this.content()?.blocks.some(
      (b) =>
        !['ParagraphBlockComponent', 'HeaderBlockComponent'].includes(
          b.componentInstanceName
        ) && !this.clients[b.componentInstanceName]
    )
  );
  readonly typing = signal(false);
  readonly busy = computed(() => this.typing() || this.saves.pending() > 0);
  readonly failed = computed(() => this.saves.hasFailed(this.model()?.document._id ?? ''));
  private readonly settled = toObservable(this.busy);

  canLeave() {
    if (!this.busy()) return !this.failed();
    return this.settled.pipe(
      filter(() => !this.busy()),
      take(1),
      map(() => !this.failed())
    );
  }
  protectTab(event: BeforeUnloadEvent) {
    if (this.busy() || this.failed()) event.preventDefault();
  }
  reload() {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { retry: Date.now() },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
  save(blocks: NgxEditorJsBlock[], id: string) {
    this.saves.save(id, blocks);
    this.typing.set(false);
  }
}
