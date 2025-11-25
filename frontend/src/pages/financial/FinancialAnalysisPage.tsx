import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
    getTechnicalIndicators,
    getFundamentalData,
    getMarketNews,
    type TechnicalIndicators,
    type FundamentalData,
    type NewsSearchResult,
} from '../../api';

export const FinancialAnalysisPage: React.FC = () => {
    const [symbol, setSymbol] = useState('AAPL');
    const [searchSymbol, setSearchSymbol] = useState('AAPL');

    const { data: technicalData, isLoading: techLoading } = useQuery({
        queryKey: ['technical', searchSymbol],
        queryFn: () => getTechnicalIndicators(searchSymbol),
        enabled: !!searchSymbol,
    });

    const { data: fundamentalData, isLoading: fundLoading } = useQuery({
        queryKey: ['fundamental', searchSymbol],
        queryFn: () => getFundamentalData(searchSymbol),
        enabled: !!searchSymbol,
    });

    const { data: newsData } = useQuery({
        queryKey: ['news', searchSymbol],
        queryFn: () => getMarketNews(searchSymbol, 5),
        enabled: !!searchSymbol,
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (symbol.trim()) {
            setSearchSymbol(symbol.toUpperCase());
        }
    };

    const getSignalColor = (signal: string) => {
        if (signal === 'BULLISH' || signal === 'UPTREND' || signal === 'OVERSOLD') {
            return 'text-green-600 bg-green-100';
        } else if (signal === 'BEARISH' || signal === 'DOWNTREND' || signal === 'OVERBOUGHT') {
            return 'text-red-600 bg-red-100';
        }
        return 'text-gray-600 bg-gray-100';
    };

    const loading = techLoading || fundLoading;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Analysis</h1>
                        <p className="text-gray-600">Technical and fundamental analysis for stocks</p>
                    </div>

                    <form onSubmit={handleSearch} className="flex gap-3">
                        <input
                            type="text"
                            value={symbol}
                            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                            placeholder="Enter symbol (e.g., AAPL)"
                            className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 min-w-[200px]"
                        />
                        <button
                            type="submit"
                            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
                        >
                            Analyze
                        </button>
                    </form>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 text-gray-600">Loading analysis...</p>
                    </div>
                ) : (
                    <>
                        {/* Fundamental Data */}
                        {fundamentalData && (
                            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Fundamental Analysis</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 text-center">
                                        <div className="text-xs text-gray-600 mb-1">Company</div>
                                        <div className="font-bold text-gray-900 text-sm">{fundamentalData.companyName}</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 text-center">
                                        <div className="text-xs text-gray-600 mb-1">Price</div>
                                        <div className="font-bold text-gray-900">${fundamentalData.currentPrice}</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 text-center">
                                        <div className="text-xs text-gray-600 mb-1">Market Cap</div>
                                        <div className="font-bold text-gray-900 text-sm">
                                            ${(fundamentalData.marketCap / 1e9).toFixed(2)}B
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 text-center">
                                        <div className="text-xs text-gray-600 mb-1">P/E Ratio</div>
                                        <div className="font-bold text-gray-900">
                                            {fundamentalData.peRatio?.toFixed(2) || 'N/A'}
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4 text-center">
                                        <div className="text-xs text-gray-600 mb-1">EPS</div>
                                        <div className="font-bold text-gray-900">
                                            ${fundamentalData.eps?.toFixed(2) || 'N/A'}
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-4 text-center">
                                        <div className="text-xs text-gray-600 mb-1">Div Yield</div>
                                        <div className="font-bold text-gray-900">
                                            {fundamentalData.dividendYield
                                                ? (fundamentalData.dividendYield * 100).toFixed(2) + '%'
                                                : 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Technical Indicators */}
                        {technicalData && (
                            <>
                                {/* RSI */}
                                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                        RSI (Relative Strength Index)
                                    </h2>
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="text-4xl font-bold text-gray-900">
                                            {technicalData.rsi.rsi?.toFixed(2)}
                                        </div>
                                        <div className={`px-4 py-2 rounded-lg font-semibold ${getSignalColor(technicalData.rsi.signal)}`}>
                                            {technicalData.rsi.signal}
                                        </div>
                                    </div>
                                    <div className="relative h-10 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full mb-4">
                                        <div
                                            className="absolute top-0 h-full bg-white bg-opacity-30 border-r-4 border-gray-900 transition-all"
                                            style={{ width: `${technicalData.rsi.rsi}%` }}
                                        />
                                        <div className="absolute top-[-24px] left-[30%] text-xs text-gray-600 font-semibold">30</div>
                                        <div className="absolute top-[-24px] left-[70%] text-xs text-gray-600 font-semibold">70</div>
                                    </div>
                                    <p className="text-gray-700">{technicalData.rsi.interpretation}</p>
                                </div>

                                {/* MACD */}
                                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4">MACD</h2>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">MACD Line</div>
                                            <div className="font-bold text-gray-900">
                                                {technicalData.macd.macdLine?.toFixed(4)}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">Signal Line</div>
                                            <div className="font-bold text-gray-900">
                                                {technicalData.macd.signalLine?.toFixed(4)}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">Histogram</div>
                                            <div className="font-bold text-gray-900">
                                                {technicalData.macd.histogram?.toFixed(4)}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">Signal</div>
                                            <div className={`font-bold px-3 py-1 rounded-lg inline-block ${getSignalColor(technicalData.macd.signal)}`}>
                                                {technicalData.macd.signal}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Bollinger Bands & Moving Averages */}
                                <div className="grid md:grid-cols-2 gap-6 mb-6">
                                    <div className="bg-white rounded-xl shadow-md p-6">
                                        <h2 className="text-xl font-bold text-gray-900 mb-4">Bollinger Bands</h2>
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Upper Band:</span>
                                                <span className="font-bold">${technicalData.bollingerBands.upperBand?.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Middle Band:</span>
                                                <span className="font-bold">${technicalData.bollingerBands.middleBand?.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Lower Band:</span>
                                                <span className="font-bold">${technicalData.bollingerBands.lowerBand?.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Current Price:</span>
                                                <span className="font-bold text-blue-600">${technicalData.bollingerBands.currentPrice?.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl shadow-md p-6">
                                        <h2 className="text-xl font-bold text-gray-900 mb-4">Moving Averages</h2>
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">SMA 50:</span>
                                                <span className="font-bold">${technicalData.movingAverages.sma50?.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">EMA 20:</span>
                                                <span className="font-bold">${technicalData.movingAverages.ema20?.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Current Price:</span>
                                                <span className="font-bold text-blue-600">${technicalData.movingAverages.currentPrice?.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Trend:</span>
                                                <span className={`font-bold px-3 py-1 rounded-lg ${getSignalColor(technicalData.movingAverages.trend)}`}>
                                                    {technicalData.movingAverages.trend}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* News */}
                        {newsData && newsData.articles.length > 0 && (
                            <div className="bg-white rounded-xl shadow-md p-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Latest News</h2>
                                <div className="space-y-4">
                                    {newsData.articles.map((article, index) => (
                                        <div key={index} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-all">
                                            <h4 className="font-semibold text-gray-900 mb-2">
                                                <a
                                                    href={article.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="hover:text-blue-600 transition-colors"
                                                >
                                                    {article.title}
                                                </a>
                                            </h4>
                                            <p className="text-gray-700 text-sm mb-2">{article.snippet}</p>
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>{article.source}</span>
                                                <span>{article.publishedDate}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
