package com.hoatvp.flowrequest.controller;

import com.hoatvp.flowrequest.dto.ExecuteFlowRequest;
import com.hoatvp.flowrequest.model.ExecutionStatus;
import com.hoatvp.flowrequest.model.FlowExecution;
import com.hoatvp.flowrequest.service.FlowExecutionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/executions")
@Tag(name = "Flow Execution", description = "APIs for executing and monitoring flows")
@CrossOrigin(origins = "*")
public class FlowExecutionController {

    @Autowired
    private FlowExecutionService flowExecutionService;

    @PostMapping("/execute")
    @Operation(summary = "Execute a flow", description = "Execute a flow with input data")
    public ResponseEntity<FlowExecution> executeFlow(@Valid @RequestBody ExecuteFlowRequest request) {
        try {
            FlowExecution execution = flowExecutionService.executeFlow(request);
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(execution);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    @Operation(summary = "Get all executions", description = "Retrieve all flow executions")
    public ResponseEntity<List<FlowExecution>> getAllExecutions() {
        List<FlowExecution> executions = flowExecutionService.getAllExecutions();
        return ResponseEntity.ok(executions);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get execution by ID", description = "Retrieve a specific execution by its ID")
    public ResponseEntity<FlowExecution> getExecutionById(
            @Parameter(description = "Execution ID") @PathVariable String id) {
        Optional<FlowExecution> execution = flowExecutionService.getExecutionById(id);
        return execution.map(ResponseEntity::ok)
                       .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/flow/{flowId}")
    @Operation(summary = "Get executions by flow ID", description = "Retrieve all executions for a specific flow")
    public ResponseEntity<List<FlowExecution>> getExecutionsByFlowId(
            @Parameter(description = "Flow ID") @PathVariable String flowId) {
        List<FlowExecution> executions = flowExecutionService.getExecutionsByFlowId(flowId);
        return ResponseEntity.ok(executions);
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get executions by status", description = "Retrieve executions by their status")
    public ResponseEntity<List<FlowExecution>> getExecutionsByStatus(
            @Parameter(description = "Execution status") @PathVariable ExecutionStatus status) {
        List<FlowExecution> executions = flowExecutionService.getExecutionsByStatus(status);
        return ResponseEntity.ok(executions);
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel execution", description = "Cancel a running execution")
    public ResponseEntity<Void> cancelExecution(
            @Parameter(description = "Execution ID") @PathVariable String id) {
        try {
            flowExecutionService.cancelExecution(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
