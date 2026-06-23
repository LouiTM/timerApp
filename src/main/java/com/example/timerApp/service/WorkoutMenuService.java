package com.example.timerApp.service;

import com.example.timerApp.dto.WorkoutMenuDto;
import com.example.timerApp.model.TimerBlock;
import com.example.timerApp.model.WorkoutMenu;
import com.example.timerApp.repository.WorkoutMenuRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkoutMenuService {

    private final WorkoutMenuRepository repository;

    @Transactional(readOnly = true)
    public List<WorkoutMenuDto> findAll() {
        return repository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public WorkoutMenuDto findById(Long id) {
        return toDto(getOrThrow(id));
    }

    @Transactional
    public WorkoutMenuDto create(WorkoutMenuDto dto) {
        WorkoutMenu menu = WorkoutMenu.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .build();
        applyBlocks(dto, menu);
        return toDto(repository.save(menu));
    }

    @Transactional
    public WorkoutMenuDto update(Long id, WorkoutMenuDto dto) {
        WorkoutMenu menu = getOrThrow(id);
        menu.setName(dto.getName());
        menu.setDescription(dto.getDescription());
        menu.getTimerBlocks().clear();
        applyBlocks(dto, menu);
        return toDto(repository.save(menu));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(getOrThrow(id));
    }

    // ── private helpers ──────────────────────────────────────────────

    private WorkoutMenu getOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Menu not found: " + id));
    }

    private void applyBlocks(WorkoutMenuDto dto, WorkoutMenu menu) {
        if (dto.getTimerBlocks() == null) return;
        for (int i = 0; i < dto.getTimerBlocks().size(); i++) {
            WorkoutMenuDto.TimerBlockDto b = dto.getTimerBlocks().get(i);
            TimerBlock block = TimerBlock.builder()
                    .name(b.getName())
                    .timerType(b.getTimerType())
                    .durationSeconds(b.getDurationSeconds())
                    .restSeconds(b.getRestSeconds())
                    .sets(b.getSets() != null ? b.getSets() : 1)
                    .orderIndex(i)
                    .workoutMenu(menu)
                    .build();
            menu.getTimerBlocks().add(block);
        }
    }

    private WorkoutMenuDto toDto(WorkoutMenu m) {
        WorkoutMenuDto dto = new WorkoutMenuDto();
        dto.setId(m.getId());
        dto.setName(m.getName());
        dto.setDescription(m.getDescription());
        dto.setCreatedAt(m.getCreatedAt());
        dto.setUpdatedAt(m.getUpdatedAt());

        if (m.getTimerBlocks() != null) {
            dto.setTimerBlocks(m.getTimerBlocks().stream().map(b -> {
                WorkoutMenuDto.TimerBlockDto bd = new WorkoutMenuDto.TimerBlockDto();
                bd.setId(b.getId());
                bd.setName(b.getName());
                bd.setTimerType(b.getTimerType());
                bd.setDurationSeconds(b.getDurationSeconds());
                bd.setRestSeconds(b.getRestSeconds());
                bd.setSets(b.getSets());
                bd.setOrderIndex(b.getOrderIndex());
                return bd;
            }).collect(Collectors.toList()));
        }
        return dto;
    }
}
