package com.wealthwise.financialtools.controller;

import com.wealthwise.financialtools.dto.*;
import com.wealthwise.financialtools.service.TechnicalAnalysisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/technical-analysis")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class TechnicalAnalysisController {

    private final TechnicalAnalysisService technicalAnalysisService;

    /**
     * Calculate RSI for a stock
     */
    @GetMapping("/rsi/{symbol}")
    public ResponseEntity<RSIResult> calculateRSI(@PathVariable String symbol) {
        log.info("Calculating RSI for {}", symbol);
        RSIResult result = technicalAnalysisService.calculateRSI(symbol.toUpperCase());
        return ResponseEntity.ok(result);
    }

    /**
     * Calculate MACD for a stock
     */
    @GetMapping("/macd/{symbol}")
    public ResponseEntity<MACDResult> calculateMACD(@PathVariable String symbol) {
        log.info("Calculating MACD for {}", symbol);
        MACDResult result = technicalAnalysisService.calculateMACD(symbol.toUpperCase());
        return ResponseEntity.ok(result);
    }

    /**
     * Calculate Bollinger Bands for a stock
     */
    @GetMapping("/bollinger-bands/{symbol}")
    public ResponseEntity<BollingerBandsResult> calculateBollingerBands(@PathVariable String symbol) {
        log.info("Calculating Bollinger Bands for {}", symbol);
        BollingerBandsResult result = technicalAnalysisService.calculateBollingerBands(symbol.toUpperCase());
        return ResponseEntity.ok(result);
    }

    /**
     * Calculate Moving Averages for a stock
     */
    @GetMapping("/moving-averages/{symbol}")
    public ResponseEntity<MovingAveragesResult> calculateMovingAverages(@PathVariable String symbol) {
        log.info("Calculating Moving Averages for {}", symbol);
        MovingAveragesResult result = technicalAnalysisService.calculateMovingAverages(symbol.toUpperCase());
        return ResponseEntity.ok(result);
    }

    /**
     * Get all technical indicators for a stock
     */
    @GetMapping("/all/{symbol}")
    public ResponseEntity<TechnicalIndicatorsResult> getAllIndicators(@PathVariable String symbol) {
        log.info("Getting all technical indicators for {}", symbol);
        TechnicalIndicatorsResult result = technicalAnalysisService.getAllIndicators(symbol.toUpperCase());
        return ResponseEntity.ok(result);
    }
}
