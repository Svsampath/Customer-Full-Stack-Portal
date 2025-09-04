import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
//import { CustomerFinanceComponent } from './customer-finance/customer-finance.component'; // ✅ Import the new component

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
// ✅ Route for finance tab
];
