package com.wealthwise.financialtools.service;

import com.wealthwise.financialtools.dto.FundamentalDataResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import yahoofinance.Stock;
import yahoofinance.quotes.stock.StockQuote;
import yahoofinance.quotes.stock.StockStats;

import java.math.BigDecimal;

@Service
@Slf4j
@RequiredArgsConstructor
public class FundamentalAnalysisService {

    private final MarketDataService marketDataService;

    /**
     * Get fundamental data for a stock
     */
    @Cacheable(value = "fundamental-data", key = "#symbol")
    public FundamentalDataResult getFundamentalData(String symbol) {
        try {
            Stock stock = marketDataService.getStock(symbol);
            if (stock == null) {
                return FundamentalDataResult.builder()
                        .symbol(symbol)
                        .companyName("Unknown")
                        .build();
            }

            StockQuote quote = stock.getQuote();
            StockStats stats = stock.getStats();

            return FundamentalDataResult.builder()
                    .symbol(symbol)
                    .companyName(stock.getName())
                    .currentPrice(quote != null ? quote.getPrice() : BigDecimal.ZERO)
                    .marketCap(stats != null ? stats.getMarketCap() : BigDecimal.ZERO)
                    .peRatio(stats != null && stats.getPe() != null ? stats.getPe().doubleValue() : null)
                    .eps(stats != null && stats.getEps() != null ? stats.getEps().doubleValue() : null)
                    .dividendYield(stock.getDividend() != null && stock.getDividend().getAnnualYield() != null
                            ? stock.getDividend().getAnnualYield().doubleValue()
                            : null)
                    .revenue(stats != null ? stats.getRevenue() : BigDecimal.ZERO)
                    .sector("N/A") // Yahoo Finance API doesn't provide this easily
                    .industry("N/A")
                    .build();

        } catch (Exception e) {
            log.error("Error fetching fundamental data for {}: {}", symbol, e.getMessage());
            return FundamentalDataResult.builder()
                    .symbol(symbol)
                    .companyName("Error fetching data")
                    .build();
        }
    }
}
