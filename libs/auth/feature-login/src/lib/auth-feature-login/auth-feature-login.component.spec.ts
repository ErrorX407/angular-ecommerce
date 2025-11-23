import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthFeatureLoginComponent } from './auth-feature-login.component';

describe('AuthFeatureLoginComponent', () => {
  let component: AuthFeatureLoginComponent;
  let fixture: ComponentFixture<AuthFeatureLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthFeatureLoginComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthFeatureLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
