package com.example.timerApp.repository;

import com.example.timerApp.model.WorkoutMenu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkoutMenuRepository extends JpaRepository<WorkoutMenu, Long> {
    List<WorkoutMenu> findAllByOrderByCreatedAtDesc();
}
