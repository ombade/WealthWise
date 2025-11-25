package com.wealthwise.financialtools.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FundamentalDataResult {
    private String symbol;
    private String companyName;
    private BigDecimal currentPrice;
    private BigDecimal marketCap;
    private Double peRatio;
    private Double eps;
    private Double dividendYield;
    private BigDecimal revenue;
    private String sector;
    private String industry;
}
