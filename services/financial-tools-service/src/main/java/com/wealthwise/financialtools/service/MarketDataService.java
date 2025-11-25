package com.wealthwise.financialtools.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import yahoofinance.Stock;
import yahoofinance.YahooFinance;
import yahoofinance.histquotes.HistoricalQuote;
import yahoofinance.histquotes.Interval;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.Calendar;
import java.util.List;

@Service
@Slf4j
public class MarketDataService {

    /**
     * Get current stock price
     */
    @Cacheable(value = "stock-prices", key = "#symbol")
    public BigDecimal getCurrentPrice(String symbol) {
        try {
            Stock stock = YahooFinance.get(symbol);
            if (stock != null && stock.getQuote() != null) {
                return stock.getQuote().getPrice();
            }
        } catch (IOException e) {
            log.error("Error fetching price for {}: {}", symbol, e.getMessage());
        }
        return null;
    }

    /**
     * Get stock object with all data
     */
    @Cacheable(value = "stock-data", key = "#symbol")
    public Stock getStock(String symbol) {
        try {
            return YahooFinance.get(symbol);
        } catch (IOException e) {
            log.error("Error fetching stock {}: {}", symbol, e.getMessage());
            return null;
        }
    }

    /**
     * Get historical quotes for technical analysis
     */
    public List<HistoricalQuote> getHistoricalQuotes(String symbol, int days) {
        try {
            Calendar from = Calendar.getInstance();
            from.add(Calendar.DAY_OF_YEAR, -days);
            Calendar to = Calendar.getInstance();

            Stock stock = YahooFinance.get(symbol);
            if (stock != null) {
                return stock.getHistory(from, to, Interval.DAILY);
            }
        } catch (IOException e) {
            log.error("Error fetching historical data for {}: {}", symbol, e.getMessage());
        }
        return null;
    }

    /**
     * Get closing prices from historical quotes
     */
    public double[] getClosingPrices(List<HistoricalQuote> quotes) {
        if (quotes == null || quotes.isEmpty()) {
            return new double[0];
        }

        double[] prices = new double[quotes.size()];
        for (int i = 0; i < quotes.size(); i++) {
            BigDecimal close = quotes.get(i).getClose();
            prices[i] = close != null ? close.doubleValue() : 0.0;
        }
        return prices;
    }
}
