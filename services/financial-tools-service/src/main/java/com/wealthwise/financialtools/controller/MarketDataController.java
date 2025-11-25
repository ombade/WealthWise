package com.wealthwise.financialtools.controller;

import com.wealthwise.financialtools.dto.NewsSearchResult;
import com.wealthwise.financialtools.service.MarketDataService;
import com.wealthwise.financialtools.service.WebSearchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/market")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class MarketDataController {

    private final MarketDataService marketDataService;
    private final WebSearchService webSearchService;

    /**
     * Get current stock price
     */
    @GetMapping("/price/{symbol}")
    public ResponseEntity<BigDecimal> getStockPrice(@PathVariable String symbol) {
        log.info("Getting price for {}", symbol);
        BigDecimal price = marketDataService.getCurrentPrice(symbol.toUpperCase());
        if (price != null) {
            return ResponseEntity.ok(price);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Search for market news
     */
    @GetMapping("/news")
    public ResponseEntity<NewsSearchResult> searchNews(
            @RequestParam String query,
            @RequestParam(defaultValue = "10") int limit) {
        log.info("Searching news for: {}", query);
        NewsSearchResult result = webSearchService.searchNews(query, limit);
        return ResponseEntity.ok(result);
    }
}
