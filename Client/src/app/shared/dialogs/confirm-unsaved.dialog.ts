import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmUnsavedDialogData {
  title?: string;
  message?: string;
}

export enum ConfirmUnsavedResult {
  Save = 'save',
  Discard = 'discard',
  Cancel = 'cancel'
}

@Component({
  selector: 'app-confirm-unsaved-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.title || 'Unsaved Changes' }}</h2>
    <mat-dialog-content>
      <p>{{ data.message || 'You have unsaved changes. What would you like to do?' }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Stay Editing</button>
      <button mat-raised-button color="accent" (click)="onDiscard()">Discard Changes</button>
      <button mat-raised-button color="primary" (click)="onSave()">Save Changes</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-actions {
      padding: 16px 0 0 0;
      gap: 8px;
    }
    p {
      margin: 0;
      color: rgba(0, 0, 0, 0.87);
    }
  `]
})
export class ConfirmUnsavedDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmUnsavedDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmUnsavedDialogData
  ) { }

  onSave() {
    this.dialogRef.close(ConfirmUnsavedResult.Save);
  }

  onDiscard() {
    this.dialogRef.close(ConfirmUnsavedResult.Discard);
  }

  onCancel() {
    this.dialogRef.close(ConfirmUnsavedResult.Cancel);
  }
}
