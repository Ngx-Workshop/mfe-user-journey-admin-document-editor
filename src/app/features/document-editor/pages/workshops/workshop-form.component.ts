import { authoringActions } from '../../components/authoring-actions';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import type { SectionDto } from '@tmdjr/document-contracts';
import { RouterModule } from '@angular/router';
import { IsDeviconPipe, MenuDeviconComponent } from '../../components/devicon.component';
import { DocumentImagePickerButtonComponent } from '../../components/document-image-picker/document-image-picker-button.component';

type WorkshopForm = {
  name: FormControl<string>;
  level: FormControl<number>;
  summary: FormControl<string>;
  thumbnail: FormControl<string>;
};

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  selector: 'ngx-workshop-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgxButton,
    RouterModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    DocumentImagePickerButtonComponent,
    MenuDeviconComponent,
    IsDeviconPipe,
  ],
  template: `
    <main class="workshop-form">
      <nav>
        <button
          mat-button
          type="button"
          (click)="returnToWorkshops.emit()"
          [disabled]="saving()"
        >
          <mat-icon>arrow_back</mat-icon>Workshops</button
        ><mat-icon>chevron_right</mat-icon>{{ section() }}
      </nav>
      <h1>{{ editing() ? 'Edit Workshop' : 'New workshop' }}</h1>
      @if (loadingWorkshop()) {
        <p role="status">Loading workshop details…</p>
      }
      <form
        class="workshop-form__body"
        [formGroup]="form()"
        (ngSubmit)="save.emit()"
        [attr.aria-busy]="saving()"
      >
        @let locked = saving() || saved() || !workshopLoaded();
        <div class="workshop-form__fields">
          <fieldset class="workshop-form__details" [disabled]="locked">
            <div class="workshop-form__classification">
              <mat-form-field appearance="outline">
                <mat-label>Section</mat-label>
                <select
                  matNativeControl
                  #destination
                  [disabled]="editing()"
                  (change)="sectionChange.emit(destination.value)"
                >
                  @for (item of sections(); track item._id) {
                    <option [value]="item._id" [selected]="item._id === sectionId()">
                      {{ item.sectionTitle }}
                    </option>
                  }
                </select>
              </mat-form-field>
              <mat-form-field class="workshop-form__field" appearance="outline">
                <mat-label>Difficulty level</mat-label>
                <input
                  matInput
                  type="number"
                  formControlName="level"
                  required
                  min="1"
                  max="20"
                  step="1"
                />
                <mat-error>Enter a whole-number level from 1 to 20.</mat-error>
              </mat-form-field>
            </div>
            <mat-form-field class="workshop-form__field" appearance="outline">
              <mat-label>Workshop name</mat-label>
              <input matInput formControlName="name" />
              <mat-error>Enter a workshop name.</mat-error>
            </mat-form-field>
            <mat-form-field class="workshop-form__field" appearance="outline">
              <mat-label>Summary</mat-label>
              <textarea matInput formControlName="summary" rows="4"></textarea>
              <mat-error>Enter a workshop summary.</mat-error>
            </mat-form-field>
            @if (!editing()) {
              <h2>First lesson</h2>
              <p>We’ll open this page in the editor when you create the workshop.</p>
              <mat-form-field appearance="outline">
                <mat-label>Page title</mat-label>
                <input matInput [formControl]="firstTitle()" required />
                <mat-error>Enter a title for the first lesson.</mat-error>
              </mat-form-field>
            }
          </fieldset>
          <div>
            <fieldset class="workshop-form__art" [disabled]="locked">
              <h2>Thumbnail</h2>
              <div class="workshop-form__preview">
                @if (form().controls.thumbnail.value) {
                  @if (form().controls.thumbnail.value | isDevicon) {
                    <ngx-menu-devicon
                      class="workshop-form__icon-preview"
                      role="img"
                      aria-label="Workshop thumbnail preview"
                      [icon]="form().controls.thumbnail.value"
                      [large]="true"
                    />
                  } @else {
                    <img
                      class="workshop-form__image-preview"
                      [src]="form().controls.thumbnail.value"
                      alt="Workshop thumbnail preview"
                    />
                  }
                } @else {
                  <mat-icon>image</mat-icon>
                }
              </div>
              <ngx-document-image-picker-button
                [expanded]="true"
                label="Choose thumbnail image"
                [disabled]="saving() || saved() || !workshopLoaded()"
                (imageSelected)="imageSelected.emit($event)"
              />
              <mat-form-field class="workshop-form__field" appearance="outline">
                <mat-label>Thumbnail image or Devicon</mat-label>
                <input matInput formControlName="thumbnail" />
                <mat-hint
                  >Enter an image URL or Devicon classes, e.g. devicon-angular-plain colored, or
                  choose an image.</mat-hint
                >
                <mat-error>Enter an image URL or Devicon classes.</mat-error>
              </mat-form-field>
            </fieldset>
            <div class="workshop-form__form-actions">
              <button
                mat-flat-button
                ngxButton
                type="submit"
                [disabled]="
                  form().invalid ||
                  (!editing() && firstTitle().invalid) ||
                  saving() ||
                  saved() ||
                  !workshopLoaded()
                "
              >
                {{
                  saving()
                    ? editing()
                      ? 'Saving…'
                      : 'Creating…'
                    : editing()
                      ? 'Save changes'
                      : 'Create & open editor'
                }}
              </button>
              <button
                mat-flat-button
                ngxButton
                surface="outline"
                type="button"
                (click)="returnToWorkshops.emit()"
                [disabled]="saving()"
              >
                {{ saved() ? 'Back to Workshops' : 'Cancel' }}
              </button>
            </div>
          </div>
        </div>
        @if (error()) {
          <p class="workshop-form__error" role="alert">{{ error() }}</p>
          @if (retryTitle()) {
            <button mat-button type="button" (click)="rename.emit()" [disabled]="saving()">
              Retry page title
            </button>
          }
          @if (!workshopLoaded() && !loadingWorkshop()) {
            <button
              mat-flat-button
              ngxButton
              surface="outline"
              type="button"
              (click)="retryWorkshop.emit()"
            >
              Retry loading workshop details
            </button>
          }
        }
      </form>
    </main>
  `,
  styles: [
    authoringActions,
    `
      :host {
        display: block;
        min-width: 0;
        color: var(--ngx-color-text);
        background: var(--ngx-color-canvas);
      }

      .workshop-form {
        max-width: 1216px;
        margin: auto;
        padding: 0 clamp(14px, 3vw, 44px) 40px;
        font-family: var(--ngx-font-body);
      }
      h1 {
        font: 400 clamp(2rem, 4vw, 3rem) var(--ngx-font-heading);
        margin: 24px 0;
      }
      h2 {
        font: 600 1.2rem var(--ngx-font-body);
        margin: 0;
      }
      p {
        margin: 0;
        color: var(--ngx-color-muted);
      }
      nav {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 72px;
        border-bottom: 1px solid var(--ngx-color-border);
        color: var(--ngx-color-muted);
      }
      .workshop-form__classification {
        display: grid;
        gap: 18px;
        grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
      }
      .workshop-form__details h2 {
        border-top: 1px solid var(--ngx-color-border);
        padding-top: 28px;
      }
      mat-form-field {
        min-width: 0;
      }
      @media (max-width: 560px) {
        .workshop-form__classification {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      .workshop-form__fields {
        display: grid;
        grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
        gap: 24px;
        border: none;
        min-width: 0;
        margin: 0;
        padding: 0;
        align-items: start;
      }
      .workshop-form__details,
      .workshop-form__art {
        min-width: 0;
        margin: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 18px;
        background: var(--ngx-color-surface);
        border: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
        border-radius: var(--ngx-radius, 12px);
        padding: clamp(18px, 2.5vw, 36px);
      }
      .workshop-form__art {
        padding: 24px 24px 56px;
      }
      .workshop-form__preview {
        display: grid;
        place-items: center;
        background: var(--ngx-color-tint, var(--ngx-color-surface-low));
        border-radius: var(--ngx-radius, 10px);
        height: 195px;
      }
      .workshop-form__image-preview {
        max-width: 90%;
        max-height: 175px;
      }
      .workshop-form__icon-preview {
        --devicon-size: 108px;
      }
      .workshop-form__form-actions {
        display: flex;
        gap: 14px;
        flex-direction: column;
        margin-top: 22px;
      }
      .workshop-form__error {
        color: var(--ngx-color-error);
        margin: 16px 0;
      }
      @media (max-width: 810px) {
        .workshop-form__fields {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class WorkshopFormComponent {
  readonly sections = input<SectionDto[]>([]);
  readonly sectionId = input('');
  readonly sectionChange = output<string>();
  readonly section = input('');
  readonly firstTitle = input.required<FormControl<string>>();
  readonly retryTitle = input(false);
  readonly rename = output<void>();
  readonly editing = input(false);
  readonly saving = input(false);
  readonly error = input('');
  readonly loadingWorkshop = input(false);
  readonly workshopLoaded = input(false);
  readonly saved = input(false);
  readonly form = input.required<FormGroup<WorkshopForm>>();
  readonly save = output<void>();
  readonly retryWorkshop = output<void>();
  readonly returnToWorkshops = output<void>();
  readonly imageSelected = output<string>();
}
