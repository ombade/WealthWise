package com.wealthwise.financialtools.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TechnicalIndicatorsResult {
    private String symbol;
    private RSIResult rsi;
    private MACDResult macd;
    private BollingerBandsResult bollingerBands;
    private MovingAveragesResult movingAverages;
    private Map<String, Object> additionalIndicators;
}
