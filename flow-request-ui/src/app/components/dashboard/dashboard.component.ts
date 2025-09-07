import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FlowService } from '../../services/flow.service';
import { FlowRequest, FlowStatus, FlowExecution } from '../../models/flow.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  flows: FlowRequest[] = [];
  recentExecutions: FlowExecution[] = [];
  isLoading = true;
  
  // Table columns for Material Table
  displayedColumns: string[] = ['name', 'status', 'steps', 'created', 'actions'];
  
  // Statistics
  totalFlows = 0;
  activeFlows = 0;
  draftFlows = 0;
  recentExecutionCount = 0;
  
  // Quick actions
  quickActionTemplates = [
    {
      name: 'API Health Check',
      description: 'Simple GET request to check API status',
      steps: 1,
      template: 'health-check'
    },
    {
      name: 'User Registration Flow',
      description: 'Multi-step user registration with validation',
      steps: 3,
      template: 'user-registration'
    },
    {
      name: 'Data Sync Process',
      description: 'Synchronize data between multiple endpoints',
      steps: 4,
      template: 'data-sync'
    }
  ];

  constructor(
    private flowService: FlowService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    
    // Load flows
    this.flowService.getFlows().subscribe({
      next: (flows) => {
        this.flows = flows;
        this.calculateStatistics();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading flows:', error);
        this.isLoading = false;
      }
    });
  }

  calculateStatistics(): void {
    this.totalFlows = this.flows.length;
    this.activeFlows = this.flows.filter(f => f.status === FlowStatus.ACTIVE).length;
    this.draftFlows = this.flows.filter(f => f.status === FlowStatus.DRAFT).length;
    
    // Calculate recent activity (flows created in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    this.recentExecutionCount = this.flows.filter(f => 
      f.createdAt && new Date(f.createdAt) > sevenDaysAgo
    ).length;
  }

  getRecentFlows(): FlowRequest[] {
    return this.flows
      .filter(f => f.createdAt)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, 5);
  }

  getMostUsedFlows(): FlowRequest[] {
    // For now, return active flows sorted by steps count as a proxy for complexity
    return this.flows
      .filter(f => f.status === FlowStatus.ACTIVE)
      .sort((a, b) => b.steps.length - a.steps.length)
      .slice(0, 5);
  }

  getFlowsByStatus() {
    const statusCounts = {
      [FlowStatus.ACTIVE]: 0,
      [FlowStatus.DRAFT]: 0,
      [FlowStatus.INACTIVE]: 0,
      [FlowStatus.ARCHIVED]: 0
    };

    this.flows.forEach(flow => {
      statusCounts[flow.status]++;
    });

    return Object.entries(statusCounts).map(([status, count]) => ({
      status: status as FlowStatus,
      count,
      percentage: this.totalFlows > 0 ? Math.round((count / this.totalFlows) * 100) : 0
    }));
  }

  createFlow(): void {
    this.router.navigate(['/create-flow']);
  }

  createFromTemplate(template: string): void {
    // In a real implementation, this would load a template
    this.router.navigate(['/create-flow'], { queryParams: { template } });
  }

  viewAllFlows(): void {
    this.router.navigate(['/flows']);
  }

  editFlow(flow: FlowRequest): void {
    this.router.navigate(['/edit-flow', flow.id]);
  }

  executeFlow(flow: FlowRequest): void {
    this.flowService.executeFlow(flow.id!).subscribe({
      next: (execution) => {
        alert('Flow execution started!');
        // Navigate to execution details if that component exists
        // this.router.navigate(['/execution', execution.id]);
      },
      error: (error) => {
        console.error('Error executing flow:', error);
        alert('Error starting flow execution. Please try again.');
      }
    });
  }

  getStatusClass(status: FlowStatus): string {
    switch (status) {
      case FlowStatus.ACTIVE: return 'status-active';
      case FlowStatus.DRAFT: return 'status-draft';
      case FlowStatus.INACTIVE: return 'status-inactive';
      case FlowStatus.ARCHIVED: return 'status-archived';
      default: return '';
    }
  }

  getStatusColor(status: FlowStatus): 'primary' | 'accent' | 'warn' | undefined {
    switch (status) {
      case FlowStatus.ACTIVE: return 'primary';
      case FlowStatus.DRAFT: return 'accent';
      case FlowStatus.INACTIVE: return 'warn';
      case FlowStatus.ARCHIVED: return undefined;
      default: return undefined;
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  refreshDashboard(): void {
    this.loadDashboardData();
  }

  getLastUpdatedTime(): string {
    return new Date().toLocaleTimeString();
  }
}
