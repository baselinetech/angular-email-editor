import { Component } from '@angular/core';

import { ExampleComponent } from './example/example.component';

@Component({
  selector: 'app-root',
  template: '<app-example></app-example>',
  imports: [ExampleComponent],
})
export class AppComponent {}
