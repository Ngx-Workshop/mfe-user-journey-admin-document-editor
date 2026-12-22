import { PageListComponent } from '../../components/workshops-sidepanel/page-list-controls/page-list.component';
import { WorkshopDto } from '@tmdjr/document-contracts';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AssessmentTestPreviewComponent } from './assessment-test-preview.component';
import { CodingLabPreviewComponent } from './coding-lab-preview.component';
import { ChangeDetectionStrategy } from '@angular/core';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { Component, inject, input, output, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';

import { HandsOnLabMongo } from '@tmdjr/coding-labs-contracts';
import { AssessmentTestDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { WorkshopPageKind } from '../../models/workshop-journey';
import { AssessmentTestPickerComponent } from './assessment-test-gallery/assessment-test-picker.component';
import { CodingLabPickerComponent } from './coding-lab-gallery/coding-lab-picker.component';

export type PageForm = FormGroup<{
  name: FormControl<string>;
  resourceId: FormControl<string>;
  pageType: FormControl<WorkshopPageKind>;
}>;

@Component({
  host: { class: 'ngx-design-system ngx-document-design' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ngx-page-form',
  imports: [
    NgxButton,
    MatSelectModule,
    RouterLink,
    PageListComponent,
    AssessmentTestPreviewComponent,
    CodingLabPreviewComponent,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatRadioModule,
    CodingLabPickerComponent,
    AssessmentTestPickerComponent,
  ],
  template: `
    <header>
      <a [relativeTo]="route.parent?.parent ?? null" routerLink="workshop-list" mat-button
        ><mat-icon>arrow_back</mat-icon>Workshops</a
      >
      <span>{{ section() }} &nbsp; / &nbsp; {{ workshop()?.name }}</span>
      <button mat-button type="button" (click)="back.emit()" [disabled]="saving()">
        <mat-icon>close</mat-icon>Cancel
      </button>
    </header>
    <main class="page-form">
      @if (workshop(); as current) {
        <ngx-page-list
          [title]="current.name"
          [level]="current.level"
          [section]="section()"
          [locked]="true"
          [documents]="current.workshopDocuments"
          [workshopDocumentId]="activeId()"
        />
      }
      <section class="page-form__panel" aria-label="Page settings">
        <h1>{{ editing() ? 'Page settings' : 'Add a page' }}</h1>
        @if (loading()) {
          <p role="status">Loading page details...</p>
        }
        @if (error()) {
          <p class="page-form__error" role="alert">{{ error() }}</p>
          @if (canRetryPosition()) {
            <button
              mat-button
              type="button"
              (click)="retryPosition.emit()"
              [disabled]="saving()"
            >
              Retry move
            </button>
          }
          @if (!loaded() && !loading()) {
            <button
              mat-flat-button
              ngxButton
              surface="outline"
              type="button"
              (click)="retry.emit()"
            >
              Retry loading
            </button>
          }
        }
        @if (loaded()) {
          <form [formGroup]="form()" (ngSubmit)="save.emit()" [attr.aria-busy]="saving()">
            @if (!editing()) {
              <mat-radio-group
                class="page-form__types"
                formControlName="pageType"
                aria-label="Page type"
              >
                <mat-radio-button value="PAGE">Lesson</mat-radio-button>
                <mat-radio-button value="CODING_LAB">Coding lab</mat-radio-button>
                <mat-radio-button value="ASSESSMENT_TEST">Assessment</mat-radio-button>
              </mat-radio-group>
            }
            <div class="page-form__metadata">
              <mat-form-field appearance="outline">
                <mat-label>Page title</mat-label
                ><input matInput formControlName="name" autocomplete="off" />
                <mat-error>Enter a page name.</mat-error>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Insert after</mat-label>
                <mat-select [formControl]="position()" panelClass="ngx-select-panel">
                  <mat-option [value]="0">At the beginning</mat-option>
                  @for (item of positions(); track item._id; let i = $index) {
                    <mat-option [value]="i + 1">{{ i + 1 }} · {{ item.name }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            @if (editing() && form().controls.pageType.value !== 'PAGE') {
              <button
                mat-button
                type="button"
                [disabled]="saving() || saved()"
                (click)="changeLink.set(!changeLink())"
                [attr.aria-expanded]="changeLink()"
              >
                <mat-icon>link</mat-icon>Change link
              </button>
            }
            @if (!editing() || changeLink()) {
              @if (form().controls.pageType.value === 'CODING_LAB') {
                <ngx-coding-lab-picker
                  [selectedId]="form().controls.resourceId.value"
                  [selectedLab]="selectedCodingLab()"
                  [disabled]="saving() || saved()"
                  (selected)="codingLabSelected.emit($event)"
                />
                @if (selectedCodingLab(); as lab) {
                  <details #labPreview (toggle)="showLab.set(labPreview.open)">
                    <summary>Preview selected coding lab</summary>
                    @if (showLab()) {
                      <ngx-coding-lab-preview [pageName]="lab.title" [resourceId]="lab._id" />
                    }
                  </details>
                }
              } @else if (form().controls.pageType.value === 'ASSESSMENT_TEST') {
                <ngx-assessment-test-picker
                  [selectedId]="form().controls.resourceId.value"
                  [selectedTest]="selectedAssessmentTest()"
                  [disabled]="saving() || saved()"
                  (selected)="assessmentTestSelected.emit($event)"
                />
                @if (selectedAssessmentTest(); as test) {
                  <details #testPreview (toggle)="showTest.set(testPreview.open)">
                    <summary>Preview selected assessment</summary>
                    @if (showTest()) {
                      <ngx-assessment-test-preview
                        [pageName]="test.name"
                        [resourceId]="test._id"
                      />
                    }
                  </details>
                }
              } @else {
                <p class="page-form__note">
                  Start with a blank lesson. Add text, code, diagrams or a quick check in the
                  editor.
                </p>
              }
            }
            <div class="page-form__actions">
              <button
                mat-flat-button
                ngxButton
                surface="outline"
                type="button"
                [disabled]="saving()"
                (click)="back.emit()"
              >
                {{ saved() ? 'Return to Workshop' : 'Cancel' }}
              </button>
              <button
                mat-flat-button
                ngxButton
                type="submit"
                [disabled]="form().invalid || saving() || saved()"
              >
                {{
                  saving()
                    ? 'Saving...'
                    : editing()
                      ? 'Save changes'
                      : form().controls.pageType.value === 'PAGE'
                        ? 'Add lesson'
                        : form().controls.pageType.value === 'CODING_LAB'
                          ? 'Add coding lab'
                          : 'Add assessment'
                }}
              </button>
            </div>
          </form>
        }
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        color: var(--ngx-color-text);
        background: var(--ngx-color-canvas);
      }

      :host {
        font-family: var(--ngx-font-body);
        min-height: 80dvh;
      }
      header,
      .page-form {
        margin: auto;
        max-width: 1440px;
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 18px clamp(14px, 3vw, 40px);
      }
      header {
        border-bottom: 1px solid var(--ngx-color-border);
        flex-wrap: wrap;
      }
      header span {
        overflow-wrap: anywhere;
        flex: 1;
      }
      .page-form {
        display: grid;
        grid-template-columns: clamp(260px, 23vw, 326px) minmax(0, 1fr);
        align-items: start;
      }
      .page-form__panel {
        border: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
        background: var(--ngx-color-surface);
        border-radius: var(--ngx-radius, 14px);
        padding: clamp(18px, 3vw, 44px);
        grid-column: -2;
        min-width: 0;
      }
      h1 {
        font: 400 2.5rem var(--ngx-font-heading);
        margin: 0 0 28px;
      }
      form {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 26px;
      }
      .page-form__types,
      .page-form__note,
      details {
        background: var(--ngx-color-surface-low);
        border-radius: var(--ngx-radius, 10px);
        padding: 8px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .page-form__note,
      details {
        padding: 22px;
        display: block;
      }
      summary {
        cursor: pointer;
        color: var(--ngx-color-primary);
      }
      mat-radio-button {
        flex: 1;
        padding: 4px;
        min-width: max-content;
      }
      mat-radio-button.mat-mdc-radio-checked {
        background: var(--ngx-color-surface);
        border-radius: var(--ngx-radius, 8px);
        box-shadow: inset 0 0 0 2px var(--ngx-color-primary);
      }
      .page-form__metadata {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 20px;
      }
      .page-form__actions {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        border-top: 1px solid var(--ngx-color-border);
        padding-top: 24px;
      }
      .page-form__error {
        color: var(--ngx-color-error);
      }
      @media (max-width: 900px) {
        .page-form,
        .page-form__metadata {
          grid-template-columns: minmax(0, 1fr);
        }
        .page-form__panel {
          grid-row: 1;
        }
        header span {
          display: none;
        }
        header {
          justify-content: space-between;
        }
      }
    `,
  ],
})
export class PageFormComponent {
  readonly route = inject(ActivatedRoute);
  readonly section = input('');
  readonly workshop = input<WorkshopDto | null>(null);
  readonly activeId = input('');
  readonly position = input.required<FormControl<number>>();
  readonly positions = computed(
    () =>
      this.workshop()?.workshopDocuments.filter(
        (p) => !this.editing() || p._id !== this.activeId()
      ) ?? []
  );
  readonly canRetryPosition = input(false);
  readonly retryPosition = output<void>();
  readonly changeLink = signal(false);
  readonly showLab = signal(false);
  readonly showTest = signal(false);
  readonly form = input.required<PageForm>();
  readonly editing = input(false);
  readonly loading = input(false);
  readonly loaded = input(false);
  readonly saving = input(false);
  readonly saved = input(false);
  readonly error = input('');
  readonly selectedAssessmentTest = input<AssessmentTestDto | null>(null);
  readonly assessmentTestSelected = output<AssessmentTestDto>();
  readonly selectedCodingLab = input<HandsOnLabMongo | null>(null);
  readonly codingLabSelected = output<HandsOnLabMongo>();
  readonly save = output<void>();
  readonly back = output<void>();
  readonly retry = output<void>();
}
