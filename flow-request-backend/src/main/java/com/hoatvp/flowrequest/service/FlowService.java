package com.hoatvp.flowrequest.service;

import com.hoatvp.flowrequest.dto.FlowDto;
import com.hoatvp.flowrequest.model.Flow;
import com.hoatvp.flowrequest.model.FlowStatus;
import com.hoatvp.flowrequest.repository.FlowRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class FlowService {

    @Autowired
    private FlowRepository flowRepository;

    public List<FlowDto> getAllFlows() {
        return flowRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<FlowDto> getFlowsByStatus(FlowStatus status) {
        return flowRepository.findByStatus(status).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Optional<FlowDto> getFlowById(String id) {
        return flowRepository.findById(id)
                .map(this::convertToDto);
    }

    public FlowDto createFlow(FlowDto flowDto) {
        Flow flow = convertToEntity(flowDto);
        flow.setCreatedAt(LocalDateTime.now());
        flow.setUpdatedAt(LocalDateTime.now());
        
        Flow savedFlow = flowRepository.save(flow);
        return convertToDto(savedFlow);
    }

    public FlowDto updateFlow(String id, FlowDto flowDto) {
        Optional<Flow> existingFlow = flowRepository.findById(id);
        if (existingFlow.isPresent()) {
            Flow flow = existingFlow.get();
            
            // Update fields
            flow.setName(flowDto.getName());
            flow.setDescription(flowDto.getDescription());
            flow.setStatus(flowDto.getStatus());
            flow.setSteps(flowDto.getSteps());
            flow.setConfiguration(flowDto.getConfiguration());
            flow.setUpdatedAt(LocalDateTime.now());
            flow.setUpdatedBy(flowDto.getUpdatedBy());
            
            Flow savedFlow = flowRepository.save(flow);
            return convertToDto(savedFlow);
        }
        throw new RuntimeException("Flow not found with id: " + id);
    }

    public void deleteFlow(String id) {
        if (flowRepository.existsById(id)) {
            flowRepository.deleteById(id);
        } else {
            throw new RuntimeException("Flow not found with id: " + id);
        }
    }

    public List<FlowDto> searchFlowsByName(String name) {
        return flowRepository.findByNameContainingIgnoreCase(name).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private FlowDto convertToDto(Flow flow) {
        FlowDto dto = new FlowDto();
        BeanUtils.copyProperties(flow, dto);
        return dto;
    }

    private Flow convertToEntity(FlowDto dto) {
        Flow flow = new Flow();
        BeanUtils.copyProperties(dto, flow);
        return flow;
    }
}
