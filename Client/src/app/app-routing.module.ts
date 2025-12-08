import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { AitestComponent } from './aitest/aitest.component';
import { LoginComponent } from './features/login/login.component';

const routes: Routes = [
  {path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'aitest', component:AitestComponent},
  { path: 'feature', 
    loadChildren:()=> import('./features/features.module').then(f=>f.FeaturesModule)
  },

  //registration lazy loaded module
  // { path:'register', 
  //   loadChildren: () => import('./features/Registration/registration.module').then(m => m.RegistrationModule) }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
