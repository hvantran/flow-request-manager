package com.hoatvp.flowrequest.model;

import java.util.Map;

public class FlowStep {
    
    private String stepId;
    private String name;
    private String type;
    private String endpoint;
    private String method;
    private Map<String, Object> headers;
    private Map<String, Object> body;
    private Map<String, Object> configuration;
    private int order;
    private String nextStepId;
    private String errorStepId;

    // Constructors
    public FlowStep() {}

    public FlowStep(String stepId, String name, String type, int order) {
        this.stepId = stepId;
        this.name = name;
        this.type = type;
        this.order = order;
    }

    // Getters and Setters
    public String getStepId() { return stepId; }
    public void setStepId(String stepId) { this.stepId = stepId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getEndpoint() { return endpoint; }
    public void setEndpoint(String endpoint) { this.endpoint = endpoint; }

    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }

    public Map<String, Object> getHeaders() { return headers; }
    public void setHeaders(Map<String, Object> headers) { this.headers = headers; }

    public Map<String, Object> getBody() { return body; }
    public void setBody(Map<String, Object> body) { this.body = body; }

    public Map<String, Object> getConfiguration() { return configuration; }
    public void setConfiguration(Map<String, Object> configuration) { this.configuration = configuration; }

    public int getOrder() { return order; }
    public void setOrder(int order) { this.order = order; }

    public String getNextStepId() { return nextStepId; }
    public void setNextStepId(String nextStepId) { this.nextStepId = nextStepId; }

    public String getErrorStepId() { return errorStepId; }
    public void setErrorStepId(String errorStepId) { this.errorStepId = errorStepId; }
}
