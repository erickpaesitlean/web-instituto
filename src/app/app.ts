import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './home/components/header-master/header.component';
import { SideBarComponent } from './home/components/side-bar/side-bar.component';
import { FooterMasterComponent } from './home/components/footer-master/footer-master.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, SideBarComponent, FooterMasterComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('web-instituto');
}
