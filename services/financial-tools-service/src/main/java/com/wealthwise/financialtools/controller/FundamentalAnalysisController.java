package com.wealthwise.financialtools.controller;

import com.wealthwise.financialtools.dto.FundamentalDataResult;
import com.wealthwise.financialtools.service.FundamentalAnalysisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fundamental-analysis")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class FundamentalAnalysisController {

    private final FundamentalAnalysisService fundamentalAnalysisService;

    /**
     * Get fundamental data for a stock
     */
    @GetMapping("/{symbol}")
    public ResponseEntity<FundamentalDataResult> getFundamentalData(@PathVariable String symbol) {
        log.info("Getting fundamental data for {}", symbol);
        FundamentalDataResult result = fundamentalAnalysisService.getFundamentalData(symbol.toUpperCase());
        return ResponseEntity.ok(result);
    }
}
