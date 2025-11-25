package com.wealthwise.financialtools.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MACDResult {
    private Double macdLine;
    private Double signalLine;
    private Double histogram;
    private String signal; // "BULLISH", "BEARISH", "NEUTRAL"
}
