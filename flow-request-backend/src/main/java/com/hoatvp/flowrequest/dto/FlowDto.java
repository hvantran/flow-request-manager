package com.hoatvp.flowrequest.dto;

import com.hoatvp.flowrequest.model.FlowStatus;
import com.hoatvp.flowrequest.model.FlowStep;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class FlowDto {
    
    private String id;
    
    @NotBlank(message = "Flow name is required")
    private String name;
    
    private String description;
    
    @NotNull(message = "Flow status is required")
    private FlowStatus status;
    
    private List<FlowStep> steps;
    private Map<String, Object> configuration;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;

    // Constructors
    public FlowDto() {}

    public FlowDto(String name, String description, FlowStatus status) {
        this.name = name;
        this.description = description;
        this.status = status;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public FlowStatus getStatus() { return status; }
    public void setStatus(FlowStatus status) { this.status = status; }

    public List<FlowStep> getSteps() { return steps; }
    public void setSteps(List<FlowStep> steps) { this.steps = steps; }

    public Map<String, Object> getConfiguration() { return configuration; }
    public void setConfiguration(Map<String, Object> configuration) { this.configuration = configuration; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }

    public String getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }
}
