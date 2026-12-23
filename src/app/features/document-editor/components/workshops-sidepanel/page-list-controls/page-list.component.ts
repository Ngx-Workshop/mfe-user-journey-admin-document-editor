import { authoringActions } from '../../authoring-actions';
import { ChangeDetectionStrategy } from '@angular/core';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { WorkshopJourneyItem } from '../../../models/workshop-journey';
import { WorkshopEditorService } from '../../../state/workshops.service';
import { reorder } from '../../../utils/ordering';
import { DeletePageModalComponent } from './modals/delete-page-modal/delete-page-modal.component';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ngx-page-list',
  imports: [
    RouterLink,
    NgxButton,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    DragDropModule,
  ],
  template: `
    <aside class="outline">
      <div class="outline__head">
        <span>{{ section() }} &nbsp; / &nbsp; Level {{ level() }}</span>
        @if (!preview() && !locked()) {
          <a
            matIconButton
            [routerLink]="['../../edit-workshop', workshopId()]"
            aria-label="Workshop settings"
            ><mat-icon>settings</mat-icon></a
          >
        }
        <h2>{{ title() }}</h2>
      </div>
      <h3>
        Workshop outline
        <small>{{ documents().length.toString().padStart(2, '0') }} items</small>
      </h3>
      <nav
        aria-label="Workshop outline"
        cdkDropList
        [cdkDropListDisabled]="pending() || blocked() || preview() || locked()"
        (cdkDropListDropped)="onDrop($event)"
      >
        @for (item of documents(); track item._id; let i = $index) {
          <div
            class="outline__row"
            cdkDrag
            [class.outline__row--active]="item._id === workshopDocumentId()"
          >
            @if (!preview() && !locked()) {
              <mat-icon cdkDragHandle>drag_indicator</mat-icon>
            }
            <a
              [relativeTo]="route.parent"
              [routerLink]="[item._id]"
              [queryParams]="preview() ? { preview: '1' } : {}"
              (click)="pageSelected.emit()"
              [attr.aria-current]="item._id === workshopDocumentId() ? 'page' : null"
            >
              <mat-icon>{{
                item.kind === 'PAGE'
                  ? 'description'
                  : item.kind === 'CODING_LAB'
                    ? 'code'
                    : 'quiz'
              }}</mat-icon>
              <div>
                {{ item.name }}
                <small
                  >{{ (i + 1).toString().padStart(2, '0') }} &nbsp; · &nbsp;
                  {{
                    item.kind === 'PAGE'
                      ? 'Lesson'
                      : item.kind === 'CODING_LAB'
                        ? 'Coding lab'
                        : 'Assessment'
                  }}</small
                >
              </div>
            </a>
            @if (!preview() && !locked()) {
              <button
                matIconButton
                type="button"
                [matMenuTriggerFor]="menu"
                [disabled]="pending() || blocked()"
                [attr.aria-label]="'Actions for ' + item.name"
              >
                <mat-icon>more_horiz</mat-icon>
              </button>
              <mat-menu #menu="matMenu">
                <a mat-menu-item [routerLink]="['../edit-page', item._id]">Page settings</a>
                <button
                  mat-menu-item
                  [attr.aria-label]="'Move ' + item.name + ' up'"
                  [disabled]="!i"
                  (click)="move(i, i - 1)"
                >
                  Move up
                </button>
                <button
                  mat-menu-item
                  [attr.aria-label]="'Move ' + item.name + ' down'"
                  [disabled]="i === documents().length - 1"
                  (click)="move(i, i + 1)"
                >
                  Move down
                </button>
                <button
                  mat-menu-item
                  type="button"
                  [attr.aria-label]="'Delete ' + item.name"
                  (click)="deletePage($event, item)"
                >
                  Delete page
                </button>
              </mat-menu>
            }
          </div>
        } @empty {
          <p>Your first page will appear here.</p>
        }
      </nav>
      @if (!preview() && !locked()) {
        <a
          mat-flat-button
          ngxButton
          surface="outline"
          routerLink="../create-page"
          [queryParams]="{ returnPage: workshopDocumentId() }"
          ><mat-icon>add</mat-icon>Add page</a
        >
      }
    </aside>
  `,
  styles: [
    authoringActions,
    `
      :host {
        display: block;
        min-width: 0;
      }
      .outline {
        background: var(--ngx-color-surface);
        color: var(--ngx-color-text);
        border: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
        border-radius: var(--ngx-radius, 14px);
        display: flex;
        flex-direction: column;
        font-family: var(--ngx-font-body);
        max-height: calc(100dvh - 192px);
      }
      @media (min-width: 901px) {
        .outline {
          min-height: min(884px, calc(100dvh - 192px));
        }
        nav {
          flex: 1;
        }
      }
      .outline__head {
        padding: 16px 22px 22px;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        border-bottom: 1px solid var(--ngx-color-border);
        gap: 10px;
      }
      span {
        font:
          0.78rem 'IBM Plex Mono',
          monospace;
        letter-spacing: 0.03em;
        color: var(--ngx-color-primary);
        text-transform: uppercase;
        overflow-wrap: anywhere;
      }
      h2 {
        grid-column: 1/-1;
        margin: 0;
        font: 400 1.8rem/1.18 var(--ngx-font-heading);
        overflow-wrap: anywhere;
      }
      h3 {
        margin: 20px;
        display: flex;
        justify-content: space-between;
        font: 600 1rem var(--ngx-font-body);
      }
      small {
        display: block;
        font: 400 0.81rem var(--ngx-font-body);
        color: var(--ngx-color-muted);
        margin-top: 5px;
      }
      nav {
        min-height: 0;
        overflow: auto;
        padding: 0 12px 12px;
      }
      .outline__row,
      .outline__row a {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .outline__row {
        border-radius: var(--ngx-radius, 8px);
        padding: 4px 0 4px 7px;
        margin-bottom: 6px;
        border-left: 4px solid transparent;
        background: var(--ngx-color-surface);
        color: var(--ngx-color-text);
      }
      .outline__row a {
        padding: 9px 0;
        flex: 1;
        color: inherit;
        text-decoration: none;
        font: 600 0.9rem/1.35 var(--ngx-font-body);
        overflow-wrap: anywhere;
        min-width: 0;
        gap: 9px;
      }
      .outline__row a:hover {
        text-decoration: underline;
      }
      .outline__row--active {
        border-color: var(--ngx-color-primary);
        background: var(--ngx-color-tint, var(--ngx-color-surface-low));
        color: var(--ngx-color-primary);
      }
      .outline__row--active button {
        color: inherit;
      }
      :host-context([data-ngx-theme^='rewind']) .outline__head span {
        color: var(--ngx-color-secondary);
      }
      .outline__row--active small {
        color: inherit;
      }
      :host-context([data-ngx-theme^='rewind']) .outline__row--active {
        color: var(--ngx-color-deep);
        border-color: transparent;
      }
      .cdk-drag-handle {
        cursor: grab;
      }
      mat-icon {
        flex-shrink: 0;
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .outline > a {
        margin: 16px;
      }
      @media (max-width: 900px) {
        .outline {
          max-height: 65dvh;
        }
      }
    `,
  ],
})
export class PageListComponent {
  readonly title = input('');
  readonly section = input('');
  readonly level = input(1);
  readonly preview = input(false);
  readonly blocked = input(false);
  readonly locked = input(false);
  readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly pageSelected = output<void>();
  readonly documents = input<WorkshopJourneyItem[]>([]);
  readonly pending = signal(false);
  private readonly editor = inject(WorkshopEditorService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);
  readonly workshopDocumentGroupId = input('');
  readonly workshopDocumentId = input('');
  readonly workshopId = input('');
  private readonly dialogs = inject(MatDialog);

  deletePage(event: Event, workshopDocument: WorkshopJourneyItem): void {
    event.preventDefault();
    const pages = this.documents();
    const index = pages.findIndex((page) => page._id === workshopDocument._id);
    const next = pages[index + 1] ?? pages[index - 1];
    this.dialogs
      .open(DeletePageModalComponent, {
        width: '400px',
        backdropClass: 'blur-backdrop',
        panelClass: 'ngx-design-system-overlay',
        data: { workshopDocument },
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((deleted) => {
        if (deleted && this.workshopDocumentId() === workshopDocument._id) {
          void this.router.navigate(['../', next?._id ?? 'create-page'], {
            relativeTo: this.route,
            replaceUrl: true,
          });
        }
      });
  }

  onDrop(event: CdkDragDrop<unknown>): void {
    this.move(event.previousIndex, event.currentIndex);
  }

  move(from: number, to: number): void {
    if (this.pending() || from === to || to < 0 || to >= this.documents().length) return;
    this.pending.set(true);
    const ordered = reorder(this.documents(), from, to);
    this.editor
      .sortDocuments(ordered, this.workshopId())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.set(false))
      )
      .subscribe({
        next: () => this.notify('Pages order updated'),
        error: () => this.notify('Could not update the order. Please try again.'),
      });
  }

  private notify(message: string): void {
    this.snackBar.open(message, undefined, {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
    });
  }
}
