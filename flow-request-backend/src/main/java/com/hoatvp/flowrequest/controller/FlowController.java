package com.hoatvp.flowrequest.controller;

import com.hoatvp.flowrequest.dto.FlowDto;
import com.hoatvp.flowrequest.model.FlowStatus;
import com.hoatvp.flowrequest.service.FlowService;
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
@RequestMapping("/api/flows")
@Tag(name = "Flow Management", description = "APIs for managing flows")
@CrossOrigin(origins = "*")
public class FlowController {

    @Autowired
    private FlowService flowService;

    @GetMapping
    @Operation(summary = "Get all flows", description = "Retrieve all flows")
    public ResponseEntity<List<FlowDto>> getAllFlows() {
        List<FlowDto> flows = flowService.getAllFlows();
        return ResponseEntity.ok(flows);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get flow by ID", description = "Retrieve a specific flow by its ID")
    public ResponseEntity<FlowDto> getFlowById(
            @Parameter(description = "Flow ID") @PathVariable String id) {
        Optional<FlowDto> flow = flowService.getFlowById(id);
        return flow.map(ResponseEntity::ok)
                   .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get flows by status", description = "Retrieve flows by their status")
    public ResponseEntity<List<FlowDto>> getFlowsByStatus(
            @Parameter(description = "Flow status") @PathVariable FlowStatus status) {
        List<FlowDto> flows = flowService.getFlowsByStatus(status);
        return ResponseEntity.ok(flows);
    }

    @GetMapping("/search")
    @Operation(summary = "Search flows by name", description = "Search flows by name containing the search term")
    public ResponseEntity<List<FlowDto>> searchFlowsByName(
            @Parameter(description = "Search term") @RequestParam String name) {
        List<FlowDto> flows = flowService.searchFlowsByName(name);
        return ResponseEntity.ok(flows);
    }

    @PostMapping
    @Operation(summary = "Create a new flow", description = "Create a new flow")
    public ResponseEntity<FlowDto> createFlow(@Valid @RequestBody FlowDto flowDto) {
        FlowDto createdFlow = flowService.createFlow(flowDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdFlow);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a flow", description = "Update an existing flow")
    public ResponseEntity<FlowDto> updateFlow(
            @Parameter(description = "Flow ID") @PathVariable String id,
            @Valid @RequestBody FlowDto flowDto) {
        try {
            FlowDto updatedFlow = flowService.updateFlow(id, flowDto);
            return ResponseEntity.ok(updatedFlow);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a flow", description = "Delete a flow by its ID")
    public ResponseEntity<Void> deleteFlow(
            @Parameter(description = "Flow ID") @PathVariable String id) {
        try {
            flowService.deleteFlow(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
