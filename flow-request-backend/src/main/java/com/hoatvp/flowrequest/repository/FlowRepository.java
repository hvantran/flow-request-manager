package com.hoatvp.flowrequest.repository;

import com.hoatvp.flowrequest.model.Flow;
import com.hoatvp.flowrequest.model.FlowStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FlowRepository extends MongoRepository<Flow, String> {
    
    List<Flow> findByStatus(FlowStatus status);
    
    List<Flow> findByNameContainingIgnoreCase(String name);
    
    Optional<Flow> findByNameAndStatus(String name, FlowStatus status);
    
    @Query("{ 'createdBy': ?0 }")
    List<Flow> findByCreatedBy(String createdBy);
    
    @Query("{ 'status': { $in: ?0 } }")
    List<Flow> findByStatusIn(List<FlowStatus> statuses);
}
