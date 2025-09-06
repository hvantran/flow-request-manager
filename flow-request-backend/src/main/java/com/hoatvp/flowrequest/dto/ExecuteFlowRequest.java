package com.hoatvp.flowrequest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public class ExecuteFlowRequest {
    
    @NotBlank(message = "Flow ID is required")
    private String flowId;
    
    @NotNull(message = "Input data is required")
    private Map<String, Object> inputData;
    
    private String executedBy;

    // Constructors
    public ExecuteFlowRequest() {}

    public ExecuteFlowRequest(String flowId, Map<String, Object> inputData) {
        this.flowId = flowId;
        this.inputData = inputData;
    }

    // Getters and Setters
    public String getFlowId() { return flowId; }
    public void setFlowId(String flowId) { this.flowId = flowId; }

    public Map<String, Object> getInputData() { return inputData; }
    public void setInputData(Map<String, Object> inputData) { this.inputData = inputData; }

    public String getExecutedBy() { return executedBy; }
    public void setExecutedBy(String executedBy) { this.executedBy = executedBy; }
}
