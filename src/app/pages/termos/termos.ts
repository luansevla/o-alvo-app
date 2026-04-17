import { Component } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-termos',
  imports: [MaterialModule, MatExpansionModule],
  templateUrl: './termos.html',
  styleUrl: './termos.scss',
})
export class Termos {}
