import { Component, OnInit } from '@angular/core';
import { Role } from '../models/role.model';
import { FeaturesService } from '../services/features.service';

@Component({
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent implements OnInit {

  displayedColumns: string[] = ['roleId', 'roleName', 'createdDate'];
  roles: Role[] = [];
  isLoading = true;

  constructor(private featuresService: FeaturesService) { }

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.featuresService.getRoles().subscribe({
      next: (data) =>{
        console.log(data);
        this.roles = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading roles:', err);
        this.isLoading = false;
      }
    });
  }
}