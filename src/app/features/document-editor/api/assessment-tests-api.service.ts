import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AssessmentTestDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { environment } from '../../../../environments/environment';

export type EntryAssessmentOption = Pick<AssessmentTestDto, '_id' | 'name'> & {
  subject: string;
  forNewSubject: boolean;
};

@Injectable({ providedIn: 'root' })
export class AssessmentTestsApiService {
  private readonly http = inject(HttpClient);
  entryOptions() {
    return this.http.get<EntryAssessmentOption[]>(
      `${environment.assessmentTestsApiBaseUrl}/entry-options`,
      { withCredentials: true }
    );
  }

  getTest(id: string) {
    return this.http.get<AssessmentTestDto>(
      `${environment.assessmentTestsApiBaseUrl}/${encodeURIComponent(id)}`,
      { withCredentials: true }
    );
  }
  listTests() {
    return this.http.get<AssessmentTestDto[]>(
      environment.assessmentTestsApiBaseUrl,
      { withCredentials: true }
    );
  }
}
