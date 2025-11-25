package com.wealthwise.financialtools.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BollingerBandsResult {
    private Double upperBand;
    private Double middleBand;
    private Double lowerBand;
    private Double currentPrice;
    private String signal; // "NEAR_UPPER", "NEAR_LOWER", "MIDDLE"
}
