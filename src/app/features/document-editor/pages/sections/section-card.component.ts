import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { SectionDto } from '@tmdjr/document-contracts';
import { IsDeviconPipe, MenuDeviconComponent } from '../../components/devicon.component';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  selector: 'ngx-section-card',
  imports: [
    RouterLink,
    MatIconModule,
    MatButtonModule,
    IsDeviconPipe,
    MenuDeviconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="section-card"
      [class.section-card--compact]="compact()"
      [class.section-card--active]="active()"
    >
      <a
        class="section-card__link"
        [attr.aria-current]="active() ? 'page' : null"
        [routerLink]="[compact() ? '../../' : './', section()._id, 'workshop-list']"
      >
        <span class="section-card__art">
          @if (section().headerSvgPath) {
            @if (section().headerSvgPath | isDevicon) {
              <ngx-menu-devicon
                class="section-card__image"
                [icon]="section().headerSvgPath"
                [large]="true"
                aria-hidden="true"
              />
            } @else {
              <img
                class="section-card__image"
                [src]="section().headerSvgPath"
                alt=""
                aria-hidden="true"
              />
            }
          } @else {
            <mat-icon aria-hidden="true" class="section-card__placeholder">image</mat-icon>
          }
        </span>
        <h2 class="section-card__title">
          {{ section().sectionTitle }}
        </h2>
        @if (compact()) {
          <span class="section-card__hint">
            @if (active()) {
              {{ count() }}
            } @else {
              <mat-icon>chevron_right</mat-icon>
            }
          </span>
        } @else {
          <span class="workshops">Workshops<mat-icon>arrow_forward</mat-icon></span>
        }
        <p class="section-card__description">
          {{ section().sectionDescription }}
        </p>
      </a>
      <div class="section-card__actions">
        <a
          matIconButton
          [routerLink]="[compact() ? '../../edit-section' : 'edit-section', section()._id]"
          [attr.aria-label]="'Edit ' + section().sectionTitle"
          [title]="'Edit ' + section().sectionTitle"
        >
          <mat-icon>edit</mat-icon>
        </a>
        <button
          matIconButton
          type="button"
          [attr.aria-label]="'Delete ' + section().sectionTitle"
          [title]="'Delete ' + section().sectionTitle"
          (click)="deleteSection.emit(section())"
        >
          <mat-icon>delete</mat-icon>
        </button>
      </div>
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }

      .section-card {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: clamp(12px, 4vw, 64px);
        padding: 0 16px 0 28px;
      }
      .section-card__link {
        box-sizing: border-box;
        display: grid;
        align-content: center;
        grid-template-columns: 56px minmax(0, 1fr) auto;
        column-gap: 20px;
        row-gap: 6px;
        padding: 22px 0;
        min-height: 116px;
        color: var(--section-link);
        text-decoration: none;
        overflow-wrap: anywhere;
      }
      .section-card__link:hover .section-card__title {
        text-decoration: underline;
      }
      .section-card__art {
        grid-row: 1 / 3;
        align-self: center;
        display: grid;
        place-items: center;
        height: 56px;
        --devicon-size: 34px;
        background: var(--ngx-color-surface-low);
        border-radius: var(--ngx-radius, 10px);
      }
      .section-card__image {
        width: var(--devicon-size);
        height: var(--devicon-size);
        object-fit: contain;
      }
      .section-card__title {
        grid-column: 2;
        margin: 0;
        font: 600 1.3125rem/1.25 var(--ngx-font-body);
      }
      .workshops {
        grid-area: 1/3/3/4;
        display: flex;
        align-self: center;
        align-items: center;
        gap: 10px;
        font-weight: 500;
      }
      .section-card__description {
        grid-column: 2;
        margin: 0;
        color: var(--ngx-color-muted);
        line-height: 1.5;
      }
      .section-card__actions {
        display: flex;
        gap: 4px;
      }
      .section-card__actions > * {
        color: var(--ngx-color-muted);
      }
      .section-card__actions button:hover {
        color: var(--ngx-color-error);
      }
      .section-card__link:focus-visible {
        outline: 2px solid var(--section-link, var(--ngx-color-primary));
        outline-offset: -2px;
      }
      @media (max-width: 760px) {
        .section-card {
          display: block;
          padding: 0 16px;
        }
        .section-card__link {
          grid-template-columns: 42px minmax(0, 1fr);
          gap: 14px;
          align-items: center;
          padding: 18px 0 22px;
        }
        .section-card__art {
          grid-row: 1;
          height: 42px;
          --devicon-size: 28px;
        }
        .section-card__title {
          padding-right: 96px;
          font-size: 1.125rem;
        }
        .section-card__description {
          grid-column: 1/-1;
        }
        .workshops {
          display: none;
        }
        .section-card__actions {
          position: absolute;
          top: 16px;
          right: 8px;
          gap: 0;
        }
      }
      .section-card--compact {
        display: block;
        padding: 0;
        border-radius: var(--ngx-radius, 8px);
      }
      .section-card--compact .section-card__art {
        height: 24px;
        --devicon-size: 24px;
        background: transparent;
        grid-row: 1;
      }
      .section-card--compact .section-card__link {
        color: var(--ngx-color-text);
        gap: 12px;
        padding: 10px 76px 10px 8px;
        min-height: 54px;
        grid-template-columns: 26px minmax(0, 1fr);
        align-items: center;
      }
      .section-card--compact .section-card__description {
        display: none;
      }
      .section-card--compact .section-card__title {
        padding: 0;
        font: 600 0.94rem var(--ngx-font-body);
      }
      .section-card--compact .section-card__actions {
        position: absolute;
        gap: 0;
        top: 50%;
        right: 0;
        transform: translateY(-50%);
      }
      .section-card--compact .section-card__actions > * {
        --mat-icon-button-state-layer-size: 36px;
      }

      @media (hover: hover) {
        .section-card--compact:not(:hover, :focus-within) .section-card__actions {
          opacity: 0;
          pointer-events: none;
        }
      }
      .section-card__hint {
        position: absolute;
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
        font: 500 13px var(--ngx-font-mono);
      }
      .section-card:is(:hover, :focus-within) .section-card__hint {
        visibility: hidden;
      }
      @media (hover: none) {
        .section-card__hint {
          display: none;
        }
      }
      .section-card--active {
        background: var(--ngx-color-tint, var(--ngx-color-surface-low));
      }
      .section-card--active .section-card__link {
        color: var(--ngx-color-primary);
      }
      :host-context([data-ngx-theme^='rewind']) .section-card--active .section-card__link {
        color: var(--ngx-color-deep);
      }
    `,
  ],
})
export class SectionCardComponent {
  readonly compact = input(false);
  readonly count = input(0);
  readonly active = input(false);
  readonly section = input.required<SectionDto>();
  readonly deleteSection = output<SectionDto>();
}
