package com.example.timerApp.controller;

import com.example.timerApp.dto.WorkoutMenuDto;
import com.example.timerApp.service.WorkoutMenuService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menus")
@RequiredArgsConstructor
public class WorkoutMenuController {

    private final WorkoutMenuService service;

    @GetMapping
    public List<WorkoutMenuDto> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public WorkoutMenuDto getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<WorkoutMenuDto> create(@Valid @RequestBody WorkoutMenuDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto));
    }

    @PutMapping("/{id}")
    public WorkoutMenuDto update(@PathVariable Long id, @Valid @RequestBody WorkoutMenuDto dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
