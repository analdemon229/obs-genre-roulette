import {Component} from '@angular/core';
import {WheelRoulette} from '../roulette/roulette';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WheelRoulette],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App { }
