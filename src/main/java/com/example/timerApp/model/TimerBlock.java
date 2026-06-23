package com.example.timerApp.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "timer_blocks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TimerBlock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "timer_type", nullable = false)
    private TimerType timerType;

    /** カウントダウン・インターバルの作業時間（秒） */
    @Column(name = "duration_seconds")
    private Integer durationSeconds;

    /** インターバルの休憩時間（秒） */
    @Column(name = "rest_seconds")
    private Integer restSeconds;

    /** セット数 */
    @Column(name = "sets")
    private Integer sets;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workout_menu_id", nullable = false)
    private WorkoutMenu workoutMenu;

    public enum TimerType {
        COUNTDOWN,  // カウントダウン
        COUNTUP,    // カウントアップ
        INTERVAL    // インターバル（作業 + 休憩）
    }
}
