import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SupportedBlock } from '@tmdjr/ngx-editor-js2';

export function blockIcon(block: SupportedBlock) {
  const icons: Record<string, string> = {
    Header: 'title',
    Paragraph: 'notes',
    Codemirror: 'code',
    Panel: 'info',
    Image: 'image',
    MermaidJs: 'account_tree',
    Blockquote: 'format_quote',
    'Pop Quiz': 'quiz',
    'MFE Loader': 'widgets',
  };
  return icons[block.name] ?? 'extension';
}

@Component({
  selector: 'ngx-block-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatIconModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Insert block</h2>
    <mat-dialog-content>
      <label
        ><mat-icon>search</mat-icon>
        <input
          #search
          type="search"
          placeholder="Filter blocks"
          aria-label="Filter blocks"
          (input)="query.set(search.value)"
        />
      </label>
      <div class="picker">
        @for (block of matches(); track block.componentInstanceName) {
          <button type="button" mat-button [mat-dialog-close]="block">
            <mat-icon>{{ icon(block) }}</mat-icon
            >{{ block.name }}
          </button>
        } @empty {
          <p role="status">No matching blocks</p>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions><button mat-button mat-dialog-close>Cancel</button></mat-dialog-actions>
  `,
  styles: [
    `
      label,
      .picker {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      label {
        border-bottom: 1px solid var(--ngx-color-border);
        padding: 12px 0;
      }
      input {
        min-width: 0;
        width: 100%;
        font: inherit;
        color: var(--ngx-color-text);
        background: none;
        border: none;
      }
      .picker {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(185px, 100%), 1fr));
        padding-top: 16px;
      }
      .picker button {
        height: 56px;
        justify-content: start;
        border-radius: var(--ngx-radius, 8px);
        background: var(--ngx-color-surface-low);
      }
    `,
  ],
})
export class BlockPickerComponent {
  private readonly options = inject<SupportedBlock[]>(MAT_DIALOG_DATA);
  readonly query = signal('');
  readonly icon = blockIcon;
  readonly matches = computed(() =>
    this.options.filter((block) =>
      block.name.toLowerCase().includes(this.query().trim().toLowerCase())
    )
  );
}
