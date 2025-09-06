import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FlowService } from '../../services/flow.service';
import { FlowRequest, FlowStep, HttpMethod, AuthType, FlowStatus } from '../../models/flow.model';

@Component({
  selector: 'app-create-flow',
  templateUrl: './create-flow.component.html',
  styleUrls: ['./create-flow.component.css']
})
export class CreateFlowComponent implements OnInit {
  flowForm: FormGroup;
  httpMethods = Object.values(HttpMethod);
  authTypes = Object.values(AuthType);
  isLoading = false;
  validationErrors: string[] = [];

  constructor(
    private fb: FormBuilder,
    private flowService: FlowService,
    private router: Router
  ) {
    this.flowForm = this.createFlowForm();
  }

  ngOnInit(): void {
    this.addStep(); // Add first step by default
  }

  createFlowForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      tags: [''],
      steps: this.fb.array([])
    });
  }

  get steps(): FormArray {
    return this.flowForm.get('steps') as FormArray;
  }

  createStepForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      description: [''],
      httpMethod: [HttpMethod.GET, Validators.required],
      url: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      headers: this.fb.array([]),
      queryParams: this.fb.array([]),
      body: [''],
      authentication: this.fb.group({
        type: [AuthType.NONE],
        token: [''],
        username: [''],
        password: [''],
        apiKey: [''],
        apiKeyHeader: ['']
      }),
      validation: this.fb.group({
        expectedStatusCodes: ['200'],
        responseBodyValidation: this.fb.group({
          jsonPath: [''],
          expectedValue: [''],
          operator: ['EQUALS']
        })
      }),
      timeout: [30000, [Validators.min(1000)]],
      retryCount: [0, [Validators.min(0), Validators.max(5)]]
    });
  }

  addStep(): void {
    const stepForm = this.createStepForm();
    this.steps.push(stepForm);
  }

  removeStep(index: number): void {
    if (this.steps.length > 1) {
      this.steps.removeAt(index);
    }
  }

  addHeader(stepIndex: number): void {
    const headersArray = this.getHeadersArray(stepIndex);
    headersArray.push(this.fb.group({
      key: ['', Validators.required],
      value: ['', Validators.required]
    }));
  }

  removeHeader(stepIndex: number, headerIndex: number): void {
    const headersArray = this.getHeadersArray(stepIndex);
    headersArray.removeAt(headerIndex);
  }

  addQueryParam(stepIndex: number): void {
    const queryParamsArray = this.getQueryParamsArray(stepIndex);
    queryParamsArray.push(this.fb.group({
      key: ['', Validators.required],
      value: ['', Validators.required]
    }));
  }

  removeQueryParam(stepIndex: number, paramIndex: number): void {
    const queryParamsArray = this.getQueryParamsArray(stepIndex);
    queryParamsArray.removeAt(paramIndex);
  }

  getHeadersArray(stepIndex: number): FormArray {
    return this.steps.at(stepIndex).get('headers') as FormArray;
  }

  getQueryParamsArray(stepIndex: number): FormArray {
    return this.steps.at(stepIndex).get('queryParams') as FormArray;
  }

  validateFlow(): void {
    if (this.flowForm.valid) {
      const flow = this.buildFlowRequest();
      this.flowService.validateFlow(flow).subscribe({
        next: (result) => {
          this.validationErrors = result.errors;
          if (result.valid) {
            alert('Flow validation successful!');
          }
        },
        error: (error) => {
          console.error('Validation error:', error);
          this.validationErrors = ['Validation service error'];
        }
      });
    } else {
      this.markFormGroupTouched(this.flowForm);
    }
  }

  saveFlow(): void {
    if (this.flowForm.valid) {
      this.isLoading = true;
      const flow = this.buildFlowRequest();
      
      this.flowService.createFlow(flow).subscribe({
        next: (savedFlow) => {
          this.isLoading = false;
          alert('Flow created successfully!');
          this.router.navigate(['/flows', savedFlow.id]);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error creating flow:', error);
          alert('Error creating flow. Please try again.');
        }
      });
    } else {
      this.markFormGroupTouched(this.flowForm);
    }
  }

  saveDraft(): void {
    const flow = this.buildFlowRequest();
    flow.status = FlowStatus.DRAFT;
    
    this.flowService.createFlow(flow).subscribe({
      next: (savedFlow) => {
        alert('Draft saved successfully!');
        this.router.navigate(['/flows']);
      },
      error: (error) => {
        console.error('Error saving draft:', error);
        alert('Error saving draft. Please try again.');
      }
    });
  }

  private buildFlowRequest(): FlowRequest {
    const formValue = this.flowForm.value;
    
    return {
      name: formValue.name,
      description: formValue.description,
      tags: formValue.tags ? formValue.tags.split(',').map((tag: string) => tag.trim()) : [],
      steps: formValue.steps.map((step: any, index: number) => ({
        name: step.name,
        description: step.description,
        order: index + 1,
        httpMethod: step.httpMethod,
        url: step.url,
        headers: this.arrayToObject(step.headers),
        queryParams: this.arrayToObject(step.queryParams),
        body: step.body ? JSON.parse(step.body) : undefined,
        authentication: step.authentication,
        validation: {
          expectedStatusCodes: step.validation.expectedStatusCodes.split(',').map((code: string) => parseInt(code.trim()))
        },
        dependencies: [],
        timeout: step.timeout,
        retryCount: step.retryCount
      })),
      status: FlowStatus.ACTIVE
    };
  }

  private arrayToObject(array: any[]): Record<string, string> {
    const obj: Record<string, string> = {};
    array.forEach(item => {
      if (item.key && item.value) {
        obj[item.key] = item.value;
      }
    });
    return obj;
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else if (control instanceof FormArray) {
        control.controls.forEach(arrayControl => {
          if (arrayControl instanceof FormGroup) {
            this.markFormGroupTouched(arrayControl);
          }
        });
      }
    });
  }

  resetForm(): void {
    this.flowForm.reset();
    while (this.steps.length > 0) {
      this.steps.removeAt(0);
    }
    this.addStep();
    this.validationErrors = [];
  }
}
