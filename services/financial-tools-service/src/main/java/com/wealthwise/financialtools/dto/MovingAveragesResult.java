package com.wealthwise.financialtools.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovingAveragesResult {
    private Double sma50;
    private Double ema20;
    private Double currentPrice;
    private String trend; // "UPTREND", "DOWNTREND", "SIDEWAYS"
}
