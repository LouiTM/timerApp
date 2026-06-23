package com.example.timerApp.dto;

import com.example.timerApp.model.TimerBlock;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class WorkoutMenuDto {

    private Long id;

    @NotBlank(message = "メニュー名は必須です")
    private String name;

    private String description;

    @Valid
    private List<TimerBlockDto> timerBlocks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    public static class TimerBlockDto {

        private Long id;

        @NotBlank(message = "ブロック名は必須です")
        private String name;

        @NotNull(message = "タイマー種別は必須です")
        private TimerBlock.TimerType timerType;

        private Integer durationSeconds;
        private Integer restSeconds;
        private Integer sets;
        private Integer orderIndex;
    }
}
