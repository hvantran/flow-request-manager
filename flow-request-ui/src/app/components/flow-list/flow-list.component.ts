import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FlowService } from '../../services/flow.service';
import { FlowRequest, FlowStatus } from '../../models/flow.model';

@Component({
  selector: 'app-flow-list',
  templateUrl: './flow-list.component.html',
  styleUrls: ['./flow-list.component.css']
})
export class FlowListComponent implements OnInit {
  flows: FlowRequest[] = [];
  filteredFlows: FlowRequest[] = [];
  isLoading = true;
  searchTerm = '';
  statusFilter = '';
  sortBy = 'name';
  sortDirection = 'asc';

  FlowStatus = FlowStatus;

  constructor(
    private flowService: FlowService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadFlows();
  }

  loadFlows(): void {
    this.isLoading = true;
    this.flowService.getFlows().subscribe({
      next: (flows) => {
        this.flows = flows;
        this.filteredFlows = flows;
        this.isLoading = false;
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading flows:', error);
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.flows];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(flow => 
        flow.name.toLowerCase().includes(term) ||
        flow.description.toLowerCase().includes(term) ||
        flow.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Apply status filter
    if (this.statusFilter) {
      filtered = filtered.filter(flow => flow.status === this.statusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (this.sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt || 0);
          bValue = new Date(b.createdAt || 0);
          break;
        case 'steps':
          aValue = a.steps.length;
          bValue = b.steps.length;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.filteredFlows = filtered;
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  toggleSortDirection(): void {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.applyFilters();
  }

  createFlow(): void {
    this.router.navigate(['/create-flow']);
  }

  editFlow(flow: FlowRequest): void {
    this.router.navigate(['/edit-flow', flow.id]);
  }

  duplicateFlow(flow: FlowRequest): void {
    const duplicatedFlow = {
      ...flow,
      id: undefined,
      name: `${flow.name} (Copy)`,
      status: FlowStatus.DRAFT,
      createdAt: undefined,
      updatedAt: undefined
    };

    this.flowService.createFlow(duplicatedFlow).subscribe({
      next: (newFlow) => {
        this.loadFlows();
        alert('Flow duplicated successfully!');
      },
      error: (error) => {
        console.error('Error duplicating flow:', error);
        alert('Error duplicating flow. Please try again.');
      }
    });
  }

  deleteFlow(flow: FlowRequest): void {
    if (confirm(`Are you sure you want to delete "${flow.name}"?`)) {
      this.flowService.deleteFlow(flow.id!).subscribe({
        next: () => {
          this.loadFlows();
          alert('Flow deleted successfully!');
        },
        error: (error) => {
          console.error('Error deleting flow:', error);
          alert('Error deleting flow. Please try again.');
        }
      });
    }
  }

  executeFlow(flow: FlowRequest): void {
    this.flowService.executeFlow(flow.id!).subscribe({
      next: (execution) => {
        alert('Flow execution started!');
        this.router.navigate(['/execution', execution.id]);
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

  getMethodColor(method: string): 'primary' | 'accent' | 'warn' | undefined {
    switch (method) {
      case 'GET': return 'primary';
      case 'POST': return 'accent';
      case 'PUT': return 'accent';
      case 'PATCH': return 'accent';
      case 'DELETE': return 'warn';
      default: return undefined;
    }
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString();
  }

  refreshFlows(): void {
    this.loadFlows();
  }
}
