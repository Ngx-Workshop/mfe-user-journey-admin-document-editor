import { ChangeDetectionStrategy, Component } from '@angular/core';
import { artwork, base } from '../utils/artwork';

@Component({
  selector: 'ngx-library-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    @for (piece of pieces; track piece.file) {
      <span
        [class]="piece.family"
        [style.inset]="piece.inset"
        [style.rotate]="piece.rotate"
        [style.--light]="piece.light"
        [style.--dark]="piece.dark"
      ></span>
    }
  `,
  styles: [
    `
      :host {
        position: relative;
        display: block;
        flex: none;
        width: 100%;
        aspect-ratio: 580/460;
      }
      span {
        position: absolute;
        background: var(--light) center / 100% 100% no-repeat;
      }
      :host-context([data-ngx-theme$='-dark']) span {
        background-image: var(--dark);
      }
      .rewind,
      :host-context([data-ngx-theme^='rewind-']) .academy {
        display: none;
      }
      :host-context([data-ngx-theme^='rewind-']) .rewind {
        display: block;
      }
    `,
  ],
})
export class LibraryArtComponent {
  protected readonly pieces = (['academy', 'rewind'] as const).flatMap((family) =>
    artwork[family].map((layer) => ({
      ...layer,
      family,
      light: `url("${base}${family}-light/${layer.file}.svg")`,
      dark: `url("${base}${family}-dark/${layer.file}.svg")`,
    }))
  );
}
