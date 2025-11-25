package com.wealthwise.financialtools.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RSIResult {
    private String symbol;
    private Double rsi;
    private String signal; // "OVERBOUGHT", "OVERSOLD", "NEUTRAL"
    private String interpretation;
    private Integer period;
}
