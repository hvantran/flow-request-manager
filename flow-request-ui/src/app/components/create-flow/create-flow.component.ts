import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatChipInputEvent } from '@angular/material/chips';
import { COMMA, ENTER } from '@angular/cdk/keycodes';

interface FlowStep {
  name: string;
  httpMethod: string;
  url: string;
  headers: any;
  body: string;
  description: string;
}

interface Flow {
  id?: string;
  name: string;
  description: string;
  status: string;
  tags: string[];
  steps: FlowStep[];
  createdAt?: Date;
  updatedAt?: Date;
}

@Component({
  selector: 'app-create-flow',
  templateUrl: './create-flow.component.html',
  styleUrls: ['./create-flow.component.css']
})
export class CreateFlowComponent implements OnInit {
  flowForm: FormGroup;
  basicInfoFormGroup: FormGroup;
  isEditing: boolean = false;
  isLinear: boolean = true;
  flowId: string | null = null;
  isLoading: boolean = false;
  validationErrors: string[] = [];
  expandedStepIndex: number = -1;

  // Tags management
  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  tags: string[] = [];

  // Flow data
  flow: Flow = {
    name: '',
    description: '',
    status: 'DRAFT',
    tags: [],
    steps: []
  };

  // HTTP Methods for dropdown
  httpMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];
  
  // Status options
  statusOptions = [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' }
  ];

  // Authentication types
  authTypes = [
    'None',
    'Basic Auth',
    'Bearer Token',
    'API Key',
    'OAuth 2.0'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.basicInfoFormGroup = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      status: ['DRAFT', Validators.required],
      tags: ['']
    });

    this.flowForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      status: ['DRAFT', Validators.required],
      tags: this.fb.array([]),
      steps: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.flowId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.flowId;

    // Sync basicInfoFormGroup with flowForm
    this.basicInfoFormGroup.valueChanges.subscribe(value => {
      this.flowForm.patchValue(value, { emitEvent: false });
    });

    if (this.isEditing) {
      this.loadFlow();
    } else {
      // Add one default step for new flows
      this.addStep();
    }
  }

  get stepControls(): FormArray {
    return this.flowForm.get('steps') as FormArray;
  }

  get stepsArray(): FormArray {
    return this.flowForm.get('steps') as FormArray;
  }

  get steps(): FormArray {
    return this.stepsArray;
  }

  loadFlow(): void {
    // TODO: Implement API call to load existing flow
    // For now, we'll use mock data
    console.log('Loading flow:', this.flowId);
  }

  createStepFormGroup(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      httpMethod: ['GET', Validators.required],
      url: ['', [Validators.required, Validators.pattern('https?://.+')]],
      headers: this.fb.array([]),
      queryParams: this.fb.array([]),
      body: [''],
      description: [''],
      authType: ['None']
    });
  }

  // Header management methods
  getHeadersArray(stepIndex: number): FormArray {
    return this.stepsArray.at(stepIndex).get('headers') as FormArray;
  }

  addHeader(stepIndex: number): void {
    const headerGroup = this.fb.group({
      key: ['', Validators.required],
      value: ['', Validators.required]
    });
    this.getHeadersArray(stepIndex).push(headerGroup);
  }

  removeHeader(stepIndex: number, headerIndex: number): void {
    this.getHeadersArray(stepIndex).removeAt(headerIndex);
  }

  // Query parameters management methods
  getQueryParamsArray(stepIndex: number): FormArray {
    return this.stepsArray.at(stepIndex).get('queryParams') as FormArray;
  }

  addQueryParam(stepIndex: number): void {
    const paramGroup = this.fb.group({
      key: ['', Validators.required],
      value: ['', Validators.required]
    });
    this.getQueryParamsArray(stepIndex).push(paramGroup);
  }

  removeQueryParam(stepIndex: number, paramIndex: number): void {
    this.getQueryParamsArray(stepIndex).removeAt(paramIndex);
  }

  addStep(): void {
    this.stepsArray.push(this.createStepFormGroup());
  }

  removeStep(index: number): void {
    if (this.stepsArray.length > 1) {
      this.stepsArray.removeAt(index);
    } else {
      this.snackBar.open('At least one step is required', 'OK', { duration: 3000 });
    }
  }

  duplicateStep(index: number): void {
    const stepToDuplicate = this.stepsArray.at(index).value;
    const duplicatedStep = this.createStepFormGroup();
    duplicatedStep.patchValue({
      ...stepToDuplicate,
      name: stepToDuplicate.name + ' (Copy)'
    });
    this.stepsArray.insert(index + 1, duplicatedStep);
  }

  // Tags management methods
  get tagsArray(): FormArray {
    return this.flowForm.get('tags') as FormArray;
  }

  addTag(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.tags.push(value);
      this.tagsArray.push(this.fb.control(value));
    }
    event.chipInput!.clear();
  }

  removeTag(index: number): void {
    if (index >= 0) {
      this.tags.splice(index, 1);
      this.tagsArray.removeAt(index);
    }
  }

  // Data extraction methods for building API responses
  extractDataFromPreviousStep(currentStepIndex: number, dataPath: string): string {
    if (currentStepIndex === 0) {
      return '';
    }
    
    const previousStep = this.stepsArray.at(currentStepIndex - 1);
    const stepName = previousStep.get('name')?.value || `Step ${currentStepIndex}`;
    
    return `{{${stepName}.${dataPath}}}`;
  }

  getAvailableDataSources(currentStepIndex: number): string[] {
    const sources: string[] = [];
    for (let i = 0; i < currentStepIndex; i++) {
      const step = this.stepsArray.at(i);
      const stepName = step.get('name')?.value || `Step ${i + 1}`;
      sources.push(stepName);
    }
    return sources;
  }

  // Stepper validation methods
  isBasicInfoValid(): boolean {
    const nameControl = this.flowForm.get('name');
    const statusControl = this.flowForm.get('status');
    return !!(nameControl?.valid && statusControl?.valid);
  }

  isStepsValid(): boolean {
    return this.stepsArray.length > 0 && this.stepsArray.valid;
  }

  // Form submission
  onSubmit(): void {
    if (this.flowForm.valid) {
      this.isLoading = true;
      this.validationErrors = [];
      
      const formValue = this.flowForm.value;
      
      // Parse tags
      const tags = formValue.tags ? 
        formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag) : 
        [];

      const flowData: Flow = {
        ...formValue,
        tags,
        id: this.isEditing ? this.flowId : undefined
      };

      // TODO: Implement API call to save flow
      console.log('Saving flow:', flowData);
      
      // Simulate API call delay
      setTimeout(() => {
        this.isLoading = false;
        this.snackBar.open(
          this.isEditing ? 'Flow updated successfully!' : 'Flow created successfully!',
          'OK',
          { duration: 3000 }
        );

        // Navigate to flows list
        this.router.navigate(['/flows']);
      }, 1000);
    } else {
      this.validateForm();
      this.snackBar.open('Please fill in all required fields', 'OK', { duration: 3000 });
    }
  }

  // Form validation
  validateForm(): void {
    this.validationErrors = [];
    
    if (!this.flowForm.get('name')?.valid) {
      this.validationErrors.push('Flow name is required and must be at least 3 characters long');
    }
    
    if (!this.flowForm.get('status')?.valid) {
      this.validationErrors.push('Flow status is required');
    }
    
    // Validate steps
    this.stepsArray.controls.forEach((step, index) => {
      if (!step.get('name')?.valid) {
        this.validationErrors.push(`Step ${index + 1}: Name is required`);
      }
      if (!step.get('url')?.valid) {
        this.validationErrors.push(`Step ${index + 1}: Valid URL is required`);
      }
    });
  }

  // Reset form
  resetForm(): void {
    this.flowForm.reset();
    this.flowForm.patchValue({
      status: 'DRAFT'
    });
    
    // Clear steps array and add one default step
    while (this.stepsArray.length !== 0) {
      this.stepsArray.removeAt(0);
    }
    this.addStep();
    
    this.validationErrors = [];
    this.snackBar.open('Form reset successfully', 'OK', { duration: 2000 });
  }

  // Cancel editing
  onCancel(): void {
    this.router.navigate(['/flows']);
  }

  // Preview flow (for review step)
  getFlowPreview(): any {
    const formValue = this.flowForm.value;
    return {
      ...formValue,
      tags: formValue.tags ? 
        formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag) : 
        []
    };
  }

  // Additional methods for template binding
  isStepValid(stepIndex: number): boolean {
    const step = this.stepsArray.at(stepIndex);
    return step ? step.valid : false;
  }

  getStepName(stepIndex: number): string {
    const step = this.stepsArray.at(stepIndex);
    return step ? step.get('name')?.value || '' : '';
  }

  getStepDescription(stepIndex: number): string {
    const step = this.stepsArray.at(stepIndex);
    return step ? step.get('description')?.value || '' : '';
  }

  getStepControl(stepIndex: number, controlName: string): any {
    const step = this.stepsArray.at(stepIndex);
    return step ? step.get(controlName) : null;
  }

  // Progress tracking
  getCompletionPercentage(): number {
    let completed = 0;
    const total = 3; // Basic info, steps, review
    
    if (this.isBasicInfoValid()) completed++;
    if (this.isStepsValid()) completed++;
    if (this.isBasicInfoValid() && this.isStepsValid()) completed++; // Ready for review
    
    return Math.round((completed / total) * 100);
  }

  // Status helpers
  getStatusColor(status: string): string {
    switch (status) {
      case 'ACTIVE': return '#4caf50';
      case 'INACTIVE': return '#f44336';
      case 'DRAFT': return '#ff9800';
      default: return '#9e9e9e';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'play_circle';
      case 'INACTIVE': return 'pause_circle';
      case 'DRAFT': return 'edit';
      default: return 'help';
    }
  }

  // HTTP Method color coding
  getMethodColor(method: string): string {
    switch (method) {
      case 'GET': return '#4caf50';
      case 'POST': return '#2196f3';
      case 'PUT': return '#ff9800';
      case 'PATCH': return '#9c27b0';
      case 'DELETE': return '#f44336';
      default: return '#607d8b';
    }
  }

  // Status CSS class helper
  getStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'status-active';
      case 'INACTIVE': return 'status-inactive';
      case 'DRAFT': return 'status-draft';
      default: return 'status-default';
    }
  }

  // Additional template helper methods
  getFormErrors(): string[] {
    const errors: string[] = [];
    
    // Check basic flow info
    if (this.flowForm.get('name')?.invalid) {
      errors.push('Flow name is required');
    }
    if (this.flowForm.get('description')?.invalid) {
      errors.push('Flow description is required');
    }
    
    // Check steps
    const steps = this.stepControls;
    if (steps.length === 0) {
      errors.push('At least one API step is required');
    }
    
    steps.controls.forEach((step, index) => {
      if (step.get('name')?.invalid) {
        errors.push(`Step ${index + 1}: Name is required`);
      }
      if (step.get('url')?.invalid) {
        errors.push(`Step ${index + 1}: URL is required and must be valid`);
      }
      if (step.get('httpMethod')?.invalid) {
        errors.push(`Step ${index + 1}: HTTP method is required`);
      }
    });
    
    return errors;
  }

  hasFormErrors(): boolean {
    return this.getFormErrors().length > 0;
  }

  addKeyValuePair(stepIndex: number, type: 'headers' | 'queryParams' | 'body'): void {
    const step = this.stepControls.at(stepIndex);
    
    if (type === 'headers') {
      this.addHeader(stepIndex);
    } else if (type === 'queryParams') {
      this.addQueryParam(stepIndex);
    }
  }

  removeKeyValuePair(stepIndex: number, type: 'headers' | 'queryParams' | 'body', pairIndex: number): void {
    if (type === 'headers') {
      this.removeHeader(stepIndex, pairIndex);
    } else if (type === 'queryParams') {
      this.removeQueryParam(stepIndex, pairIndex);
    }
  }

  getKeyValueControls(stepIndex: number, type: 'headers' | 'queryParams' | 'body'): FormArray {
    const step = this.stepControls.at(stepIndex);
    if (type === 'headers') {
      return this.getHeadersArray(stepIndex);
    } else if (type === 'queryParams') {
      return this.getQueryParamsArray(stepIndex);
    }
    return this.fb.array([]);
  }

  moveStepUp(index: number): void {
    if (index > 0) {
      const step = this.stepControls.at(index);
      this.stepControls.removeAt(index);
      this.stepControls.insert(index - 1, step);
    }
  }

  moveStepDown(index: number): void {
    if (index < this.stepControls.length - 1) {
      const step = this.stepControls.at(index);
      this.stepControls.removeAt(index);
      this.stepControls.insert(index + 1, step);
    }
  }
}
