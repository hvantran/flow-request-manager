import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Theme {
  name: string;
  displayName: string;
  className: string;
  isDefault?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'selected-theme';
  
  private readonly themes: Theme[] = [
    {
      name: 'light',
      displayName: 'Light Theme',
      className: 'light-theme',
      isDefault: true
    },
    {
      name: 'dark',
      displayName: 'Dark Theme',
      className: 'dark-theme'
    }
  ];

  private currentThemeSubject = new BehaviorSubject<Theme>(this.getStoredTheme());
  public currentTheme$ = this.currentThemeSubject.asObservable();

  constructor() {
    this.loadTheme();
  }

  private getStoredTheme(): Theme {
    const storedThemeName = localStorage.getItem(this.THEME_KEY);
    const theme = this.themes.find(t => t.name === storedThemeName);
    return theme || this.getDefaultTheme();
  }

  private getDefaultTheme(): Theme {
    return this.themes.find(t => t.isDefault) || this.themes[0];
  }

  private loadTheme(): void {
    const theme = this.getStoredTheme();
    this.applyTheme(theme);
  }

  private applyTheme(theme: Theme): void {
    // Remove all theme classes
    this.themes.forEach(t => {
      document.body.classList.remove(t.className);
    });
    
    // Add current theme class
    document.body.classList.add(theme.className);
    
    // Store theme preference
    localStorage.setItem(this.THEME_KEY, theme.name);
    
    // Update current theme
    this.currentThemeSubject.next(theme);
  }

  public switchTheme(themeName: string): void {
    const theme = this.themes.find(t => t.name === themeName);
    if (theme) {
      this.applyTheme(theme);
    }
  }

  public toggleTheme(): void {
    const currentTheme = this.currentThemeSubject.value;
    const nextTheme = currentTheme.name === 'light' ? 'dark' : 'light';
    this.switchTheme(nextTheme);
  }

  public getAvailableThemes(): Theme[] {
    return [...this.themes];
  }

  public getCurrentTheme(): Theme {
    return this.currentThemeSubject.value;
  }

  public isDarkTheme(): boolean {
    return this.getCurrentTheme().name === 'dark';
  }
}
