import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { WorkshopDto } from '@tmdjr/document-contracts';
import { IsDeviconPipe, MenuDeviconComponent } from '../../components/devicon.component';
import { OptimizeCloudinaryUrlPipe } from './optimize-cloudinary-url.pipe';

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  selector: 'ngx-workshop-card',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    NgOptimizedImage,
    OptimizeCloudinaryUrlPipe,
    IsDeviconPipe,
    MenuDeviconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="workshop-card">
      <a
        class="workshop-card__link"
        [class.workshop-card__recent]="recent()"
        [routerLink]="[
          '../',
          workshop().workshopDocumentGroupId,
          workshop().workshopDocuments[0]?._id || 'create-page',
        ]"
      >
        <div class="workshop-card__artwork">
          @if (workshop().thumbnail) {
            @if (workshop().thumbnail | isDevicon) {
              <div class="workshop-card__icon">
                <ngx-menu-devicon
                  [icon]="workshop().thumbnail"
                  [large]="true"
                  aria-hidden="true"
                  style="--devicon-size: 26px"
                />
              </div>
            } @else {
              <img
                class="workshop-card__image"
                [ngSrc]="workshop().thumbnail | optimizeCloudinaryUrl"
                alt=""
                fill
              />
            }
          } @else {
            <mat-icon aria-hidden="true">image</mat-icon>
          }
        </div>
        <h2 class="workshop-card__title">{{ workshop().name }}</h2>
        <p class="workshop-card__level">Level {{ level() }}</p>
        <span class="workshop-card__count"
          >{{ workshop().workshopDocuments.length }}
          <span class="workshop-card__unit">{{
            workshop().workshopDocuments.length === 1 ? 'page' : 'pages'
          }}</span></span
        >
      </a>
      <div class="workshop-card__actions">
        <a
          matIconButton
          class="workshop-card__edit"
          [routerLink]="['../edit-workshop', workshop()._id]"
          [attr.aria-label]="'Edit ' + workshop().name"
          [title]="'Edit ' + workshop().name"
          ><mat-icon>edit</mat-icon></a
        >
        <ng-content />
      </div>
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        flex: 1;
      }
      .workshop-card,
      .workshop-card__actions {
        display: flex;
        align-items: center;
      }
      .workshop-card__link {
        flex: 1;
        min-width: 0;
        display: grid;
        align-items: center;
        grid-template-columns: minmax(0, 1fr) 108px 90px;
        gap: 14px;
        color: var(--ngx-color-text);
        text-decoration: none;
        padding: 14px 4px;
        min-height: 58px;
      }
      .workshop-card__recent {
        color: var(--ngx-color-secondary);
      }
      @media (min-width: 1101px) {
        .workshop-card .workshop-card__artwork {
          display: none;
        }
        .workshop-card__unit {
          position: absolute;
          clip-path: inset(50%);
        }
        .workshop-card__count {
          padding-inline-start: 16px;
        }
        .workshop-card__actions {
          gap: 20px;
        }
      }
      .workshop-card__artwork {
        position: relative;
        width: 30px;
        height: 30px;
        display: grid;
        place-items: center;
      }
      img {
        object-fit: contain;
      }
      .workshop-card__title {
        margin: 0;
        font: 600 1rem/1.4 var(--ngx-font-body);
        overflow-wrap: anywhere;
      }
      .workshop-card__level,
      .workshop-card__count {
        margin: 0;
        color: var(--ngx-color-muted);
        font: 500 0.85rem var(--ngx-font-body);
      }
      .workshop-card__level {
        background: var(--ngx-color-surface-low);
        padding: 6px 10px;
        border-radius: 6px;
        justify-self: start;
      }
      .workshop-card__link:is(:focus-visible, :hover) {
        text-decoration: underline;
        color: var(--ngx-color-primary);
      }
      .workshop-card__actions {
        opacity: 1;
        color: var(--ngx-color-muted);
      }
      @media (max-width: 1100px) {
        .workshop-card__link {
          grid-template-columns: 32px auto 1fr;
          gap: 6px 10px;
        }
        .workshop-card__title {
          grid-column: 2/-1;
        }
        .workshop-card__level {
          grid-column: 2;
          padding: 2px 4px;
        }
      }
      @media (max-width: 620px) {
        .workshop-card {
          display: block;
        }
        .workshop-card__actions {
          justify-content: end;
        }
        .workshop-card__link {
          padding-bottom: 2px;
        }
      }
    `,
  ],
})
export class WorkshopCardComponent {
  readonly workshop = input.required<WorkshopDto>();
  readonly level = computed(() => this.workshop().level ?? 1);

  readonly recent = input(false);
}
