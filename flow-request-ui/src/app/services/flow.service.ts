import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { FlowRequest, FlowExecution } from '../models/flow.model';

@Injectable({
  providedIn: 'root'
})
export class FlowService {
  private apiUrl = '/api/flows';
  private flowsSubject = new BehaviorSubject<FlowRequest[]>([]);
  public flows$ = this.flowsSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Get all flows
  getFlows(): Observable<FlowRequest[]> {
    return this.http.get<FlowRequest[]>(this.apiUrl);
  }

  // Get flow by ID
  getFlow(id: string): Observable<FlowRequest> {
    return this.http.get<FlowRequest>(`${this.apiUrl}/${id}`);
  }

  // Create new flow
  createFlow(flow: FlowRequest): Observable<FlowRequest> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post<FlowRequest>(this.apiUrl, flow, { headers });
  }

  // Update existing flow
  updateFlow(id: string, flow: FlowRequest): Observable<FlowRequest> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.put<FlowRequest>(`${this.apiUrl}/${id}`, flow, { headers });
  }

  // Delete flow
  deleteFlow(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Execute flow
  executeFlow(id: string): Observable<FlowExecution> {
    return this.http.post<FlowExecution>(`${this.apiUrl}/${id}/execute`, {});
  }

  // Get flow execution history
  getFlowExecutions(id: string): Observable<FlowExecution[]> {
    return this.http.get<FlowExecution[]>(`${this.apiUrl}/${id}/executions`);
  }

  // Validate flow
  validateFlow(flow: FlowRequest): Observable<{valid: boolean, errors: string[]}> {
    return this.http.post<{valid: boolean, errors: string[]}>(`${this.apiUrl}/validate`, flow);
  }

  // Save flow as template
  saveAsTemplate(id: string, templateName: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/template`, { name: templateName });
  }

  // Get flow templates
  getTemplates(): Observable<FlowRequest[]> {
    return this.http.get<FlowRequest[]>(`${this.apiUrl}/templates`);
  }

  // Update flows subject
  refreshFlows(): void {
    this.getFlows().subscribe(flows => {
      this.flowsSubject.next(flows);
    });
  }
}
