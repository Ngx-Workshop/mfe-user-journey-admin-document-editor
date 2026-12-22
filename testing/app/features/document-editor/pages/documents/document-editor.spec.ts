import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { firstValueFrom, timeout } from 'rxjs';
import { NgxEditorJs2Service } from '@tmdjr/ngx-editor-js2';
import { DocumentEditorComponent } from '../../../../../../src/app/features/document-editor/pages/documents/document-editor.component';

describe('Ngx editor integration', () => {
  it('inserts a registered block in place of the empty starter and emits real serialized content', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideNoopAnimations(),
      ],
    });
    const fixture = TestBed.createComponent(DocumentEditorComponent);
    fixture.componentRef.setInput('blocks', []);
    fixture.detectChanges();
    const service = TestBed.inject(NgxEditorJs2Service);
    const header = fixture.componentInstance
      .options()
      .find((block) => block.name === 'Header')!;
    await new Promise((resolve) => setTimeout(resolve, 35));
    await fixture.whenStable();
    const pending = jasmine.createSpy('pending');
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.editing.subscribe(pending);
    fixture.componentInstance.blocksChanged.subscribe(changed);
    fixture.componentInstance.insert(header);
    await fixture.whenStable();
    const blocks = await firstValueFrom(
      service.editorJsService.getBlocks$().pipe(timeout(1000))
    );
    expect(blocks.length).toBe(1);
    expect(blocks[0].componentInstanceName).toBe(
      'HeaderBlockComponent'
    );
    expect(blocks[0].sortIndex).toBe(0);
    expect(pending).toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 550));
    expect(changed).toHaveBeenCalledWith(blocks);
  });
});
