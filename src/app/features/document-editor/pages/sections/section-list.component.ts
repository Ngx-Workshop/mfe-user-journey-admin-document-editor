import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { authoringActions } from '../../components/authoring-actions';
import { sectionPage } from './section-page';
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
  imports: [NgxButton, RouterLink, MatIconModule, MatButtonModule, SectionCardComponent],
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
        @for (section of sections(); track section._id) {
          <ngx-section-card
            [section]="section"
            [compact]="true"
            [active]="section._id === active()"
            [count]="count()"
            (deleteSection)="deleteSection($event)"
          />
        }
        <a mat-button routerLink="../../create-section"
          ><mat-icon>add</mat-icon>New section</a
        >
      </nav>
    } @else {
      <main>
        @if (sections()[0]; as first) {
          <a class="back" mat-button [routerLink]="[first._id, 'workshop-list']">
            <mat-icon>arrow_back</mat-icon>Workshop library
          </a>
        }
        <header>
          <h1>Workshop sections</h1>
          <a mat-flat-button ngxButton routerLink="create-section">
            <mat-icon>add</mat-icon>New section
          </a>
        </header>
        <section class="surface" aria-label="Section catalog">
          <div class="toolbar">
            <h2 aria-live="polite">
              @if (search().trim()) {
                {{ matches().length }} of
              }
              {{ sections().length }} {{ sections().length === 1 ? 'section' : 'sections' }}
            </h2>
            <label>
              <mat-icon>search</mat-icon>
              <input
                type="search"
                placeholder="Search sections"
                aria-label="Search sections"
                #query
                [value]="search()"
                (input)="search.set(query.value)"
              />
            </label>
          </div>
          @for (section of matches(); track section._id) {
            <ngx-section-card [section]="section" (deleteSection)="deleteSection($event)" />
          } @empty {
            <div class="empty">
              @if (sections().length) {
                <p>No matching sections.</p>
                <button mat-button type="button" (click)="search.set(''); query.focus()">
                  Clear search
                </button>
              } @else {
                <p>No sections yet. Create a section to start organizing workshops.</p>
              }
            </div>
          }
        </section>
      </main>
    }
  `,
  styles: [
    authoringActions,
    sectionPage,
    `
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

      header a {
        min-width: 204px;
      }
      .toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 20px 28px;
      }
      .toolbar h2 {
        margin: 0;
        font: 400 1.5rem/1.25 var(--ngx-font-heading);
      }
      label {
        box-sizing: border-box;
        width: min(368px, 100%);
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 50px;
        padding: 0 14px;
        border: 1px solid var(--ngx-color-outline);
        border-radius: var(--ngx-radius, 8px);
        color: var(--ngx-color-muted);
      }
      label:focus-within {
        outline: 2px solid var(--section-link);
      }
      input {
        flex: 1;
        min-width: 0;
        background: transparent;
        border: none;
        padding: 10px 0;
        color: var(--ngx-color-text);
        font: inherit;
        outline: none;
      }
      input::placeholder {
        color: var(--ngx-color-muted);
      }
      main ngx-section-card,
      .empty {
        border-top: 1px solid var(--ngx-color-border);
      }
      .empty {
        padding: 24px;
        text-align: center;
      }
      @media (max-width: 660px) {
        header a {
          min-width: 178px;
        }
        .toolbar {
          flex-direction: column;
          align-items: start;
          padding: 18px;
        }
        label {
          width: 100%;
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
    const first = this.sections()[0];
    if (first)
      void this.router.navigate([first._id, 'workshop-list'], {
        relativeTo: this.route,
        replaceUrl: true,
      });
  }
  readonly sections = toSignal(inject(NavigationService).getSections(), {
    requireSync: true,
  });
  readonly search = signal('');
  readonly matches = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.sections();
    return this.sections().filter(
      (section) =>
        section.sectionTitle.toLowerCase().includes(term) ||
        section.sectionDescription?.toLowerCase().includes(term)
    );
  });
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
