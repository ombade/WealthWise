package com.wealthwise.financialtools.service;

import com.wealthwise.financialtools.dto.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import yahoofinance.histquotes.HistoricalQuote;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class TechnicalAnalysisService {

    private final MarketDataService marketDataService;

    @Value("${technical-analysis.rsi.period:14}")
    private int rsiPeriod;

    @Value("${technical-analysis.macd.fast-period:12}")
    private int macdFastPeriod;

    @Value("${technical-analysis.macd.slow-period:26}")
    private int macdSlowPeriod;

    @Value("${technical-analysis.macd.signal-period:9}")
    private int macdSignalPeriod;

    @Value("${technical-analysis.bollinger-bands.period:20}")
    private int bbPeriod;

    @Value("${technical-analysis.bollinger-bands.std-dev:2}")
    private double bbStdDev;

    /**
     * Calculate RSI (Relative Strength Index)
     */
    @Cacheable(value = "technical-indicators", key = "'rsi-' + #symbol")
    public RSIResult calculateRSI(String symbol) {
        try {
            List<HistoricalQuote> quotes = marketDataService.getHistoricalQuotes(symbol, rsiPeriod + 50);
            if (quotes == null || quotes.size() < rsiPeriod + 1) {
                return RSIResult.builder()
                        .symbol(symbol)
                        .interpretation("Insufficient data")
                        .build();
            }

            double[] prices = marketDataService.getClosingPrices(quotes);
            double rsi = calculateRSIValue(prices, rsiPeriod);

            String signal;
            String interpretation;

            if (rsi > 70) {
                signal = "OVERBOUGHT";
                interpretation = "Stock may be overbought. Consider selling or waiting for a pullback.";
            } else if (rsi < 30) {
                signal = "OVERSOLD";
                interpretation = "Stock may be oversold. Could be a buying opportunity.";
            } else {
                signal = "NEUTRAL";
                interpretation = "Stock is in neutral territory. No strong signal.";
            }

            return RSIResult.builder()
                    .symbol(symbol)
                    .rsi(rsi)
                    .signal(signal)
                    .interpretation(interpretation)
                    .period(rsiPeriod)
                    .build();

        } catch (Exception e) {
            log.error("Error calculating RSI for {}: {}", symbol, e.getMessage());
            return RSIResult.builder()
                    .symbol(symbol)
                    .interpretation("Error calculating RSI")
                    .build();
        }
    }

    /**
     * Calculate RSI value from price array
     */
    private double calculateRSIValue(double[] prices, int period) {
        if (prices.length < period + 1) {
            return 50.0; // Neutral
        }

        double avgGain = 0.0;
        double avgLoss = 0.0;

        // Calculate initial average gain and loss
        for (int i = prices.length - period - 1; i < prices.length - 1; i++) {
            double change = prices[i + 1] - prices[i];
            if (change > 0) {
                avgGain += change;
            } else {
                avgLoss += Math.abs(change);
            }
        }

        avgGain /= period;
        avgLoss /= period;

        if (avgLoss == 0) {
            return 100.0;
        }

        double rs = avgGain / avgLoss;
        return 100.0 - (100.0 / (1.0 + rs));
    }

    /**
     * Calculate MACD (Moving Average Convergence Divergence)
     */
    @Cacheable(value = "technical-indicators", key = "'macd-' + #symbol")
    public MACDResult calculateMACD(String symbol) {
        try {
            List<HistoricalQuote> quotes = marketDataService.getHistoricalQuotes(symbol,
                    macdSlowPeriod + macdSignalPeriod + 50);
            if (quotes == null || quotes.size() < macdSlowPeriod + macdSignalPeriod) {
                return MACDResult.builder().signal("NEUTRAL").build();
            }

            double[] prices = marketDataService.getClosingPrices(quotes);

            double fastEMA = calculateEMA(prices, macdFastPeriod);
            double slowEMA = calculateEMA(prices, macdSlowPeriod);
            double macdLine = fastEMA - slowEMA;

            // For simplicity, using a simple approximation for signal line
            double signalLine = macdLine * 0.9; // Simplified
            double histogram = macdLine - signalLine;

            String signal;
            if (histogram > 0 && macdLine > signalLine) {
                signal = "BULLISH";
            } else if (histogram < 0 && macdLine < signalLine) {
                signal = "BEARISH";
            } else {
                signal = "NEUTRAL";
            }

            return MACDResult.builder()
                    .macdLine(macdLine)
                    .signalLine(signalLine)
                    .histogram(histogram)
                    .signal(signal)
                    .build();

        } catch (Exception e) {
            log.error("Error calculating MACD for {}: {}", symbol, e.getMessage());
            return MACDResult.builder().signal("NEUTRAL").build();
        }
    }

    /**
     * Calculate Bollinger Bands
     */
    @Cacheable(value = "technical-indicators", key = "'bb-' + #symbol")
    public BollingerBandsResult calculateBollingerBands(String symbol) {
        try {
            List<HistoricalQuote> quotes = marketDataService.getHistoricalQuotes(symbol, bbPeriod + 20);
            if (quotes == null || quotes.size() < bbPeriod) {
                return BollingerBandsResult.builder().signal("MIDDLE").build();
            }

            double[] prices = marketDataService.getClosingPrices(quotes);
            double sma = calculateSMA(prices, bbPeriod);
            double stdDev = calculateStdDev(prices, bbPeriod, sma);

            double upperBand = sma + (bbStdDev * stdDev);
            double lowerBand = sma - (bbStdDev * stdDev);
            double currentPrice = prices[prices.length - 1];

            String signal;
            if (currentPrice > upperBand * 0.95) {
                signal = "NEAR_UPPER";
            } else if (currentPrice < lowerBand * 1.05) {
                signal = "NEAR_LOWER";
            } else {
                signal = "MIDDLE";
            }

            return BollingerBandsResult.builder()
                    .upperBand(upperBand)
                    .middleBand(sma)
                    .lowerBand(lowerBand)
                    .currentPrice(currentPrice)
                    .signal(signal)
                    .build();

        } catch (Exception e) {
            log.error("Error calculating Bollinger Bands for {}: {}", symbol, e.getMessage());
            return BollingerBandsResult.builder().signal("MIDDLE").build();
        }
    }

    /**
     * Calculate Moving Averages
     */
    @Cacheable(value = "technical-indicators", key = "'ma-' + #symbol")
    public MovingAveragesResult calculateMovingAverages(String symbol) {
        try {
            List<HistoricalQuote> quotes = marketDataService.getHistoricalQuotes(symbol, 100);
            if (quotes == null || quotes.size() < 50) {
                return MovingAveragesResult.builder().trend("SIDEWAYS").build();
            }

            double[] prices = marketDataService.getClosingPrices(quotes);
            double sma50 = calculateSMA(prices, 50);
            double ema20 = calculateEMA(prices, 20);
            double currentPrice = prices[prices.length - 1];

            String trend;
            if (currentPrice > sma50 && currentPrice > ema20) {
                trend = "UPTREND";
            } else if (currentPrice < sma50 && currentPrice < ema20) {
                trend = "DOWNTREND";
            } else {
                trend = "SIDEWAYS";
            }

            return MovingAveragesResult.builder()
                    .sma50(sma50)
                    .ema20(ema20)
                    .currentPrice(currentPrice)
                    .trend(trend)
                    .build();

        } catch (Exception e) {
            log.error("Error calculating Moving Averages for {}: {}", symbol, e.getMessage());
            return MovingAveragesResult.builder().trend("SIDEWAYS").build();
        }
    }

    /**
     * Get all technical indicators
     */
    public TechnicalIndicatorsResult getAllIndicators(String symbol) {
        RSIResult rsi = calculateRSI(symbol);
        MACDResult macd = calculateMACD(symbol);
        BollingerBandsResult bb = calculateBollingerBands(symbol);
        MovingAveragesResult ma = calculateMovingAverages(symbol);

        return TechnicalIndicatorsResult.builder()
                .symbol(symbol)
                .rsi(rsi)
                .macd(macd)
                .bollingerBands(bb)
                .movingAverages(ma)
                .additionalIndicators(new HashMap<>())
                .build();
    }

    /**
     * Calculate Simple Moving Average
     */
    private double calculateSMA(double[] prices, int period) {
        if (prices.length < period) {
            return 0.0;
        }

        double sum = 0.0;
        for (int i = prices.length - period; i < prices.length; i++) {
            sum += prices[i];
        }
        return sum / period;
    }

    /**
     * Calculate Exponential Moving Average
     */
    private double calculateEMA(double[] prices, int period) {
        if (prices.length < period) {
            return 0.0;
        }

        double multiplier = 2.0 / (period + 1);
        double ema = calculateSMA(prices, period);

        for (int i = prices.length - period; i < prices.length; i++) {
            ema = (prices[i] - ema) * multiplier + ema;
        }

        return ema;
    }

    /**
     * Calculate Standard Deviation
     */
    private double calculateStdDev(double[] prices, int period, double mean) {
        if (prices.length < period) {
            return 0.0;
        }

        double sumSquaredDiff = 0.0;
        for (int i = prices.length - period; i < prices.length; i++) {
            double diff = prices[i] - mean;
            sumSquaredDiff += diff * diff;
        }

        return Math.sqrt(sumSquaredDiff / period);
    }
}
