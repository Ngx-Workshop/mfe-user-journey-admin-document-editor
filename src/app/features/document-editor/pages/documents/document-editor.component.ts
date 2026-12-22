import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  computed,
  signal,
  inject,
  DestroyRef,
  linkedSignal,
  output,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, take } from 'rxjs';
import { BlockPickerComponent, blockIcon } from './block-picker.component';
import {
  NgxEditorJs2Service,
  SupportedBlock,
  NgxEditorJs2Component,
  NgxEditorJsBlock,
} from '@tmdjr/ngx-editor-js2';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  selector: 'ngx-document-editor',
  imports: [NgxEditorJs2Component, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="document-editor" (keydown)="shortcut($event)">
      <ngx-editor-js2
        [blocks]="initial()"
        [requestBlocks]="null"
        (formChanged)="changed($event)"
      />
      @if (isStarter()) {
        <section class="document-editor__starter">
          <h2>Start with a block</h2>
          <p>Type or paste above, or press / on an empty line to browse blocks.</p>
          <div>
            @for (block of starters(); track block.componentInstanceName) {
              <button type="button" mat-button (click)="insert(block)">
                <mat-icon>{{ icon(block) }}</mat-icon
                >{{ block.name }}
              </button>
            }
          </div>
        </section>
      }
      <footer>
        <button mat-button type="button" (click)="openPicker()">
          <mat-icon>add</mat-icon>Insert block
        </button>
        <small>{{ count() }} {{ count() === 1 ? 'block' : 'blocks' }}</small>
      </footer>
      @if (error()) {
        <p role="alert">{{ error() }}</p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
      .document-editor {
        min-width: 0;
        max-width: 960px;
        margin-inline: auto;
        padding: 8px;
        background: var(--ngx-color-surface);
      }
      ngx-editor-js2 {
        display: block;
        min-width: 0;
      }
      .document-editor {
        --mat-sys-display-large: 600 1.5rem/1.35 var(--ngx-font-heading);
        --mat-sys-display-medium: 600 1.2rem/1.4 var(--ngx-font-heading);
        --mat-sys-display-small: 600 1.05rem/1.4 var(--ngx-font-heading);
        --mat-sys-body-large: 400 0.95rem/1.65 var(--ngx-font-body);
        --mat-sys-body-medium: 400 0.9rem/1.65 var(--ngx-font-body);
        --mat-sys-body-small: 400 0.8rem/1.6 var(--ngx-font-body);
      }
      :host ::ng-deep .document-editor ngx-editor-js2 h1 > span[contenteditable] {
        font: 600 1.5rem/1.35 var(--ngx-font-heading);
      }
      :host ::ng-deep .document-editor ngx-editor-js2 h2 > span[contenteditable] {
        font: 600 1.2rem/1.4 var(--ngx-font-heading);
      }
      :host ::ng-deep .document-editor ngx-editor-js2 h3 > span[contenteditable] {
        font: 600 1.05rem/1.4 var(--ngx-font-heading);
      }
      :host ::ng-deep .document-editor ngx-editor-js2 p[contenteditable] {
        font-size: 0.9rem;
        line-height: 1.65;
      }
      .document-editor__starter {
        margin: 24px 0;
        padding: 22px;
        background: var(--ngx-color-surface-low);
        border-radius: var(--ngx-radius, 12px);
      }
      .document-editor__starter h2 {
        font: 600 1.2rem var(--ngx-font-body);
        margin: 0;
      }
      .document-editor__starter div,
      footer {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
      .document-editor__starter button {
        background: var(--ngx-color-surface);
        border: 1px solid var(--ngx-color-border);
        border-radius: var(--ngx-radius, 8px);
        min-height: 56px;
        flex: 1 0 132px;
      }
      footer {
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid var(--ngx-color-border);
        padding-top: 12px;
        margin-top: 20px;
      }
      small {
        color: var(--ngx-color-muted);
        font:
          0.8rem 'IBM Plex Mono',
          monospace;
        text-transform: uppercase;
      }
      :host ::ng-deep .document-editor .ngx-editor-js2-block {
        display: block;
        max-width: 100%;
        margin-bottom: 12px;
        overflow-wrap: anywhere;
      }
      :host ::ng-deep .document-editor p[contenteditable]:empty:before {
        content: 'Start typing…';
        color: var(--ngx-color-muted);
        pointer-events: none;
      }
      :host ::ng-deep .document-editor img {
        max-width: 100%;
        height: auto;
      }
    `,
  ],
})
export class DocumentEditorComponent {
  readonly blocks = input.required<NgxEditorJsBlock[]>();
  readonly blocksChanged = output<NgxEditorJsBlock[]>();

  readonly editing = output<void>();
  private readonly registry = inject(NgxEditorJs2Service);
  private readonly engine = this.registry.editorJsService;
  private readonly dialogs = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  readonly options = toSignal(this.registry.supportedBlocks$, {
    initialValue: [] as SupportedBlock[],
  });
  readonly starters = computed(() =>
    this.options().filter((block) =>
      ['Paragraph', 'Codemirror', 'Image', 'Pop Quiz'].includes(block.name)
    )
  );
  readonly icon = blockIcon;
  readonly error = signal('');
  readonly count = linkedSignal(() => this.blocks().length);
  readonly isStarter = linkedSignal(() => this.blocks().length === 0);
  readonly initial = computed<NgxEditorJsBlock[]>(() =>
    this.blocks().length
      ? this.blocks()
      : [
          {
            blockId: crypto.randomUUID(),
            sortIndex: 0,
            componentInstanceName: 'ParagraphBlockComponent',
            dataClean: '',
          },
        ]
  );

  constructor() {
    // The package debounces formChanged. Mark a pending edit immediately for the leave guard.
    this.engine.formGroup.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.editing.emit());
  }

  changed(blocks: NgxEditorJsBlock[]) {
    this.count.set(blocks.length);
    this.isStarter.set(false);
    this.blocksChanged.emit(blocks);
  }

  shortcut(event: KeyboardEvent) {
    const target = event.target;
    if (
      event.key !== '/' ||
      event.isComposing ||
      !(target instanceof HTMLElement) ||
      !target.matches('p[contenteditable]') ||
      target.textContent?.trim()
    )
      return;
    event.preventDefault();
    this.openPicker();
  }

  openPicker() {
    const ref = this.dialogs.open<BlockPickerComponent, SupportedBlock[], SupportedBlock>(
      BlockPickerComponent,
      {
        data: this.options(),
        width: '856px',
        maxWidth: '94vw',
        panelClass: 'ngx-design-system-overlay',
        autoFocus: 'first-tabbable',
      }
    );
    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((block) => {
        if (block) this.insert(block);
      });
  }

  insert(block: SupportedBlock) {
    this.error.set('');
    if (!this.engine.ngxEditor?.length) {
      this.error.set('The editor is still loading. Try again in a moment.');
      return;
    }
    const initial = this.initial()[0];
    const empty =
      this.isStarter() &&
      this.engine.ngxEditor.length === 1 &&
      this.engine.formGroup.get(initial.blockId)?.value === '';
    if (empty && block.componentInstanceName === initial.componentInstanceName) {
      this.focusParagraph();
      return;
    }
    this.engine
      .createNgxEditorJsBlockWithComponent(
        block.component,
        empty ? 0 : this.engine.ngxEditor.length
      )
      .pipe(
        switchMap((item) =>
          this.engine.addBlockComponent({
            ...item,
            componentInstanceName: block.componentInstanceName,
          })
        ),
        take(1),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.isStarter.set(false);
          if (empty)
            this.engine.removeBlockComponent(2, initial.blockId).pipe(take(1)).subscribe();
        },
        error: () => this.error.set('Could not insert this block. Try again.'),
      });
  }

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private focusParagraph() {
    this.element.nativeElement.querySelector<HTMLElement>('p[contenteditable]')?.focus();
  }
}
