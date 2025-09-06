package com.hoatvp.flowrequest.service;

import com.hoatvp.flowrequest.dto.ExecuteFlowRequest;
import com.hoatvp.flowrequest.model.*;
import com.hoatvp.flowrequest.repository.FlowExecutionRepository;
import com.hoatvp.flowrequest.repository.FlowRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class FlowExecutionService {

    private static final Logger logger = LoggerFactory.getLogger(FlowExecutionService.class);

    @Autowired
    private FlowRepository flowRepository;

    @Autowired
    private FlowExecutionRepository flowExecutionRepository;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    public FlowExecution executeFlow(ExecuteFlowRequest request) {
        logger.info("Starting execution of flow: {}", request.getFlowId());
        
        Optional<Flow> flowOpt = flowRepository.findById(request.getFlowId());
        if (flowOpt.isEmpty()) {
            throw new RuntimeException("Flow not found with id: " + request.getFlowId());
        }

        Flow flow = flowOpt.get();
        if (flow.getStatus() != FlowStatus.ACTIVE) {
            throw new RuntimeException("Flow is not active and cannot be executed");
        }

        // Create execution record
        FlowExecution execution = new FlowExecution(
            flow.getId(),
            flow.getName(),
            request.getInputData()
        );
        execution.setExecutedBy(request.getExecutedBy());
        execution.setStartedAt(LocalDateTime.now());

        // Initialize step executions
        List<StepExecution> stepExecutions = new ArrayList<>();
        if (flow.getSteps() != null) {
            for (FlowStep step : flow.getSteps()) {
                StepExecution stepExecution = new StepExecution(step.getStepId(), step.getName());
                stepExecutions.add(stepExecution);
            }
        }
        execution.setStepExecutions(stepExecutions);

        // Save execution
        FlowExecution savedExecution = flowExecutionRepository.save(execution);

        // Send to Kafka for async processing
        try {
            kafkaTemplate.send("flow-execution-topic", savedExecution.getId());
            logger.info("Flow execution queued for processing: {}", savedExecution.getId());
        } catch (Exception e) {
            logger.error("Failed to queue flow execution: {}", e.getMessage());
            execution.setStatus(ExecutionStatus.FAILED);
            execution.setErrorMessage("Failed to queue for processing: " + e.getMessage());
            flowExecutionRepository.save(execution);
        }

        return savedExecution;
    }

    public List<FlowExecution> getAllExecutions() {
        return flowExecutionRepository.findAll();
    }

    public List<FlowExecution> getExecutionsByFlowId(String flowId) {
        return flowExecutionRepository.findByFlowId(flowId);
    }

    public Optional<FlowExecution> getExecutionById(String id) {
        return flowExecutionRepository.findById(id);
    }

    public List<FlowExecution> getExecutionsByStatus(ExecutionStatus status) {
        return flowExecutionRepository.findByStatus(status);
    }

    public void cancelExecution(String executionId) {
        Optional<FlowExecution> executionOpt = flowExecutionRepository.findById(executionId);
        if (executionOpt.isPresent()) {
            FlowExecution execution = executionOpt.get();
            if (execution.getStatus() == ExecutionStatus.RUNNING || 
                execution.getStatus() == ExecutionStatus.PENDING) {
                
                execution.setStatus(ExecutionStatus.CANCELLED);
                execution.setCompletedAt(LocalDateTime.now());
                flowExecutionRepository.save(execution);
                
                logger.info("Flow execution cancelled: {}", executionId);
            } else {
                throw new RuntimeException("Cannot cancel execution in status: " + execution.getStatus());
            }
        } else {
            throw new RuntimeException("Execution not found with id: " + executionId);
        }
    }
}
