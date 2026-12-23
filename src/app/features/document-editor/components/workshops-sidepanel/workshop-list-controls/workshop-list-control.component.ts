import { ChangeDetectionStrategy } from '@angular/core';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import {
  Component,
  DestroyRef,
  inject,
  input,
  signal,
  computed,
  output,
  linkedSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { WorkshopCardComponent } from '../../../pages/workshops/workshop-card.component';
import { WorkshopDto } from '@tmdjr/document-contracts';
import { finalize } from 'rxjs';
import { WorkshopEditorService } from '../../../state/workshops.service';
import { reorder } from '../../../utils/ordering';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ngx-workshop-list-control',
  imports: [
    MatMenuModule,
    MatPaginatorModule,
    WorkshopCardComponent,
    MatButtonModule,
    MatIconModule,
    DragDropModule,
  ],
  template: `
    <section class="order">
      <header>
        <h2>{{ section() }}</h2>
        <span>{{ workshops().length }} workshops</span>
        <label
          ><mat-icon>search</mat-icon
          ><input
            type="search"
            aria-label="Search workshops"
            placeholder="Search workshops"
            [value]="query()"
            (input)="search($event)"
        /></label>
      </header>
      <div class="order__labels">
        <span>Order</span><span>Workshop</span><span>Level</span><span>Pages</span>
      </div>
      <div
        cdkDropList
        [cdkDropListDisabled]="pending() || !!filter()"
        (cdkDropListDropped)="onDrop($event)"
      >
        @for (item of visible(); track item._id) {
          @let i = workshops().indexOf(item);
          <div class="order__row" cdkDrag>
            <mat-icon cdkDragHandle [class.order__disabled]="filter()">drag_indicator</mat-icon>
            <span class="order__number">{{ (i + 1).toString().padStart(2, '0') }}</span>
            <ngx-workshop-card [workshop]="item" [recent]="item._id === recentId()">
              <button
                matIconButton
                type="button"
                [matMenuTriggerFor]="actions"
                [attr.aria-label]="'Actions for ' + item.name"
                [disabled]="pending()"
                #trigger
              >
                <mat-icon>more_horiz</mat-icon>
              </button>
              <mat-menu #actions="matMenu" class="ngx-design-system-overlay">
                @if (!filter()) {
                  <button mat-menu-item [disabled]="!i" (click)="move(i, i - 1)">
                    Move up
                  </button>
                  <button
                    mat-menu-item
                    [disabled]="i === workshops().length - 1"
                    (click)="move(i, i + 1)"
                  >
                    Move down
                  </button>
                  <button mat-menu-item [disabled]="!i" (click)="move(i, 0)">
                    Move to top
                  </button>
                  <button
                    mat-menu-item
                    [disabled]="i === workshops().length - 1"
                    (click)="move(i, workshops().length - 1)"
                  >
                    Move to bottom
                  </button>
                }
                <button
                  mat-menu-item
                  type="button"
                  class="workshop-card__delete"
                  [attr.aria-label]="'Delete ' + item.name"
                  (click)="trigger.focus(); remove.emit(item)"
                >
                  <mat-icon>delete_outline</mat-icon>Delete workshop
                </button>
              </mat-menu>
            </ngx-workshop-card>
          </div>
        } @empty {
          <p role="status">
            {{
              filter()
                ? 'No matching workshops. Try another search.'
                : 'No workshops yet. Create your first workshop above.'
            }}
          </p>
        }
      </div>
      <footer>
        <small role="status"
          ><mat-icon>info</mat-icon>
          {{
            pending()
              ? 'Saving order…'
              : filter()
                ? 'Clear search to reorder.'
                : 'Drag to reorder or use the row menu.'
          }}</small
        >
        <mat-paginator
          [length]="matches().length"
          [pageIndex]="current()"
          [pageSize]="size"
          [hidePageSize]="true"
          (page)="page.set($event.pageIndex)"
          aria-label="Workshop results"
        />
      </footer>
    </section>
  `,
  styles: [
    `
      .order {
        border: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
        border-radius: var(--ngx-radius, 14px);
        background: var(--ngx-color-surface);
        overflow: hidden;
      }
      header,
      footer,
      .order__row,
      label {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      header,
      footer,
      p {
        padding: 18px 24px;
        flex-wrap: wrap;
      }
      h2 {
        font: 400 1.9rem var(--ngx-font-heading);
        margin: 0;
        overflow-wrap: anywhere;
      }
      header span,
      footer,
      label,
      .order__labels,
      .order__number {
        color: var(--ngx-color-muted);
        font-size: 0.87rem;
      }
      header span {
        padding: 6px 16px;
        background: var(--ngx-color-surface-low);
        border-radius: var(--ngx-radius, 6px);
        font: 500 13px var(--ngx-font-body);
      }
      label {
        width: min(360px, 100%);
        border: 1px solid var(--ngx-color-outline);
        padding: 10px 14px;
        border-radius: var(--ngx-radius, 8px);
        margin-left: auto;
        max-width: 100%;
      }
      input::placeholder {
        color: var(--ngx-color-muted);
        opacity: 1;
      }
      label:focus-within {
        outline: 2px solid var(--ngx-color-primary);
      }
      input {
        background: none;
        border: none;
        outline: none;
        font: inherit;
        color: var(--ngx-color-text);
        min-width: 0;
        width: 100%;
      }
      .order__row,
      .order__labels,
      footer {
        border-top: 1px solid var(--ngx-color-border);
      }
      .order__labels {
        display: grid;
        grid-template-columns: 84px 1fr 122px 184px;
        padding: 16px 20px;
        font:
          0.78rem 'IBM Plex Mono',
          monospace;
        text-transform: uppercase;
      }
      .order__row {
        padding: 2px 16px;
        background: var(--ngx-color-surface);
      }
      .order__number {
        width: 28px;
        font-family: monospace;
      }
      .cdk-drag-handle {
        cursor: grab;
        color: var(--ngx-color-muted);
      }
      .order__disabled {
        opacity: 0.45;
        cursor: default;
      }
      mat-paginator {
        background: transparent;
        margin-left: auto;
      }
      footer {
        padding-block: 6px;
      }
      small {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.85rem;
      }
      @media (max-width: 1100px) {
        .order__labels {
          display: none;
        }
      }
      @media (max-width: 620px) {
        header,
        footer {
          padding: 12px;
        }
        label {
          width: 100%;
        }
        .order__row {
          gap: 4px;
          padding-inline: 5px;
        }
        .order__number {
          width: 20px;
        }
        mat-paginator {
          max-width: 100%;
        }
      }
    `,
  ],
})
export class WorkshopListControlsComponent {
  readonly workshops = input<WorkshopDto[]>([]);
  readonly recentId = input('');
  readonly section = input('');
  readonly remove = output<WorkshopDto>();
  readonly size = 6;
  readonly query = linkedSignal(() => {
    this.section();
    return '';
  });
  readonly filter = computed(() => this.query().trim().toLowerCase());
  readonly matches = computed(() =>
    this.workshops().filter((w) => w.name.toLowerCase().includes(this.filter()))
  );
  readonly page = linkedSignal(() => {
    this.section();
    return 0;
  });
  readonly current = computed(() =>
    Math.min(this.page(), Math.max(0, Math.ceil(this.matches().length / this.size) - 1))
  );
  readonly visible = computed(() =>
    this.matches().slice(this.current() * this.size, (this.current() + 1) * this.size)
  );
  search(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
    this.page.set(0);
  }
  readonly pending = signal(false);
  private readonly editor = inject(WorkshopEditorService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  onDrop(event: CdkDragDrop<unknown>): void {
    const offset = this.current() * this.size;
    this.move(offset + event.previousIndex, offset + event.currentIndex);
  }

  move(from: number, to: number): void {
    if (
      this.pending() ||
      !!this.filter() ||
      from === to ||
      to < 0 ||
      to >= this.workshops().length
    )
      return;
    this.pending.set(true);
    const ordered = reorder(this.workshops(), from, to);
    this.editor
      .sortWorkshops(ordered)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.set(false))
      )
      .subscribe({
        next: () => {
          this.page.set(Math.floor(to / this.size));
          this.notify('Workshop order updated');
        },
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
