import axios from 'axios';

const documentsClient = axios.create({
    baseURL: 'http://localhost:8084/api/documents',
    headers: {
        'Content-Type': 'application/json',
    },
});

const financialClient = axios.create({
    baseURL: 'http://localhost:8085/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface Document {
    id: string;
    filename: string;
    fileType: string;
    fileSize: number;
    isPasswordProtected: boolean;
    uploadDate: string;
    processed: boolean;
    previewText?: string;
    totalChunks?: number;
}

export interface VectorSearchResult {
    chunkId: string;
    documentId: string;
    content: string;
    similarity: number;
    metadata?: any;
}

// Document API
export const uploadDocument = async (
    file: File,
    userId: string,
    password?: string
): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);
    if (password) {
        formData.append('password', password);
    }

    const response = await documentsClient.post('/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const getUserDocuments = async (userId: string): Promise<Document[]> => {
    const response = await documentsClient.get(`/user/${userId}`);
    return response.data;
};

export const deleteDocument = async (documentId: string): Promise<void> => {
    await documentsClient.delete(`/${documentId}`);
};

export const searchDocuments = async (
    query: string,
    userId: string,
    limit: number = 5
): Promise<VectorSearchResult[]> => {
    const response = await documentsClient.get('/search', {
        params: { query, userId, limit },
    });
    return response.data;
};

// Financial API
export interface RSIResult {
    symbol: string;
    rsi: number;
    signal: string;
    interpretation: string;
    period: number;
}

export interface MACDResult {
    macdLine: number;
    signalLine: number;
    histogram: number;
    signal: string;
}

export interface BollingerBandsResult {
    upperBand: number;
    middleBand: number;
    lowerBand: number;
    currentPrice: number;
    signal: string;
}

export interface MovingAveragesResult {
    sma50: number;
    ema20: number;
    currentPrice: number;
    trend: string;
}

export interface TechnicalIndicators {
    symbol: string;
    rsi: RSIResult;
    macd: MACDResult;
    bollingerBands: BollingerBandsResult;
    movingAverages: MovingAveragesResult;
}

export interface FundamentalData {
    symbol: string;
    companyName: string;
    currentPrice: number;
    marketCap: number;
    peRatio?: number;
    eps?: number;
    dividendYield?: number;
    revenue: number;
    sector: string;
    industry: string;
}

export interface NewsArticle {
    title: string;
    url: string;
    source: string;
    publishedDate: string;
    snippet: string;
}

export interface NewsSearchResult {
    query: string;
    articles: NewsArticle[];
    totalResults: number;
}

export const getTechnicalIndicators = async (symbol: string): Promise<TechnicalIndicators> => {
    const response = await financialClient.get(`/technical-analysis/all/${symbol}`);
    return response.data;
};

export const getFundamentalData = async (symbol: string): Promise<FundamentalData> => {
    const response = await financialClient.get(`/fundamental-analysis/${symbol}`);
    return response.data;
};

export const getMarketNews = async (query: string, limit: number = 10): Promise<NewsSearchResult> => {
    const response = await financialClient.get('/market/news', {
        params: { query, limit },
    });
    return response.data;
};

export const getStockPrice = async (symbol: string): Promise<number> => {
    const response = await financialClient.get(`/market/price/${symbol}`);
    return response.data;
};
