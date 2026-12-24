import { authoringActions } from '../../components/authoring-actions';
import { sectionPage } from './section-page';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { startWith, switchMap } from 'rxjs';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import type { EntryAssessmentOption } from '../../api/assessment-tests-api.service';
import { MatInputModule } from '@angular/material/input';
import { IsDeviconPipe, MenuDeviconComponent } from '../../components/devicon.component';
import { DocumentImagePickerButtonComponent } from '../../components/document-image-picker/document-image-picker-button.component';

type SectionForm = {
  entryAssessmentId: FormControl<string>;
  sectionTitle: FormControl<string>;
  sectionDescription: FormControl<string>;
  menuSvgPath: FormControl<string>;
  headerSvgPath: FormControl<string>;
};

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  selector: 'ngx-section-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgxButton,
    DocumentImagePickerButtonComponent,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MenuDeviconComponent,
    IsDeviconPipe,
  ],
  template: `
    <main>
      <button
        class="back"
        mat-button
        type="button"
        (click)="returnToSections.emit()"
        [disabled]="saving()"
      >
        <mat-icon>arrow_back</mat-icon>Back to sections
      </button>
      <header>
        <h1>{{ editing() ? 'Edit section' : 'New section' }}</h1>
      </header>
      @if (loadingSection()) {
        <p role="status">Loading section…</p>
      }
      <form
        class="section-form__body"
        [formGroup]="form()"
        (ngSubmit)="create.emit()"
        [attr.aria-busy]="saving()"
      >
        @let locked = saving() || created() || (editing() && !sectionLoaded());
        <fieldset
          class="surface section-form__fields"
          [disabled]="locked"
          aria-labelledby="section-details"
        >
          <h2 id="section-details">Section details</h2>
          <div>
            <label for="sectionTitle">Section name <span aria-hidden="true">*</span></label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <input
                id="sectionTitle"
                matInput
                formControlName="sectionTitle"
                maxlength="120"
                required
              />
              <mat-error>Enter a section name of 1–120 characters.</mat-error>
            </mat-form-field>
          </div>
          <div>
            <label for="sectionDescription">Section description</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <textarea
                id="sectionDescription"
                matInput
                formControlName="sectionDescription"
                rows="4"
              ></textarea>
            </mat-form-field>
          </div>
          <div>
            <label for="entryAssessment">Entry assessment <span aria-hidden="true">*</span></label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <select matNativeControl id="entryAssessment" formControlName="entryAssessmentId" required>
                <option value="" disabled>Choose an entry assessment</option>
                @for (entry of entries(); track entry._id) {
                  <option [value]="entry._id">{{ entry.name }}</option>
                }
              </select>
              <mat-error>Choose an available entry assessment.</mat-error>
            </mat-form-field>
            @if (loadingEntries()) {
              <p role="status">Loading entry assessments…</p>
            } @else if (entriesFailed()) {
              <p role="alert">Could not load entry assessments.</p>
              <button mat-button type="button" (click)="retryEntries.emit()">Retry</button>
            } @else if (!entries().length) {
              <p role="status">No entry assessments available.
                In <a href="/assessment-tests" target="_blank" rel="noopener">Assessment Tests</a>,
                mark a Level 1 test as an entry assessment for {{ editing() ? 'this subject' : 'a new subject' }}.
              </p>
              <button mat-button type="button" (click)="retryEntries.emit()">Refresh assessments</button>
            } @else {
              @if (preview()?.entryAssessmentId && form().controls.entryAssessmentId.hasError('unavailable')) {
                <p role="alert">The linked test is unavailable. Choose another entry assessment.</p>
              } @else {
                <p>Learners must complete this test before starting Level 1.</p>
              }
            }
          </div>
          <div class="artwork">
            <h2>Artwork</h2>
            <p>
              Choose an asset or enter an image URL or Devicon class. Leave blank for
              default artwork.
            </p>
          </div>
          @for (slot of artwork; track slot.field) {
            <div>
              <label [for]="slot.field">{{ slot.label }} image or Devicon</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput [id]="slot.field" [formControlName]="slot.field" />
                <ngx-document-image-picker-button
                  matSuffix
                  [label]="'Choose ' + slot.name + ' image'"
                  [disabled]="locked"
                  (imageSelected)="imageSelected.emit({ field: slot.field, url: $event })"
                />
              </mat-form-field>
            </div>
          }
        </fieldset>
        <div class="review">
          <section class="surface preview" aria-labelledby="preview-heading">
            <h2 id="preview-heading">Live preview</h2>
            @for (slot of artwork; track slot.field) {
              <h3>{{ slot.preview }}</h3>
              <div [class]="slot.name">
                @let path = preview()?.[slot.field]?.trim();
                @if (path) {
                  @if (path | isDevicon) {
                    <ngx-menu-devicon
                      [class]="'section-form__' + slot.name + '-icon-preview'"
                      role="img"
                      [attr.aria-label]="'Section ' + slot.name + ' image preview'"
                      [icon]="path"
                      [large]="true"
                    />
                  } @else {
                    <img
                      class="section-form__image-preview"
                      [class]="'section-form__' + slot.name + '-image-preview'"
                      [src]="path"
                      [alt]="'Section ' + slot.name + ' image preview'"
                    />
                  }
                } @else {
                  <mat-icon>image</mat-icon>
                }
                <strong>{{ preview()?.sectionTitle?.trim() || 'Section name' }}</strong>
                @if (slot.name === 'header') {
                  <p>
                    {{ preview()?.sectionDescription?.trim() || 'Section description' }}
                  </p>
                }
              </div>
            }
          </section>
          @if (error()) {
            <p class="section-form__error" role="alert">{{ error() }}</p>
            @if (editing() && !sectionLoaded() && !loadingSection()) {
              <button
                mat-flat-button
                ngxButton
                surface="outline"
                type="button"
                (click)="retrySection.emit()"
              >
                Retry loading section
              </button>
            }
          }
          <div class="section-form__form-actions">
            <button
              mat-flat-button
              ngxButton
              type="submit"
              [disabled]="form().invalid || locked || loadingEntries() || entriesFailed()"
            >
              {{
                editing()
                  ? saving()
                    ? 'Saving…'
                    : 'Save changes'
                  : saving()
                    ? 'Creating…'
                    : 'Create section'
              }}
            </button>
            <button
              mat-flat-button
              ngxButton
              surface="outline"
              type="button"
              (click)="returnToSections.emit()"
              [disabled]="saving()"
            >
              {{ created() ? 'Back to sections' : 'Cancel' }}
            </button>
          </div>
        </div>
      </form>
    </main>
  `,
  styles: [
    authoringActions,
    sectionPage,
    `
      main {
        max-width: 1216px;
      }
      .section-form__body {
        display: grid;
        align-items: start;
        grid-template-columns: minmax(0, 1.84fr) minmax(0, 1fr);
        gap: 28px;
      }
      .section-form__fields {
        --inset: clamp(18px, 2.5vw, 32px);
        padding: var(--inset);
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 28px;
      }
      h2 {
        font: 600 1.3125rem/1.3 var(--ngx-font-body);
        margin: 0;
      }
      label {
        display: block;
        font-weight: 600;
        margin-bottom: 10px;
      }
      mat-form-field {
        width: 100%;
        min-width: 0;
        --mat-form-field-container-height: 54px;
        --mat-form-field-container-vertical-padding: 15px;
      }
      .artwork {
        border-top: 1px solid var(--ngx-color-border);
        margin-inline: calc(-1 * var(--inset));
        padding: var(--inset) var(--inset) 0;
      }
      p {
        margin: 0;
        line-height: 1.5;
        color: var(--ngx-color-muted);
      }
      mat-form-field + p { margin-top: 8px; }
      .artwork p {
        margin-top: 8px;
      }
      .section-form__error {
        color: var(--ngx-color-error);
      }
      .review,
      .section-form__form-actions {
        display: grid;
        gap: 20px;
        overflow-wrap: anywhere;
      }
      .preview {
        padding: clamp(18px, 2vw, 24px);
      }
      h3 {
        margin: 32px 0 12px;
        font: 500 0.8125rem/1.4 var(--ngx-font-mono);
        text-transform: uppercase;
      }
      .menu,
      .header {
        --devicon-size: 28px;
        display: grid;
        grid-template-columns: var(--devicon-size) minmax(0, 1fr);
        align-items: center;
        gap: 16px;
        padding: 16px;
        background: var(--ngx-color-surface-low);
        border-radius: var(--ngx-radius, 8px);
      }
      .header {
        --devicon-size: 38px;
        padding: 24px 20px;
        background: var(--ngx-color-surface-high);
      }
      .header strong {
        font: 400 1.45rem/1.3 var(--ngx-font-heading);
      }
      .header p {
        grid-column: 1/-1;
      }
      img,
      ngx-menu-devicon {
        width: var(--devicon-size);
        height: var(--devicon-size);
        object-fit: contain;
      }
      @media (max-width: 850px) {
        .section-form__body {
          grid-template-columns: minmax(0, 1fr);
          gap: 20px;
        }
        .section-form__fields {
          gap: 22px;
        }
      }
    `,
  ],
})
export class SectionFormComponent {
  readonly entries = input.required<readonly EntryAssessmentOption[]>();
  readonly loadingEntries = input(false);
  readonly entriesFailed = input(false);
  readonly retryEntries = output<void>();
  readonly editing = input(false);
  readonly saving = input(false);
  readonly error = input('');
  readonly loadingSection = input(false);
  readonly sectionLoaded = input(false);
  readonly created = input(false);
  readonly form = input.required<FormGroup<SectionForm>>();
  readonly artwork = [
    { field: 'menuSvgPath', name: 'menu', label: 'Menu', preview: 'Menu' },
    { field: 'headerSvgPath', name: 'header', label: 'Header', preview: 'Section header' },
  ] as const;
  readonly preview = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) => form.valueChanges.pipe(startWith(form.getRawValue())))
    )
  );
  readonly create = output<void>();
  readonly retrySection = output<void>();
  readonly returnToSections = output<void>();
  readonly imageSelected = output<{
    field: 'menuSvgPath' | 'headerSvgPath';
    url: string;
  }>();
}
