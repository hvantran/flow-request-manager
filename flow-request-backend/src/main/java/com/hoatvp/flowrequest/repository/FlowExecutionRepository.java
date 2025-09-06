package com.hoatvp.flowrequest.repository;

import com.hoatvp.flowrequest.model.FlowExecution;
import com.hoatvp.flowrequest.model.ExecutionStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface FlowExecutionRepository extends MongoRepository<FlowExecution, String> {
    
    List<FlowExecution> findByFlowId(String flowId);
    
    List<FlowExecution> findByStatus(ExecutionStatus status);
    
    List<FlowExecution> findByExecutedBy(String executedBy);
    
    @Query("{ 'startedAt': { $gte: ?0, $lte: ?1 } }")
    List<FlowExecution> findByStartedAtBetween(LocalDateTime start, LocalDateTime end);
    
    @Query("{ 'flowId': ?0, 'status': { $in: ?1 } }")
    List<FlowExecution> findByFlowIdAndStatusIn(String flowId, List<ExecutionStatus> statuses);
    
    long countByFlowIdAndStatus(String flowId, ExecutionStatus status);
}
