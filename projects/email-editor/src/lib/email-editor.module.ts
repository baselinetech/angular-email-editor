import { NgModule } from '@angular/core';
import { EmailEditorComponent } from './email-editor.component';

// Kept so apps can import either the standalone component or this module.
@NgModule({
  imports: [EmailEditorComponent],
  exports: [EmailEditorComponent],
})
export class EmailEditorModule {}
